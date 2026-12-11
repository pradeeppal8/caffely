import { APP_NAME } from '../context/ThemeContext';

/** Which logo / brand a payment method shows. */
export type PaymentKind =
  | 'wallet'
  | 'paypal'
  | 'googlepay'
  | 'applepay'
  | 'mastercard'
  | 'visa'
  | 'amex'
  | 'jcb'
  | 'card';

export type PaymentMethodId = string;

export type PaymentMethod = {
  id: PaymentMethodId;
  kind: PaymentKind;
  /** Shown in the picker. */
  label: string;
  /** Shown in receipts / transaction lists. */
  short: string;
};

export const WALLET_NAME = `${APP_NAME} Wallet`;

export const maskedCard = (last4: string) => `•••• •••• •••• ${last4}`;

/** Ways to pay out of the box (wallet first). Cards added by the user are appended in the store. */
export const SEED_PAYMENT_METHODS: PaymentMethod[] = [
  { id: 'wallet', kind: 'wallet', label: 'My Wallet', short: WALLET_NAME },
  { id: 'paypal', kind: 'paypal', label: 'PayPal', short: 'PayPal' },
  { id: 'googlepay', kind: 'googlepay', label: 'Google Pay', short: 'Google Pay' },
  { id: 'applepay', kind: 'applepay', label: 'Apple Pay', short: 'Apple Pay' },
  { id: 'mastercard', kind: 'mastercard', label: maskedCard('4679'), short: 'Mastercard' },
  { id: 'visa', kind: 'visa', label: maskedCard('5567'), short: 'VISA' },
];

const BRAND_NAMES: Record<PaymentKind, string> = {
  wallet: WALLET_NAME,
  paypal: 'PayPal',
  googlepay: 'Google Pay',
  applepay: 'Apple Pay',
  mastercard: 'Mastercard',
  visa: 'VISA',
  amex: 'American Express',
  jcb: 'JCB',
  card: 'Card',
};

export const brandName = (k: PaymentKind) => BRAND_NAMES[k];

/** Card brand from the number's prefix (IIN). */
export function cardKind(number: string): PaymentKind {
  const d = number.replace(/\D/g, '');
  if (/^4/.test(d)) {
    return 'visa';
  }
  if (/^(5[1-5]|2[2-7])/.test(d)) {
    return 'mastercard';
  }
  if (/^3[47]/.test(d)) {
    return 'amex';
  }
  if (/^35/.test(d)) {
    return 'jcb';
  }
  return 'card';
}

/** Luhn checksum — catches most typos in card numbers. */
export function luhnValid(number: string) {
  const d = number.replace(/\D/g, '');
  if (d.length < 13 || d.length > 19) {
    return false;
  }
  let sum = 0;
  for (let i = 0; i < d.length; i++) {
    let n = Number(d[d.length - 1 - i]);
    if (i % 2 === 1) {
      n *= 2;
      if (n > 9) {
        n -= 9;
      }
    }
    sum += n;
  }
  return sum % 10 === 0;
}

/** "4111111111111111" -> "4111 1111 1111 1111" (Amex: 4-6-5). */
export function formatCardNumber(text: string) {
  const d = text.replace(/\D/g, '').slice(0, 19);
  if (cardKind(d) === 'amex') {
    return [d.slice(0, 4), d.slice(4, 10), d.slice(10, 15)].filter(Boolean).join(' ');
  }
  return d.replace(/(.{4})/g, '$1 ').trim();
}

/** "0628" -> "06/28"; valid when the month is 01-12 and not in the past. */
export function formatExpiry(text: string) {
  const d = text.replace(/\D/g, '').slice(0, 4);
  return d.length <= 2 ? d : `${d.slice(0, 2)}/${d.slice(2)}`;
}

export function expiryValid(value: string, now = new Date()) {
  const m = /^(\d{2})\/(\d{2})$/.exec(value);
  if (!m) {
    return false;
  }
  const month = Number(m[1]);
  const year = 2000 + Number(m[2]);
  if (month < 1 || month > 12) {
    return false;
  }
  // Valid through the last day of the expiry month.
  return new Date(year, month, 1) > now;
}

export const SERVICE_FEE = 1;
export const DELIVERY_FEE = 1;
