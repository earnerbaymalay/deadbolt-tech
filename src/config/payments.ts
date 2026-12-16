import {BRAND} from '../data/catalog';

export type PaymentMethod = 'PayID' | 'BTC' | 'XMR' | 'ETH';

export const PAYMENT_RAILS = {
  payId: (import.meta.env.VITE_PAYID ?? '').trim() || BRAND.payId,
  btcAddress: (import.meta.env.VITE_BTC_ADDRESS ?? '').trim(),
  xmrAddress: (import.meta.env.VITE_XMR_ADDRESS ?? '').trim(),
  ethAddress: (import.meta.env.VITE_ETH_ADDRESS ?? '').trim(),
} as const;

export const PAYMENT_METHODS: ReadonlyArray<{
  id: PaymentMethod;
  label: string;
  shortLabel: string;
}> = [
  {id: 'PayID', label: 'PayID / Osko ($0 AU Instant)', shortLabel: 'PayID'},
  {id: 'BTC', label: 'Bitcoin (BTC)', shortLabel: 'BTC'},
  {id: 'XMR', label: 'Monero (XMR)', shortLabel: 'XMR'},
  {id: 'ETH', label: 'Ethereum (ETH)', shortLabel: 'ETH'},
];

export function getCryptoAddress(method: PaymentMethod): string {
  if (method === 'BTC') return PAYMENT_RAILS.btcAddress;
  if (method === 'XMR') return PAYMENT_RAILS.xmrAddress;
  if (method === 'ETH') return PAYMENT_RAILS.ethAddress;
  return '';
}

export async function copyToClipboard(text: string): Promise<boolean> {
  if (!text) return false;
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall back to execCommand below
  }
  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}
