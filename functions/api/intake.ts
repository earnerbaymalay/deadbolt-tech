/**
 * Cloudflare Pages Function: /api/intake
 * Handles Zero-Access Repair bookings, BYO laptop hardening requests,
 * and custom SMB/network security quotes on the Workers Free Tier.
 */

interface D1PreparedStatement {
  bind(...values: unknown[]): D1PreparedStatement;
  run(): Promise<unknown>;
}

interface D1Database {
  prepare(query: string): D1PreparedStatement;
  exec(query: string): Promise<unknown>;
}

interface Env {
  DB?: D1Database;
  TURNSTILE_SECRET_KEY?: string;
  INTAKE_WEBHOOK_URL?: string;
  RESEND_API_KEY?: string;
  INTAKE_TO_EMAIL?: string;
  PUBLIC_CONTACT_EMAIL?: string;
}

interface IntakePayload {
  pillar: 'phones' | 'laptops' | 'network' | 'repair' | 'quote';
  customerName: string;
  contactEmail: string;
  stateOrPostcode?: string;
  deviceModel: string;
  serviceRequested: string;
  paymentMethod?: string;
  gradeOrCondition?: string;
  zeroAccessAcknowledged?: boolean;
  notes?: string;
  turnstileToken?: string;
  website?: string;
  formLoadedAt?: number;
  items?: Array<{ id: string; title: string; qty: number; priceAud: number }>;
}

interface PagesContext {
  request: Request;
  env: Env;
}

const CORS_HEADERS: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Cache-Control': 'no-store',
};

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      ...CORS_HEADERS,
    },
  });
}

function generateReferenceId(): string {
  const now = new Date();
  const datePart = [
    now.getUTCFullYear(),
    String(now.getUTCMonth() + 1).padStart(2, '0'),
    String(now.getUTCDate()).padStart(2, '0'),
  ].join('');
  const randomBytes = new Uint8Array(2);
  crypto.getRandomValues(randomBytes);
  const hex = Array.from(randomBytes, (b) => b.toString(16).padStart(2, '0'))
    .join('')
    .toUpperCase();
  return `DBT-${datePart}-${hex}`;
}

async function verifyTurnstile(
  token: string | undefined,
  secret: string,
  ip: string | null,
): Promise<boolean> {
  if (!token) return false;
  const form = new URLSearchParams();
  form.set('secret', secret);
  form.set('response', token);
  if (ip) form.set('remoteip', ip);

  const resp = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'POST',
    body: form,
  });
  if (!resp.ok) return false;
  const result = (await resp.json()) as { success?: boolean };
  return Boolean(result.success);
}

export async function onRequestOptions(): Promise<Response> {
  return new Response(null, { status: 204, headers: CORS_HEADERS });
}

export async function onRequestGet(): Promise<Response> {
  return jsonResponse({
    service: 'deadbolt-tech-intake',
    status: 'ok',
    zeroAccessPolicy: 'no-passcode-required',
  });
}

