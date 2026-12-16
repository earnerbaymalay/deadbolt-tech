import {useMemo, useState} from 'react';
import * as stylex from '@stylexjs/stylex';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Copy,
  PackageCheck,
  ShieldCheck,
  Wrench,
} from 'lucide-react';
import {Badge} from '@astryxdesign/core/Badge';
import {Banner} from '@astryxdesign/core/Banner';
import {Button} from '@astryxdesign/core/Button';
import {Card} from '@astryxdesign/core/Card';
import {CheckboxInput} from '@astryxdesign/core/CheckboxInput';
import {Divider} from '@astryxdesign/core/Divider';
import {Grid} from '@astryxdesign/core/Grid';
import {Icon} from '@astryxdesign/core/Icon';
import {HStack, VStack} from '@astryxdesign/core/Layout';
import {Section} from '@astryxdesign/core/Section';
import {
  SegmentedControl,
  SegmentedControlItem,
} from '@astryxdesign/core/SegmentedControl';
import {Switch} from '@astryxdesign/core/Switch';
import {Heading, Text} from '@astryxdesign/core/Text';
import {TextInput} from '@astryxdesign/core/TextInput';
import {BRAND, REPAIR_SERVICES} from '../data/catalog';
import {
  copyToClipboard,
  PAYMENT_METHODS,
  PAYMENT_RAILS,
  type PaymentMethod,
} from '../config/payments';
import {
  isTurnstileEnabled,
  TurnstileWidget,
} from '../components/TurnstileWidget';
import type {PageProps} from '../types';

const EXPRESS_KIT_AUD = 18;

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

