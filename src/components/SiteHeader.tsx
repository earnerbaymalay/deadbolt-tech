import {ShoppingBag} from 'lucide-react';
import {Badge} from '@astryxdesign/core/Badge';
import {Button} from '@astryxdesign/core/Button';
import {Icon} from '@astryxdesign/core/Icon';
import {useMediaQuery} from '@astryxdesign/core/hooks';
import {HStack} from '@astryxdesign/core/Layout';
import {Link} from '@astryxdesign/core/Link';
import {TopNav, TopNavItem} from '@astryxdesign/core/TopNav';
import {DeadboltLogo} from './DeadboltLogo';
import type {PageId} from '../types';

export const NAV_ITEMS: ReadonlyArray<{
  id: PageId;
  href: string;
  label: string;
}> = [
  {id: 'home', href: '/', label: 'Home'},
  {id: 'phones', href: '/phones', label: 'Private Phones'},
  {id: 'hardening', href: '/hardening', label: 'Laptops & Wi-Fi'},
  {id: 'repair', href: '/repair', label: 'Repairs'},
  {id: 'trust', href: '/trust', label: 'Trust & FAQ'},
];

interface SiteHeaderProps {
  activePage: PageId;
  cartCount: number;
  onOpenCart: () => void;
}

export function SiteHeader({
  activePage,
  cartCount,
  onOpenCart,
}: SiteHeaderProps) {
  const isCompact = useMediaQuery('(max-width: 767px)');
  const quoteLabel = isCompact
    ? cartCount > 0
      ? `Quote (${cartCount})`
      : 'Quote'
    : cartCount > 0
      ? `Order / Quote (${cartCount})`
      : 'Order / Quote';

  return (
    <TopNav
      label="Primary navigation"
      heading={
        <Link href="/" label="Deadbolt Tech — Home">
          <DeadboltLogo size="sm" showTagline={!isCompact} />
        </Link>
      }
      startContent={NAV_ITEMS.map((item) => (
        <TopNavItem
          key={item.id}
          label={item.label}
          href={item.href}
          isSelected={activePage === item.id}
        />
      ))}
      endContent={
        <HStack gap={2} vAlign="center">
          {!isCompact && <Badge variant="info" label="AU EXPRESS MAIL-IN" />}
          <Button
            label={quoteLabel}
            size="md"
            variant="primary"
            icon={<Icon icon={ShoppingBag} />}
            onClick={onOpenCart}
          />
        </HStack>
      }
    />
  );
}