export async function onRequestPost(context: PagesContext): Promise<Response> {
  const { request, env } = context;

  let payload: IntakePayload;
  try {
    payload = (await request.json()) as IntakePayload;
  } catch {
    return jsonResponse({ ok: false, error: 'Invalid JSON request body.' }, 400);
  }

  if (typeof payload.website === 'string' && payload.website.trim().length > 0) {
    // Honeypot triggered by automated bot — sinkhole without writing to D1 or Discord.
    return jsonResponse(
      {
        ok: true,
        referenceId: generateReferenceId(),
        receivedAt: new Date().toISOString(),
        message: 'Intake logged.',
      },
      201,
    );
  }

  if (
    typeof payload.formLoadedAt === 'number' &&
    Number.isFinite(payload.formLoadedAt) &&
    Date.now() - payload.formLoadedAt < 1500
  ) {
    return jsonResponse(
      { ok: false, error: 'Submission was too fast. Please wait a moment and try again.' },
      429,
    );
  }

  const customerName = payload.customerName?.trim().slice(0, 120);
  const contactEmail = payload.contactEmail?.trim().slice(0, 160);
  const deviceModel = payload.deviceModel?.trim().slice(0, 160);
  const serviceRequested = payload.serviceRequested?.trim().slice(0, 240);

  if (!customerName || !contactEmail || !contactEmail.includes('@')) {
    return jsonResponse(
      { ok: false, error: 'Please provide your name and a valid reply email.' },
      400,
    );
  }

  if (!deviceModel || !serviceRequested) {
    return jsonResponse(
      { ok: false, error: 'Please specify the device model and requested service.' },
      400,
    );
  }

  if (env.TURNSTILE_SECRET_KEY) {
    const clientIp = request.headers.get('CF-Connecting-IP');
    const valid = await verifyTurnstile(payload.turnstileToken, env.TURNSTILE_SECRET_KEY, clientIp);
    if (!valid) {
      return jsonResponse({ ok: false, error: 'Anti-spam verification failed.' }, 403);
    }
  }

  const referenceId = generateReferenceId();
  const receivedAt = new Date().toISOString();

  const record = {
    referenceId,
    receivedAt,
    pillar: payload.pillar ?? 'quote',
    customerName,
    contactEmail,
    stateOrPostcode: payload.stateOrPostcode?.trim().slice(0, 32) || 'AU',
    deviceModel,
    serviceRequested,
    paymentMethod: payload.paymentMethod?.trim().slice(0, 24) || 'PayID',
    gradeOrCondition: payload.gradeOrCondition?.trim().slice(0, 64) || 'Unspecified',
    zeroAccessAcknowledged: Boolean(payload.zeroAccessAcknowledged),
    notes: payload.notes?.trim().slice(0, 1500) || '',
    items: Array.isArray(payload.items) ? payload.items.slice(0, 20) : [],
  };

  if (env.DB) {
    try {
      await env.DB.exec(
        'CREATE TABLE IF NOT EXISTS intakes (reference_id TEXT PRIMARY KEY, received_at TEXT NOT NULL, pillar TEXT NOT NULL, customer_name TEXT NOT NULL, contact_email TEXT NOT NULL, state_or_postcode TEXT, device_model TEXT NOT NULL, service_requested TEXT NOT NULL, grade_or_condition TEXT, zero_access_ack INTEGER NOT NULL, notes TEXT, items_json TEXT)',
      );
      await env.DB.prepare(
        'INSERT INTO intakes (reference_id, received_at, pillar, customer_name, contact_email, state_or_postcode, device_model, service_requested, grade_or_condition, zero_access_ack, notes, items_json) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      )
        .bind(
          record.referenceId,
          record.receivedAt,
          record.pillar,
          record.customerName,
          record.contactEmail,
          record.stateOrPostcode,
          record.deviceModel,
          record.serviceRequested,
          record.gradeOrCondition,
          record.zeroAccessAcknowledged ? 1 : 0,
          record.notes,
          JSON.stringify(record.items),
        )
        .run();
    } catch {
      // Non-blocking: fall through to webhook/email notification if D1 write fails.
    }
  }

  const webhookUrl = env.INTAKE_WEBHOOK_URL?.trim();
  if (webhookUrl) {
    try {
      const isDiscord =
        webhookUrl.includes('discord.com/api/webhooks/') ||
        webhookUrl.includes('discordapp.com/api/webhooks/');

      const webhookBody = isDiscord
        ? {
            content: `🔒 **New Deadbolt Tech Intake** — \`${record.referenceId}\` (${record.pillar.toUpperCase()})`,
            embeds: [
              {
                title: `${record.deviceModel} — ${record.serviceRequested}`,
                color: 0x2563eb,
                fields: [
                  {name: 'Reference', value: `\`${record.referenceId}\``, inline: true},
                  {name: 'Pillar', value: record.pillar.toUpperCase(), inline: true},
                  {name: 'Payment Rail', value: record.paymentMethod, inline: true},
                  {name: 'Location', value: record.stateOrPostcode, inline: true},
                  {name: 'Customer', value: record.customerName, inline: true},
                  {name: 'Reply Email', value: record.contactEmail, inline: true},
                  {
                    name: 'Zero-Access Ack',
                    value: record.zeroAccessAcknowledged ? 'Yes' : 'No',
                    inline: true,
                  },
                  {
                    name: 'Notes',
                    value: (record.notes || 'None').slice(0, 1000),
                    inline: false,
                  },
                ],
                timestamp: record.receivedAt,
                footer: {text: 'Deadbolt Tech · Cloudflare Pages Intake'},
              },
            ],
          }
        : {
            text: `Deadbolt Tech Intake ${referenceId} (${record.pillar}): ${record.deviceModel} — ${record.serviceRequested}`,
            record,
          };

      await fetch(webhookUrl, {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify(webhookBody),
      });
    } catch {
      // Non-blocking: intake receipt still succeeds if webhook is temporarily unreachable.
    }
  }

  if (env.RESEND_API_KEY && (env.INTAKE_TO_EMAIL || env.PUBLIC_CONTACT_EMAIL)) {
    const toEmail = env.INTAKE_TO_EMAIL || env.PUBLIC_CONTACT_EMAIL!;
    try {
      await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${env.RESEND_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: 'Deadbolt Tech Intake <intake@deadbolttech.com.au>',
          to: [toEmail],
          reply_to: contactEmail,
          subject: `[${referenceId}] ${record.pillar.toUpperCase()} — ${deviceModel}`,
          text: [
            `Reference: ${referenceId}`,
            `Received: ${receivedAt}`,
            `Customer: ${customerName} (${contactEmail})`,
            `Location: ${record.stateOrPostcode}`,
            `Device: ${deviceModel}`,
            `Service: ${serviceRequested}`,
            `Zero-Access Ack: ${record.zeroAccessAcknowledged ? 'Yes' : 'No'}`,
            `Notes: ${record.notes || 'None'}`,
          ].join('\n'),
        }),
      });
    } catch {
      // Non-blocking email dispatch
    }
  }

  return jsonResponse(
    {
      ok: true,
      referenceId,
      receivedAt,
      message:
        'Intake logged. Do not include device passcodes in email or mailer notes; tamper-evident AusPost Express instructions will follow.',
    },
    201,
  );
}
