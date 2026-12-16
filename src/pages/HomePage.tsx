import {
  ArrowRight,
  CheckCircle2,
  Laptop,
  Lock,
  PackageCheck,
  Router,
  ShieldCheck,
  Smartphone,
  Wrench,
} from 'lucide-react';
import {AspectRatio} from '@astryxdesign/core/AspectRatio';
import {Badge} from '@astryxdesign/core/Badge';
import {Button} from '@astryxdesign/core/Button';
import {Card} from '@astryxdesign/core/Card';
import {Code} from '@astryxdesign/core/Code';
import {Divider} from '@astryxdesign/core/Divider';
import {Grid} from '@astryxdesign/core/Grid';
import {Icon} from '@astryxdesign/core/Icon';
import {HStack, VStack} from '@astryxdesign/core/Layout';
import {Section} from '@astryxdesign/core/Section';
import {Heading, Text} from '@astryxdesign/core/Text';
import {BRAND, GRADES} from '../data/catalog';
import type {DeviceGrade, PageId, PageProps} from '../types';

const TELEMETRY_PILLS = [
  'No Google Tracking',
  'Never Need Your PIN',
  '12–24 Mo AU Warranty',
  'Tamper-Sealed AusPost Express',
] as const;

const PILLARS: {
  id: string;
  page: PageId;
  badge: string;
  badgeVariant: 'info' | 'neutral' | 'success';
  title: string;
  priceHint: string;
  summary: string;
  cta: string;
  icon: typeof Smartphone;
}[] = [
  {
    id: 'pillar-phones',
    page: 'phones',
    badge: 'No Tracking',
    badgeVariant: 'info',
    title: 'Private Pixels',
    priceHint: 'From A$460',
    summary:
      'Refurbished & Open-Box Google Pixels set up with GrapheneOS — no bloatware, no tracking, and Australian banking apps still work.',
    cta: 'Browse Pixels',
    icon: Smartphone,
  },
  {
    id: 'pillar-laptops',
    page: 'hardening',
    badge: 'Encrypted',
    badgeVariant: 'info',
    title: 'Laptop Security',
    priceHint: 'From A$249',
    summary:
      'Mail in your own laptop (A$249) or buy a ready-to-go ThinkPad (A$1,290+) with full-disk encryption and secure login.',
    cta: 'View Laptops',
    icon: Laptop,
  },
  {
    id: 'pillar-network',
    page: 'hardening',
    badge: 'Built-In VPN',
    badgeVariant: 'info',
    title: 'Home & Travel Wi-Fi',
    priceHint: 'From A$229',
    summary:
      'Plug-and-play travel and home routers with built-in VPN protection and automatic ad & tracker blocking.',
    cta: 'View Routers',
    icon: Router,
  },
  {
    id: 'pillar-repair',
    page: 'repair',
    badge: 'Keep Your PIN',
    badgeVariant: 'success',
    title: 'Passcode-Free Repair',
    priceHint: 'From A$139',
    summary:
      'Genuine-grade screen, battery, and port repairs using Repair Mode and tamper-sealed Express Post. Your PIN stays private.',
    cta: 'Book a Repair',
    icon: Wrench,
  },
];

const MAIL_IN_STEPS = [
  {
    step: '01',
    title: 'Order or Book Online',
    detail:
      'Pick your device or repair online and get an instant AUD quote — no account signup needed.',
  },
  {
    step: '02',
    title: 'Tamper-Sealed Express Post',
    detail:
      'We ship via plain AusPost Express with a numbered security seal (DBT-AU-YYYYMMDD-XXXX) you can check on arrival.',
  },
  {
    step: '03',
    title: 'Setup or Repair (No PIN Needed)',
    detail:
      'We set up your device or complete your repair in Repair Mode on an ESD-safe bench — we never ask for your unlock PIN.',
  },
  {
    step: '04',
    title: 'Check & Enjoy',
    detail:
      'Match your security seal on delivery and verify your device in under a minute. Backed by a 12–24 month AU warranty.',
  },
];

