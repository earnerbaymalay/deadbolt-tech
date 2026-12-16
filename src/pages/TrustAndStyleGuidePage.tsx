import {useState} from 'react';
import {
  KeyRound,
  Landmark,
  PackageCheck,
  Scale,
} from 'lucide-react';
import {Badge} from '@astryxdesign/core/Badge';
import {Banner} from '@astryxdesign/core/Banner';
import {Button} from '@astryxdesign/core/Button';
import {Card} from '@astryxdesign/core/Card';
import {CodeBlock} from '@astryxdesign/core/CodeBlock';
import {Collapsible, CollapsibleGroup} from '@astryxdesign/core/Collapsible';
import {Grid} from '@astryxdesign/core/Grid';
import {Icon} from '@astryxdesign/core/Icon';
import {HStack, VStack} from '@astryxdesign/core/Layout';
import {Section} from '@astryxdesign/core/Section';
import {Table} from '@astryxdesign/core/Table';
import {Heading, Text} from '@astryxdesign/core/Text';
import {TextInput} from '@astryxdesign/core/TextInput';
import {BRAND, TRUST_FAQS} from '../data/catalog';
import type {PageProps} from '../types';

const VERIFIED_BOOT_STEPS = [
  {
    step: '1. Inspect Tamper Seal',
    detail:
      'Match the serialized void-evident seal (DBT-AU-YYYYMMDD-XXXX) on your plain AusPost Express box against your dispatch email before opening.',
  },
  {
    step: '2. Confirm Yellow Boot State',
    detail:
      'Power on your Pixel. GrapheneOS shows the yellow verified-boot screen with a unique SHA-256 public key fingerprint and "bootloader is locked".',
  },
  {
    step: '3. Cross-Check Fingerprint',
    detail:
      'Compare the on-screen SHA-256 hash with our signed build card and the official key published on grapheneos.org/install/web.',
  },
  {
    step: '4. Run Auditor App (Optional)',
    detail:
      'Use the built-in GrapheneOS Auditor app with a second device to verify hardware-backed Titan M2 attestation.',
  },
];

const AU_BANKING_PAYMENT_ROWS = [
  {
    id: 'bank-commbank',
    system: 'CommBank / Up / Macquarie / ANZ / NAB / Westpac',
    profile: 'Sandboxed Google Play Banking Profile (+A$0)',
    status: 'Supported — isolate banking in a secondary user profile',
  },
  {
    id: 'bank-mygov',
    system: 'myGov & myID (Australia)',
    profile: 'Sandboxed Google Play + Verified Boot Locked',
    status: 'Supported — passes Play Integrity basic + locked bootloader',
  },
  {
    id: 'pay-payid',
    system: `PayID (${BRAND.payId})`,
    profile: 'AU Instant NPP Transfer',
    status: '$0 surcharge — fastest AusPost dispatch clearance',
  },
  {
    id: 'pay-crypto',
    system: 'Bitcoin (BTC) · Monero (XMR) · Ethereum (ETH)',
    profile: 'Self-Custody Direct Settlement',
    status: '$0 surcharge — fresh single-use address per order; AUD rate locked on confirmation',
  },
];

function validateSealId(raw: string): {
  isValid: boolean;
  summary: string;
} {
  const trimmed = raw.trim().toUpperCase();
  const match = /^DBT-AU-(\d{4})(\d{2})(\d{2})-([A-F0-9]{4})$/.exec(trimmed);
  if (!match) {
    return {
      isValid: false,
      summary:
        'Invalid format. Expected DBT-AU-YYYYMMDD-XXXX (e.g. DBT-AU-20261209-0941). Do not break the seal if the physical number does not match your manifest.',
    };
  }
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const dateObj = new Date(Date.UTC(year, month - 1, day));
  const dateValid =
    year >= 2024 &&
    dateObj.getUTCFullYear() === year &&
    dateObj.getUTCMonth() === month - 1 &&
    dateObj.getUTCDate() === day;

  if (!dateValid) {
    return {
      isValid: false,
      summary: `Seal date ${match[1]}-${match[2]}-${match[3]} is not a valid dispatch date. Contact ${BRAND.email} before opening.`,
    };
  }

  return {
    isValid: true,
    summary: `Valid Deadbolt Tech AusPost Express seal format (${trimmed}) — issued ${match[1]}-${match[2]}-${match[3]}, lot suffix ${match[4]}. Cross-check against your dispatch email before opening.`,
  };
}

