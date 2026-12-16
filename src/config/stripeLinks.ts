const DEFAULT_PAYMENT_LINK = (
  import.meta.env.VITE_STRIPE_PAYMENT_LINK ?? ''
).trim();
const QUOTE_PAYMENT_LINK = (
  import.meta.env.VITE_STRIPE_PAYMENT_LINK_QUOTE ?? ''
).trim();
const REPAIR_PAYMENT_LINK = (
  import.meta.env.VITE_STRIPE_PAYMENT_LINK_REPAIR ?? ''
).trim();

function sanitizeStripeUrl(raw: string): string | null {
  if (!raw) return null;
  try {
    const parsed = new URL(raw);
    if (
      parsed.protocol === 'https:' &&
      (parsed.hostname === 'buy.stripe.com' ||
        parsed.hostname.endsWith('.stripe.com'))
    ) {
      return parsed.toString();
    }
  } catch {
    return null;
  }
  return null;
}

export function buildStripeCheckoutUrl(options: {
  kind: 'quote' | 'repair';
  referenceId: string;
  email?: string;
}): string | null {
  const baseRaw =
    options.kind === 'repair'
      ? REPAIR_PAYMENT_LINK || DEFAULT_PAYMENT_LINK
      : QUOTE_PAYMENT_LINK || DEFAULT_PAYMENT_LINK;
  const baseUrl = sanitizeStripeUrl(baseRaw);
  if (!baseUrl) return null;

  const url = new URL(baseUrl);
  url.searchParams.set('client_reference_id', options.referenceId);
  if (options.email?.trim()) {
    url.searchParams.set('prefilled_email', options.email.trim());
  }
  return url.toString();
}