export function HomePage({onNavigate}: PageProps) {
  const gradeKeys: DeviceGrade[] = ['Open-Box', 'A-Grade', 'B-Grade'];

  return (
    <VStack gap={6}>
      <Section variant="section" padding={5} dividers={['bottom']}>
        <VStack gap={5}>
          <Grid columns={{minWidth: 320, max: 2, repeat: 'fit'}} gap={6} align="center">
            <VStack gap={4}>
              <HStack gap={2} wrap="wrap" vAlign="center">
                <Badge
                  variant="info"
                  label="Australia-Wide Express Mail-In"
                />
                <Badge
                  variant="neutral"
                  label="12–24 Month AU Warranty"
                />
              </HStack>

              <Heading level={1} type="display-2">
                {BRAND.tagline}
              </Heading>

              <Text type="body" color="secondary">
                Refurbished Google Pixels set up with GrapheneOS (no Google
                tracking), security-hardened laptops, private Wi-Fi routers, and
                genuine-part repairs that never ask for your PIN. Built for
                everyday Australians who value their privacy.
              </Text>

              <HStack gap={3} wrap="wrap">
                <Button
                  label="Shop Private Pixels"
                  variant="primary"
                  size="lg"
                  icon={<Icon icon={Smartphone} />}
                  onClick={() => onNavigate('phones')}
                />
                <Button
                  label="Book a Repair"
                  variant="secondary"
                  size="lg"
                  icon={<Icon icon={Wrench} />}
                  onClick={() => onNavigate('repair')}
                />
                <Button
                  label="Trust & FAQ"
                  variant="ghost"
                  size="lg"
                  icon={<Icon icon={ShieldCheck} />}
                  onClick={() => onNavigate('trust')}
                />
              </HStack>
            </VStack>

            <Card padding={0}>
              <AspectRatio ratio={16 / 9} fit="cover">
                <img
                  src={`${import.meta.env.BASE_URL}assets/deadbolt-hero-hardware.jpg`}
                  alt="Deadbolt Tech sovereign hardware bench featuring Pixel GrapheneOS handset, hardened ThinkPad, and travel router"
                />
              </AspectRatio>
            </Card>
          </Grid>

          <Section variant="muted" padding={3}>
            <HStack gap={4} wrap="wrap" hAlign="between" vAlign="center">
              {TELEMETRY_PILLS.map((item) => (
                <HStack key={item} gap={2} vAlign="center">
                  <Icon icon={CheckCircle2} size="sm" color="success" />
                  <Text type="code" size="xsm" weight="semibold">
                    {item}
                  </Text>
                </HStack>
              ))}
            </HStack>
          </Section>
        </VStack>
      </Section>

      <Section variant="transparent" padding={0}>
        <VStack gap={4}>
          <HStack hAlign="between" vAlign="end" wrap="wrap" gap={2}>
            <VStack gap={1}>
              <Text type="code" size="xsm" weight="bold" color="accent">
                WHAT WE DO
              </Text>
              <Heading level={2}>Simple, Private Tech &amp; Repairs</Heading>
            </VStack>
            <Text type="supporting" color="secondary">
              All prices in AUD incl. GST · 100% online nationwide Australia
            </Text>
          </HStack>

          <Grid columns={{minWidth: 250}} gap={4}>
            {PILLARS.map((pillar) => (
              <Card key={pillar.id} padding={4}>
                <VStack gap={3} vAlign="between" height="100%">
                  <VStack gap={2}>
                    <HStack hAlign="between" vAlign="center" gap={2} wrap="wrap">
                      <Badge
                        variant={pillar.badgeVariant}
                        label={pillar.badge}
                      />
                      <Text
                        type="code"
                        size="xsm"
                        weight="bold"
                        color="accent"
                        hasTabularNumbers
                      >
                        {pillar.priceHint}
                      </Text>
                    </HStack>
                    <HStack gap={2} vAlign="center">
                      <Icon icon={pillar.icon} size="sm" color="accent" />
                      <Heading level={3}>{pillar.title}</Heading>
                    </HStack>
                    <Text type="supporting" color="secondary">
                      {pillar.summary}
                    </Text>
                  </VStack>
                  <Button
                    label={pillar.cta}
                    variant="secondary"
                    size="md"
                    icon={<Icon icon={ArrowRight} />}
                    onClick={() => onNavigate(pillar.page)}
                  />
                </VStack>
              </Card>
            ))}
          </Grid>
        </VStack>
      </Section>

      <Divider />

      <Section variant="section" padding={5}>
        <VStack gap={4}>
          <VStack gap={1}>
            <Text type="code" size="xsm" weight="bold" color="accent">
              CONDITION GRADES
            </Text>
            <Heading level={2}>
              Pick Your Condition &amp; Budget
            </Heading>
            <Text type="body" color="secondary">
              Every phone passes the exact same hardware, screen, and battery
              checks. You just choose the cosmetic look you want.
            </Text>
          </VStack>

          <Grid columns={{minWidth: 260}} gap={4}>
            {gradeKeys.map((key) => {
              const info = GRADES[key];
              return (
                <Card key={key} padding={4} variant="muted">
                  <VStack gap={2}>
                    <HStack hAlign="between" vAlign="center">
                      <Heading level={3}>{info.grade}</Heading>
                      <Badge
                        variant={info.badgeVariant}
                        label={`${info.warrantyMonths} Mo ACL`}
                      />
                    </HStack>
                    <Text type="supporting" weight="semibold">
                      Battery: {info.batteryMinimum}
                    </Text>
                    <Text type="supporting" color="secondary">
                      {info.cosmeticSummary}
                    </Text>
                  </VStack>
                </Card>
              );
            })}
          </Grid>
        </VStack>
      </Section>

      <Section variant="transparent" padding={0}>
        <VStack gap={4}>
          <VStack gap={1}>
            <Text type="code" size="xsm" weight="bold" color="accent">
              HOW IT WORKS
            </Text>
            <Heading level={2}>4 Simple Mail-In Steps</Heading>
          </VStack>

          <Grid columns={{minWidth: 230}} gap={4}>
            {MAIL_IN_STEPS.map((item) => (
              <Card key={item.step} padding={4}>
                <VStack gap={2}>
                  <HStack gap={2} vAlign="center">
                    <Icon icon={PackageCheck} size="sm" color="accent" />
                    <Text type="code" size="xsm" weight="bold" color="accent">
                      STEP {item.step}
                    </Text>
                  </HStack>
                  <Heading level={4}>{item.title}</Heading>
                  <Text type="supporting" color="secondary">
                    {item.detail}
                  </Text>
                </VStack>
              </Card>
            ))}
          </Grid>
        </VStack>
      </Section>

      <Card padding={5} variant="muted">
        <HStack hAlign="between" vAlign="center" wrap="wrap" gap={4}>
          <VStack gap={1} maxWidth="42rem">
            <HStack gap={2} vAlign="center">
              <Icon icon={Lock} size="sm" color="accent" />
              <Heading level={3}>
                Don’t Take Our Word for It — Check It Yourself
              </Heading>
            </HStack>
            <Text type="body" color="secondary">
              Every parcel ships with a numbered security seal (
              <Code>DBT-AU-YYYYMMDD-XXXX</Code>) and a simple 60-second guide so
              you can verify your device on arrival. Backed by Australian
              Consumer Law and PayID ($0 fees).
            </Text>
          </VStack>
          <HStack gap={3} wrap="wrap">
            <Button
              label="Trust, Warranty & FAQ"
              variant="primary"
              size="md"
              onClick={() => onNavigate('trust')}
            />
            <Button
              label="Laptops & Wi-Fi"
              variant="secondary"
              size="md"
              onClick={() => onNavigate('hardening')}
            />
          </HStack>
        </HStack>
      </Card>
    </VStack>
  );
}
