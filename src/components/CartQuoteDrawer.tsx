import {useEffect, useState} from 'react';
import * as stylex from '@stylexjs/stylex';
import {Badge} from '@astryxdesign/core/Badge';
import {Banner} from '@astryxdesign/core/Banner';
import {Button} from '@astryxdesign/core/Button';
import {Card} from '@astryxdesign/core/Card';
import {Dialog, DialogHeader} from '@astryxdesign/core/Dialog';
import {Divider} from '@astryxdesign/core/Divider';
import {HStack, VStack} from '@astryxdesign/core/Layout';
import {Heading, Text} from '@astryxdesign/core/Text';
import {TextInput} from '@astryxdesign/core/TextInput';
import {BRAND} from '../data/catalog';
import {buildStripeCheckoutUrl} from '../config/stripeLinks';
import {isTurnstileEnabled, TurnstileWidget} from './TurnstileWidget';
import type {CartItem} from '../types';

interface CartQuoteDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  onOpenChange: (open: boolean) => void;
  onRemoveItem: (id: string) => void;
  onClearCart: () => void;
}

const styles = stylex.create({
  honeypot: {
    position: 'absolute',
    left: '-9999px',
    width: '1px',
    height: '1px',
    overflow: 'hidden',
    opacity: 0,
    pointerEvents: 'none',
  },
});