export function TrustAndStyleGuidePage({onNavigate}: PageProps) {
  const [sealInput, setSealInput] = useState('DBT-AU-20261209-0941');

  const sealValidation = validateSealId(sealInput);

  return (
    <VStack gap={6}>
      <Section variant="section" padding={5}>
        <VStack gap={3}>
          <HStack gap={2} wrap="wrap" vAlign="center">
            <Badge variant="info" label="OAIC Privacy Act 1988" />
            <Badge variant="success" label="Australian Consumer Law" />
            <Badge variant="neutral" label={`ABN ${BRAND.abn}`} />
          </HStack>
          <Heading level={1}>Trust, Verification &amp; ACL Center</Heading>
          <Text type="body" color="secondary">
            Cryptographic verification instructions, lawful Australian
            positioning, tamper-seal checks, and 12–24 month ACL warranty terms.
          </Text>
        </VStack>
      </Section>

      <VStack gap={6}>
          <Grid columns={{minWidth: 280, max: 2, repeat: 'fit'}} gap={4}>
            <Card padding={4}>
              <VStack gap={2}>
                <HStack gap={2} vAlign="center">
                  <Icon icon={Scale} size="sm" color="accent" />
                  <Heading level={3}>Lawful Privacy-by-Design</Heading>
                </HStack>
                <Text type="supporting" color="secondary">
                  Deadbolt Tech builds and repairs open-source, user-controlled
                  hardware in full compliance with the Australian Privacy Act
                  1988 (OAIC APPs &amp; NDB scheme). Every device uses standard
                  commercial IMEIs, stock carrier compatibility, and verifiable
                  upstream OS builds—explicitly rejecting illicit &ldquo;burner
                  phone&rdquo; stigma.
                </Text>
              </VStack>
            </Card>

            <Card padding={4}>
              <VStack gap={2}>
                <HStack gap={2} vAlign="center">
                  <Icon icon={PackageCheck} size="sm" color="success" />
                  <Heading level={3}>ACL Warranty &amp; 14-Day Returns</Heading>
                </HStack>
                <Text type="supporting" color="secondary">
                  Open-Box and A-Grade hardware (including turnkey ThinkPads and
                  Home/SOHO gateways) carry a 24-month Australian Consumer Law
                  (ACL) hardware warranty; B-Grade Pixels, Travel Routers, BYO
                  hardening, and Zero-Access OEM repairs carry 12 months.
                  Unsealed, unmodified hardware qualifies for a 14-day
                  change-of-mind return.
                </Text>
              </VStack>
            </Card>
          </Grid>

          <Section variant="section" padding={5}>
            <VStack gap={4}>
              <HStack gap={2} vAlign="center">
                <Icon icon={KeyRound} size="sm" color="accent" />
                <Heading level={2}>
                  Interactive Tamper-Seal Validator &amp; Verified Boot Guide
                </Heading>
              </HStack>

              <Grid columns={{minWidth: 280}} gap={4} align="start">
                <VStack gap={3}>
                  <TextInput
                    label="Tamper-Evident Void Seal ID Specimen"
                    description="Enter a strip serial (DBT-AU-YYYYMMDD-XXXX) to validate formatting and dispatch date."
                    value={sealInput}
                    onChange={setSealInput}
                  />
                  <HStack gap={2} wrap="wrap">
                    <Button
                      label="Load Valid Seal"
                      size="sm"
                      variant="secondary"
                      onClick={() => setSealInput('DBT-AU-20261209-0941')}
                    />
                    <Button
                      label="Test Tampered / Bad ID"
                      size="sm"
                      variant="ghost"
                      onClick={() => setSealInput('DBT-INVALID-00')}
                    />
                  </HStack>
                </VStack>

                <Banner
                  status={sealValidation.isValid ? 'success' : 'error'}
                  title={
                    sealValidation.isValid
                      ? 'Seal Format Verified (DBT-AU)'
                      : 'Seal Format Check Failed'
                  }
                  description={sealValidation.summary}
                />
              </Grid>

              <Grid columns={{minWidth: 240}} gap={4}>
                {VERIFIED_BOOT_STEPS.map((item) => (
                  <Card key={item.step} padding={4} variant="muted">
                    <VStack gap={2}>
                      <Text
                        type="code"
                        size="xsm"
                        weight="bold"
                        color="accent"
                      >
                        {item.step}
                      </Text>
                      <Text type="supporting" color="secondary">
                        {item.detail}
                      </Text>
                    </VStack>
                  </Card>
                ))}
              </Grid>

              <CodeBlock
                title="SAMPLE PIXEL 9 PRO VERIFIED BOOT FINGERPRINT (GRAPHENEOS)"
                language="plaintext"
                code="097B 2220 7B2C 96F8 6146 660E 4844 7768 3D5C 4920"
                width="100%"
                isWrapped
              />
            </VStack>
          </Section>

          <Section variant="section" padding={5}>
            <VStack gap={3}>
              <HStack gap={2} vAlign="center">
                <Icon icon={Landmark} size="sm" color="accent" />
                <Heading level={2}>
                  AU Banking, myGov &amp; Payment Transparency
                </Heading>
              </HStack>
              <Text type="supporting" color="secondary">
                Verified Australian app compatibility plus $0-surcharge PayID
                (Osko) and direct BTC / XMR / ETH settlement transparency.
              </Text>
              <Table
                data={AU_BANKING_PAYMENT_ROWS}
                idKey="id"
                isStriped
                hasHover
                columns={[
                  {key: 'system', header: 'App / Payment Rail'},
                  {key: 'profile', header: 'Configuration'},
                  {key: 'status', header: 'Status & Fee'},
                ]}
              />
            </VStack>
          </Section>

          <Section variant="section" padding={5}>
            <VStack gap={3}>
              <Heading level={2}>Frequently Asked Questions</Heading>
              <CollapsibleGroup type="single" hasDividers>
                {TRUST_FAQS.map((faq) => (
                  <Collapsible
                    key={faq.id}
                    value={faq.id}
                    trigger={
                      <Text type="body" weight="semibold">
                        {faq.question}
                      </Text>
                    }
                  >
                    <Text type="supporting" color="secondary">
                      {faq.answer}
                    </Text>
                  </Collapsible>
                ))}
              </CollapsibleGroup>
            </VStack>
          </Section>

          <HStack gap={3} wrap="wrap">
            <Button
              label="Browse Encrypted Pixels"
              variant="primary"
              size="md"
              onClick={() => onNavigate('phones')}
            />
            <Button
              label="Book Zero-Access Repair"
              variant="secondary"
              size="md"
              onClick={() => onNavigate('repair')}
            />
          </HStack>
        </VStack>
    </VStack>
  );
}