export function RepairPage({onAddToCart, onNavigate}: PageProps) {
  const [step, setStep] = useState<'1' | '2' | '3'>('1');
  const [selectedServiceId, setSelectedServiceId] = useState<string>(
    REPAIR_SERVICES[0].id,
  );
  const [deviceModelInput, setDeviceModelInput] = useState('Google Pixel 8 Pro');
  const [includeExpressKit, setIncludeExpressKit] = useState(true);

  const [ackNoPasscode, setAckNoPasscode] = useState(true);
  const [ackRepairMode, setAckRepairMode] = useState(true);
  const [ackBackup, setAckBackup] = useState(false);

  const [customerName, setCustomerName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [signalHandle, setSignalHandle] = useState('');
  const [postcode, setPostcode] = useState('');
  const [notes, setNotes] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('PayID');
  const [copiedField, setCopiedField] = useState<'payid' | 'ref' | null>(null);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [bookingRef, setBookingRef] = useState<string | null>(null);
  const [turnstileToken, setTurnstileToken] = useState('');
  const [honeypotWebsite, setHoneypotWebsite] = useState('');
  const [formLoadedAt] = useState(() => Date.now());

  const activeService = useMemo(
    () =>
      REPAIR_SERVICES.find((s) => s.id === selectedServiceId) ??
      REPAIR_SERVICES[0],
    [selectedServiceId],
  );

  const totalEstimateAud =
    activeService.estimateAud + (includeExpressKit ? EXPRESS_KIT_AUD : 0);

  const nameInvalid = submitError !== null && !customerName.trim();
  const emailInvalid =
    submitError !== null &&
    (!contactEmail.trim() || !contactEmail.trim().includes('@'));

  const handleAddRepairToQuote = () => {
    onAddToCart({
      id: `${activeService.id}-${includeExpressKit ? 'kit' : 'byo'}`,
      category: 'repair',
      title: `${activeService.deviceCategory} — ${activeService.fault}`,
      subtitle: `${deviceModelInput || activeService.deviceCategory}${includeExpressKit ? ' + Tamper-Sealed AusPost Kit' : ''}`,
      priceAud: totalEstimateAud,
    });
  };

  const handleSubmitBooking = async () => {
    const trimmedName = customerName.trim();
    const trimmedEmail = contactEmail.trim();
    const trimmedModel = deviceModelInput.trim() || activeService.deviceCategory;

    if (!trimmedName || !trimmedEmail || !trimmedEmail.includes('@')) {
      setSubmitError(
        'Please provide your name or alias and a valid reply email containing "@" (add any Signal or Matrix handle in the optional field below).',
      );
      return;
    }

    if (isTurnstileEnabled && !turnstileToken) {
      setSubmitError('Please complete the anti-spam verification check below.');
      return;
    }

    setSubmitError(null);
    setBookingRef(null);
    setIsSubmitting(true);

    const combinedNotes = [
      `Payment Rail: ${paymentMethod}`,
      includeExpressKit
        ? `AusPost Express Tamper-Sealed Kit (+A$${EXPRESS_KIT_AUD})`
        : 'Customer own tracked parcel',
      signalHandle.trim() ? `Signal / Matrix: ${signalHandle.trim()}` : null,
      notes.trim() || null,
    ]
      .filter(Boolean)
      .join(' | ');

    try {
      const response = await fetch('/api/intake', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          pillar: 'repair',
          customerName: trimmedName,
          contactEmail: trimmedEmail,
          stateOrPostcode: postcode.trim() || 'AU',
          deviceModel: trimmedModel,
          serviceRequested: activeService.fault,
          paymentMethod,
          zeroAccessAcknowledged: ackNoPasscode && ackRepairMode,
          notes: combinedNotes,
          turnstileToken: turnstileToken || undefined,
          website: honeypotWebsite,
          formLoadedAt,
          items: [
            {
              id: activeService.id,
              title: activeService.fault,
              qty: 1,
              priceAud: totalEstimateAud,
            },
          ],
        }),
      });

      let payload: {
        ok?: boolean;
        referenceId?: string;
        reference?: string;
        error?: string;
      } | null = null;
      try {
        payload = (await response.json()) as {
          ok?: boolean;
          referenceId?: string;
          reference?: string;
          error?: string;
        };
      } catch {
        payload = null;
      }

      const reference = payload?.referenceId ?? payload?.reference;
      if (!response.ok || !reference) {
        setSubmitError(
          payload?.error ??
            `Repair booking could not be logged (HTTP ${response.status}). All entered details are preserved—please review and retry or email ${BRAND.email}.`,
        );
        return;
      }

      setBookingRef(reference);
    } catch {
      setSubmitError(
        `Network error reaching /api/intake. Your entered details are preserved—please check your connection and retry or email ${BRAND.email}.`,
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <VStack gap={6}>
      <Section variant="section" padding={5}>
        <VStack gap={3}>
          <HStack gap={2} wrap="wrap" vAlign="center">
            <Badge variant="success" label="Zero-Access Repair Mode" />
            <Badge variant="info" label="Never Demands Unlock PIN" />
          </HStack>
          <Heading level={1}>Zero-Access Mail-In Repair Wizard</Heading>
          <Text type="body" color="secondary">
            OEM-grade OLED, battery, and hardware repairs without exposing your
            photos, banking apps, or 2FA tokens. Dispatched nationwide via
            serialized tamper-evident AusPost Express mailers.
          </Text>

          <SegmentedControl
            label="Repair booking step"
            value={step}
            onChange={(val) => setStep(val as '1' | '2' | '3')}
          >
            <SegmentedControlItem value="1" label="1. Device & Fault" />
            <SegmentedControlItem value="2" label="2. Zero-Access Prep" />
            <SegmentedControlItem value="3" label="3. Dispatch Details" />
          </SegmentedControl>
        </VStack>
      </Section>

      {bookingRef && (
        <Banner
          status="success"
          title={`Zero-Access Repair Reference: ${bookingRef}`}
          description={`Estimated total A$${totalEstimateAud.toLocaleString('en-AU')} for ${deviceModelInput || activeService.deviceCategory} (${paymentMethod}). Keep your unlock PIN private — pay via PayID (${PAYMENT_RAILS.payId}, $0 fee) or reply to your confirmation email for a fresh BTC / XMR / ETH address.`}
          endContent={
            <HStack gap={2} wrap="wrap">
              <Button
                label={copiedField === 'payid' ? 'Copied PayID' : 'Copy PayID'}
                variant="primary"
                size="sm"
                icon={<Icon icon={copiedField === 'payid' ? Check : Copy} />}
                onClick={async () => {
                  const ok = await copyToClipboard(PAYMENT_RAILS.payId);
                  if (ok) {
                    setCopiedField('payid');
                    setTimeout(() => setCopiedField(null), 2000);
                  }
                }}
              />
              <Button
                label={
                  copiedField === 'ref' ? 'Copied Ref' : `Copy ${bookingRef}`
                }
                variant="secondary"
                size="sm"
                icon={<Icon icon={copiedField === 'ref' ? Check : Copy} />}
                onClick={async () => {
                  const ok = await copyToClipboard(bookingRef);
                  if (ok) {
                    setCopiedField('ref');
                    setTimeout(() => setCopiedField(null), 2000);
                  }
                }}
              />
              <Button
                label="Add to Quote Drawer"
                variant="ghost"
                size="sm"
                onClick={handleAddRepairToQuote}
              />
            </HStack>
          }
        />
      )}

      {submitError && (
        <Banner
          status="error"
          title="Unable to Submit Repair Booking"
          description={submitError}
          isDismissable
          onDismiss={() => setSubmitError(null)}
        />
      )}

      <Grid columns={{minWidth: 300}} gap={5} align="start">
        <Card padding={5}>
          {step === '1' && (
            <VStack gap={4}>
              <HStack gap={2} vAlign="center">
                <Icon icon={Wrench} size="sm" color="accent" />
                <Heading level={2}>Step 1: Select Device &amp; Fault</Heading>
              </HStack>

              <VStack gap={3}>
                {REPAIR_SERVICES.map((service) => {
                  const isSelected = service.id === activeService.id;
                  return (
                    <Card
                      key={service.id}
                      padding={3}
                      variant={isSelected ? 'muted' : 'default'}
                    >
                      <HStack
                        hAlign="between"
                        vAlign="center"
                        wrap="wrap"
                        gap={3}
                      >
                        <VStack gap={1}>
                          <HStack gap={2} vAlign="center">
                            <Badge
                              variant="info"
                              label={service.deviceCategory}
                            />
                            <Text type="supporting" color="secondary">
                              {service.turnaround}
                            </Text>
                          </HStack>
                          <Text type="body" weight="semibold">
                            {service.fault}
                          </Text>
                        </VStack>

                        <HStack gap={3} vAlign="center">
                          <Text
                            type="code"
                            size="base"
                            weight="bold"
                            color="accent"
                            hasTabularNumbers
                          >
                            A${service.estimateAud}
                          </Text>
                          <Button
                            label={isSelected ? 'Selected' : 'Select'}
                            variant={isSelected ? 'primary' : 'secondary'}
                            size="md"
                            onClick={() => setSelectedServiceId(service.id)}
                          />
                        </HStack>
                      </HStack>
                    </Card>
                  );
                })}
              </VStack>

              <TextInput
                label="Exact Device Model"
                placeholder="e.g. Google Pixel 8 Pro, iPhone 15, ThinkPad T14"
                value={deviceModelInput}
                onChange={setDeviceModelInput}
              />

              <HStack hAlign="end" gap={3}>
                <Button
                  label="Next: Zero-Access Prep"
                  variant="primary"
                  size="md"
                  icon={<Icon icon={ArrowRight} />}
                  onClick={() => setStep('2')}
                />
              </HStack>
            </VStack>
          )}

          {step === '2' && (
            <VStack gap={4}>
              <HStack gap={2} vAlign="center">
                <Icon icon={ShieldCheck} size="sm" color="accent" />
                <Heading level={2}>
                  Step 2: Zero-Access &amp; Tamper-Seal Prep
                </Heading>
              </HStack>

              <Text type="body" color="secondary">
                Confirm how your device will be prepared before posting so our
                technicians never need your PIN or user partition.
              </Text>

              <CheckboxInput
                label="I will NOT share my unlock PIN or password"
                description="Deadbolt Tech operates strictly in Android/Apple Repair Mode or external test rig mode."
                value={ackNoPasscode}
                onChange={setAckNoPasscode}
              />

              <CheckboxInput
                label="Enable Repair Mode / Lock User Partition before posting"
                description="GrapheneOS & Android 14+ / iOS 17.5+ support isolated Repair Mode with encrypted user data."
                value={ackRepairMode}
                onChange={setAckRepairMode}
              />

              <CheckboxInput
                label="I have backed up critical 2FA & recovery seeds"
                description="Recommended before any hardware disassembly or battery swap."
                value={ackBackup}
                onChange={setAckBackup}
              />

              <Divider />

              <Switch
                label={`AusPost Express Tamper-Evident Mailer Kit (+A$${EXPRESS_KIT_AUD})`}
                description="Includes crush-proof ESD box, prepaid Express return label, and serialized DBT void seal."
                value={includeExpressKit}
                onChange={setIncludeExpressKit}
              />

              <VStack gap={1}>
                <Text type="supporting" weight="semibold">
                  Preferred Payment Rail ($0 Surcharge)
                </Text>
                <SegmentedControl
                  label="Preferred payment rail"
                  value={paymentMethod}
                  onChange={(val) => setPaymentMethod(val as PaymentMethod)}
                >
                  {PAYMENT_METHODS.map((m) => (
                    <SegmentedControlItem
                      key={m.id}
                      value={m.id}
                      label={m.shortLabel}
                    />
                  ))}
                </SegmentedControl>
              </VStack>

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

              <TurnstileWidget action="repair" onToken={setTurnstileToken} />

              <HStack hAlign="between" gap={3} wrap="wrap">
                <Button
                  label="Back"
                  variant="secondary"
                  size="md"
                  icon={<Icon icon={ArrowLeft} />}
                  onClick={() => setStep('1')}
                />
                <Button
                  label="Next: Dispatch Details"
                  variant="primary"
                  size="md"
                  icon={<Icon icon={ArrowRight} />}
                  onClick={() => setStep('3')}
                />
              </HStack>
            </VStack>
          )}

          {step === '3' && (
            <VStack gap={4}>
              <HStack gap={2} vAlign="center">
                <Icon icon={PackageCheck} size="sm" color="accent" />
                <Heading level={2}>
                  Step 3: Privacy-Minimal Dispatch Details
                </Heading>
              </HStack>

              <Text type="supporting" color="secondary">
                We collect only what AusPost Express and ACL warranty records
                require. Aliases are welcome; provide a valid reply email and
                optionally attach your Signal or Matrix handle.
              </Text>

              <TextInput
                label="Name or Alias"
                placeholder="e.g. Alex Morgan or pseudonym"
                value={customerName}
                onChange={setCustomerName}
                isRequired
                status={
                  nameInvalid
                    ? {type: 'error', message: 'Name or alias is required.'}
                    : undefined
                }
              />

              <TextInput
                type="email"
                label="Reply Email"
                placeholder="e.g. alex@proton.me"
                value={contactEmail}
                onChange={setContactEmail}
                isRequired
                status={
                  emailInvalid
                    ? {
                        type: 'error',
                        message:
                          'Enter a valid reply email address containing "@".',
                      }
                    : undefined
                }
              />

              <TextInput
                label="Signal / Matrix Handle"
                placeholder="Optional — e.g. @alex.99 or @alex:matrix.org"
                value={signalHandle}
                onChange={setSignalHandle}
                isOptional
              />

              <TextInput
                label="Australian Postcode"
                placeholder="e.g. 3000"
                value={postcode}
                onChange={setPostcode}
                isOptional
              />

              <TextInput
                label="Additional Fault Notes"
                placeholder="e.g. Screen cracked bottom-right, touch still works"
                value={notes}
                onChange={setNotes}
                isOptional
              />

              <VStack gap={1}>
                <Text type="supporting" weight="semibold">
                  Preferred Payment Rail ($0 Surcharge)
                </Text>
                <SegmentedControl
                  label="Preferred payment rail"
                  value={paymentMethod}
                  onChange={(val) => setPaymentMethod(val as PaymentMethod)}
                >
                  {PAYMENT_METHODS.map((m) => (
                    <SegmentedControlItem
                      key={m.id}
                      value={m.id}
                      label={m.shortLabel}
                    />
                  ))}
                </SegmentedControl>
              </VStack>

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

              <TurnstileWidget action="repair" onToken={setTurnstileToken} />

              <HStack hAlign="between" gap={3} wrap="wrap">
                <Button
                  label="Back"
                  variant="secondary"
                  size="md"
                  icon={<Icon icon={ArrowLeft} />}
                  onClick={() => setStep('2')}
                />
                <Button
                  label="Submit Zero-Access Booking"
                  variant="primary"
                  size="lg"
                  isLoading={isSubmitting}
                  onClick={handleSubmitBooking}
                />
              </HStack>
            </VStack>
          )}
        </Card>

        <Card padding={5} variant="muted">
          <VStack gap={3}>
            <Text type="code" size="xsm" weight="bold" color="accent">
              INSTANT REPAIR ESTIMATE
            </Text>
            <Heading level={3}>{activeService.fault}</Heading>
            <Text type="supporting" color="secondary">
              Device: {deviceModelInput || activeService.deviceCategory}
            </Text>
            <Text type="supporting" color="secondary">
              Bench Turnaround: {activeService.turnaround}
            </Text>

            <Divider />

            <HStack hAlign="between" vAlign="center">
              <Text type="supporting">OEM Repair Service</Text>
              <Text type="code" size="sm" weight="semibold" hasTabularNumbers>
                A${activeService.estimateAud}
              </Text>
            </HStack>
            <HStack hAlign="between" vAlign="center">
              <Text type="supporting">AusPost Express Tamper Kit</Text>
              <Text type="code" size="sm" weight="semibold" hasTabularNumbers>
                {includeExpressKit ? `A$${EXPRESS_KIT_AUD}` : 'A$0'}
              </Text>
            </HStack>

            <Divider />

            <HStack hAlign="between" vAlign="center">
              <Heading level={4}>Total Estimate</Heading>
              <Heading level={2} color="accent">
                <Text type="inherit" weight="bold" hasTabularNumbers>
                  A${totalEstimateAud.toLocaleString('en-AU')}
                </Text>
              </Heading>
            </HStack>

            <HStack gap={2} vAlign="start">
              <Icon icon={CheckCircle2} size="sm" color="success" />
              <Text type="supporting" color="secondary">
                Zero-Access guarantee: no unlock passcode requested, 12-month ACL
                parts &amp; workmanship warranty.
              </Text>
            </HStack>

            <Button
              label="Add Repair Estimate to Quote"
              variant="secondary"
              size="md"
              onClick={handleAddRepairToQuote}
            />
            <Button
              label="View Chain-of-Custody Guide"
              variant="ghost"
              size="md"
              onClick={() => onNavigate('trust')}
            />
          </VStack>
        </Card>
      </Grid>
    </VStack>
  );
}