export function CartQuoteDrawer({
  isOpen,
  items,
  onOpenChange,
  onRemoveItem,
  onClearCart,
}: CartQuoteDrawerProps) {
  const [customerName, setCustomerName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [signalHandle, setSignalHandle] = useState('');
  const [postcode, setPostcode] = useState('');
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState('');
  const [honeypotWebsite, setHoneypotWebsite] = useState('');
  const [formLoadedAt, setFormLoadedAt] = useState(() => Date.now());

  useEffect(() => {
    if (isOpen) {
      setFormLoadedAt(Date.now());
    }
  }, [isOpen]);

  const subtotalAud = items.reduce(
    (sum, item) => sum + item.priceAud * item.quantity,
    0,
  );
  const shippingAud = subtotalAud === 0 || subtotalAud >= 300 ? 0 : 18;
  const totalAud = subtotalAud + shippingAud;

  async function handleSubmitQuote() {
    if (items.length === 0) return;
    const trimmedName = customerName.trim();
    const trimmedEmail = contactEmail.trim();

    if (!trimmedName) {
      setSubmitError('Please enter a name or alias for your quote manifest.');
      return;
    }
    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      setSubmitError(
        'Please enter a valid reply email containing "@" (add any Signal or Matrix handle in the optional field below).',
      );
      return;
    }

    if (isTurnstileEnabled && !turnstileToken) {
      setSubmitError('Please complete the anti-spam verification check below.');
      return;
    }

    setSubmitError(null);
    setIsSubmitting(true);

    const deviceModel = items
      .map((item) => `${item.title}${item.quantity > 1 ? ` ×${item.quantity}` : ''}`)
      .join(', ');
    const serviceRequested = `Model B Hardware / Service Quote — Total A$${totalAud.toLocaleString('en-AU')} AUD`;
    const noteParts = [
      signalHandle.trim() ? `Signal / Matrix: ${signalHandle.trim()}` : null,
      `Subtotal A$${subtotalAud} + Shipping A$${shippingAud} = A$${totalAud} AUD`,
    ].filter(Boolean);

    try {
      const res = await fetch('/api/intake', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          pillar: 'quote',
          customerName: trimmedName,
          contactEmail: trimmedEmail,
          stateOrPostcode: postcode.trim() || 'AU',
          deviceModel,
          serviceRequested,
          zeroAccessAcknowledged: true,
          notes: noteParts.join(' | '),
          turnstileToken: turnstileToken || undefined,
          website: honeypotWebsite,
          formLoadedAt,
          items: items.map((item) => ({
            id: item.id,
            title: `${item.title} (${item.subtitle})`,
            qty: item.quantity,
            priceAud: item.priceAud,
          })),
        }),
      });

      let payload: {ok?: boolean; referenceId?: string; error?: string} | null =
        null;
      try {
        payload = (await res.json()) as {
          ok?: boolean;
          referenceId?: string;
          error?: string;
        };
      } catch {
        payload = null;
      }

      if (!res.ok || !payload?.referenceId) {
        setSubmitError(
          payload?.error ??
            `Quote submission failed (HTTP ${res.status}). Your items and contact details are preserved—please verify and retry or email ${BRAND.email}.`,
        );
        return;
      }

      setSubmittedRef(payload.referenceId);
    } catch {
      setSubmitError(
        `Network error reaching /api/intake. Your quote queue and contact fields are preserved—please retry or email ${BRAND.email}.`,
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Dialog
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      width={560}
      padding={5}
      purpose="info"
    >
      <VStack gap={4}>
        <DialogHeader
          title="Sovereign Order / Quote"
          subtitle={`PayID (${BRAND.payId}) or Stripe · AusPost Express Tamper-Sealed`}
          onOpenChange={onOpenChange}
        />

        {submitError && (
          <Banner
            status="error"
            title="Unable to Log Quote Intake"
            description={submitError}
            isDismissable
            onDismiss={() => setSubmitError(null)}
          />
        )}

        {submittedRef ? (
          <VStack gap={4}>
            <Banner
              status="success"
              title={`Quote Reference ${submittedRef} Logged`}
              description={`Intake logged for ${contactEmail}. We will dispatch your Stripe Payment Link (1.65% + A$0.30 AU domestic) or $0-surcharge PayID invoice (${BRAND.payId}) and serialized AusPost Express manifest.`}
            />
            <Card padding={3} variant="muted">
              <VStack gap={1}>
                <Text type="code" size="xsm" weight="bold">
                  PAYMENT &amp; DISPATCH CHANNELS
                </Text>
                <Text type="supporting" color="secondary">
                  PayID ($0 surcharge): {BRAND.payId} · Reference: {submittedRef}
                </Text>
                <Text type="supporting" color="secondary">
                  Stripe Payment Link: Dispatched to {contactEmail} upon build slot
                  allocation.
                </Text>
              </VStack>
            </Card>
            {(() => {
              const stripeUrl = buildStripeCheckoutUrl({
                kind: 'quote',
                referenceId: submittedRef,
                email: contactEmail,
              });
              if (!stripeUrl) return null;
              return (
                <Button
                  label="Pay Now via Stripe (Card / Apple Pay)"
                  variant="primary"
                  size="md"
                  onClick={() =>
                    window.open(stripeUrl, '_blank', 'noopener,noreferrer')
                  }
                />
              );
            })()}
            <Button
              label="Done & Clear Queue"
              variant="secondary"
              size="md"
              onClick={() => {
                setSubmittedRef(null);
                if (isTurnstileEnabled && !turnstileToken) {
      setSubmitError('Please complete the anti-spam verification check below.');
      return;
    }

    setSubmitError(null);
                setCustomerName('');
                setContactEmail('');
                setSignalHandle('');
                setPostcode('');
                onClearCart();
                onOpenChange(false);
              }}
            />
          </VStack>
        ) : items.length === 0 ? (
          <VStack gap={3}>
            <Text type="body" color="secondary">
              Your order queue is empty. Select a GrapheneOS Pixel, Laptop
              Hardening package, Network appliance, or Zero-Access Repair to
              build an AUD quote.
            </Text>
            <Button
              label="Browse Catalog"
              variant="primary"
              size="md"
              onClick={() => onOpenChange(false)}
            />
          </VStack>
        ) : (
          <VStack gap={4}>
            <VStack gap={2}>
              {items.map((item) => (
                <Card key={item.id} padding={3} variant="muted">
                  <HStack hAlign="between" vAlign="center" gap={3} wrap="wrap">
                    <VStack gap={0.5}>
                      <HStack gap={2} vAlign="center" wrap="wrap">
                        <Text type="body" weight="bold">
                          {item.title}
                        </Text>
                        <Badge variant="info" label={`×${item.quantity}`} />
                      </HStack>
                      <Text type="supporting" color="secondary">
                        {item.subtitle}
                      </Text>
                    </VStack>
                    <HStack gap={2} vAlign="center">
                      <Text type="body" weight="bold" hasTabularNumbers>
                        A${(item.priceAud * item.quantity).toLocaleString('en-AU')}
                      </Text>
                      <Button
                        label="Remove"
                        size="sm"
                        variant="ghost"
                        onClick={() => onRemoveItem(item.id)}
                      />
                    </HStack>
                  </HStack>
                </Card>
              ))}
            </VStack>

            <Divider />

            <VStack gap={1}>
              <HStack hAlign="between">
                <Text type="supporting" color="secondary">
                  Subtotal (AUD incl. GST)
                </Text>
                <Text type="supporting" hasTabularNumbers>
                  A${subtotalAud.toLocaleString('en-AU')}
                </Text>
              </HStack>
              <HStack hAlign="between">
                <Text type="supporting" color="secondary">
                  AusPost Express Tamper-Sealed Dispatch
                </Text>
                <Text type="supporting" hasTabularNumbers>
                  {shippingAud === 0 ? 'FREE (over A$300)' : `A$${shippingAud}`}
                </Text>
              </HStack>
              <HStack hAlign="between">
                <Text type="body" weight="bold">
                  Total Estimate
                </Text>
                <Heading level={4}>
                  <Text type="inherit" weight="bold" hasTabularNumbers>
                    A${totalAud.toLocaleString('en-AU')}
                  </Text>
                </Heading>
              </HStack>
            </VStack>

            <Divider />

            <VStack gap={3}>
              <TextInput
                label="Name or Alias"
                placeholder="e.g. Alex Morgan or pseudonym"
                value={customerName}
                onChange={setCustomerName}
                isRequired
              />
              <TextInput
                type="email"
                label="Reply Email (for invoice & AusPost seal ID)"
                placeholder="alias@proton.me"
                value={contactEmail}
                onChange={setContactEmail}
                isRequired
              />
              <TextInput
                label="Signal / Matrix Handle"
                placeholder="Optional — e.g. @alex.99 or @alex:matrix.org"
                value={signalHandle}
                onChange={setSignalHandle}
                isOptional
              />
              <TextInput
                label="AU Postcode (for AusPost Express routing)"
                placeholder="e.g. 3000"
                value={postcode}
                onChange={setPostcode}
                isOptional
              />
              <input
                type="text"
                name="website"
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                value={honeypotWebsite}
                onChange={(e) => setHoneypotWebsite(e.target.value)}
                {...stylex.props(styles.honeypot)}
              />
              <TurnstileWidget action="quote" onToken={setTurnstileToken} />
              <Text type="supporting" color="secondary">
                Ready for PayID ({BRAND.payId}, $0 surcharge) or Stripe Payment
                Link (1.65% + A$0.30).
              </Text>
              <HStack gap={2} hAlign="between" wrap="wrap">
                <Button
                  label="Clear Queue"
                  variant="ghost"
                  size="md"
                  onClick={onClearCart}
                />
                <Button
                  label="Request Payment Link / PayID Invoice"
                  variant="primary"
                  size="md"
                  isLoading={isSubmitting}
                  onClick={handleSubmitQuote}
                />
              </HStack>
            </VStack>
          </VStack>
        )}
      </VStack>
    </Dialog>
  );
}
