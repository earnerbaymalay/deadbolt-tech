import {Divider} from '@astryxdesign/core/Divider';
import {HStack, LayoutFooter, VStack} from '@astryxdesign/core/Layout';
import {Link} from '@astryxdesign/core/Link';
import {Section} from '@astryxdesign/core/Section';
import {Text} from '@astryxdesign/core/Text';
import {BRAND} from '../data/catalog';
import {DeadboltLogo} from './DeadboltLogo';
import {NAV_ITEMS} from './SiteHeader';

export function SiteFooter() {
  return (
    <LayoutFooter hasDivider padding={0}>
      <Section variant="section" padding={6}>
        <VStack gap={5}>
          <HStack hAlign="between" vAlign="start" gap={6} wrap="wrap">
            <VStack gap={2}>
              <DeadboltLogo size="sm" showTagline />
              <Text type="supporting" color="secondary">
                {BRAND.abnNote}
              </Text>
              <Text type="supporting" color="secondary">
                OAIC Privacy Act 1988 aligned · 12–24 Month Australian Consumer
                Law Warranty
              </Text>
            </VStack>

            <HStack gap={4} wrap="wrap" vAlign="center">
              {NAV_ITEMS.filter((item) => item.id !== 'home').map((item) => (
                <Link
                  key={item.id}
                  href={item.href}
                  type="supporting"
                  color="secondary"
                >
                  {item.label}
                </Link>
              ))}
            </HStack>
          </HStack>

          <Divider />

          <HStack hAlign="between" vAlign="center" gap={3} wrap="wrap">
            <Text type="supporting" color="secondary">
              © 2026 {BRAND.name} · ABN {BRAND.abn} ({BRAND.domain} /{' '}
              {BRAND.shortDomain}) · All prices in AUD incl. GST
            </Text>
            <Text type="code" size="xsm" color="secondary">
              Bench &amp; PGP: {BRAND.email} · PayID: {BRAND.payId}
            </Text>
          </HStack>
        </VStack>
      </Section>
    </LayoutFooter>
  );
}
