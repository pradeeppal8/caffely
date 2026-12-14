import { APP_NAME } from '../context/ThemeContext';

export type Voucher = {
  id: string;
  title: string;
  body: string;
  validUntil: Date;
  minTransaction: number;
  /** Discount applied to the order subtotal at checkout. */
  percent: number;
};

export type PointsEntry = { id: string; amount: number; at: Date };

const DAY = 24 * 60 * 60 * 1000;
const daysFromNow = (d: number, h = 9, m = 0) => {
  const date = new Date(Date.now() + d * DAY);
  date.setHours(h, m, 0, 0);
  return date;
};

/** Demo vouchers — replace with the vouchers API. Dates are relative so they never look expired. */
export const VOUCHERS: Voucher[] = [
  {
    id: 'v1',
    title: '30% Off - Limited Time Offer!',
    body: 'Wake up and smell the savings! Enjoy a fantastic 30% discount on every coffee.',
    validUntil: daysFromNow(20),
    minTransaction: 2.5,
    percent: 30,
  },
  {
    id: 'v2',
    title: 'Early Bird Brews',
    body: 'Enjoy 20% off on all coffee orders before 10 AM!',
    validUntil: daysFromNow(20),
    minTransaction: 2.5,
    percent: 20,
  },
  {
    id: 'v3',
    title: 'Coffee Delights Await!',
    body: 'Embark on a coffee journey like no other! Introducing our new seasonal menu.',
    validUntil: daysFromNow(13),
    minTransaction: 4.5,
    percent: 10,
  },
  {
    id: 'v4',
    title: 'Weekend Coffee Fiesta!',
    body: 'Kick off the weekend with our Coffee Fiesta! Enjoy buy one, get one half price.',
    validUntil: daysFromNow(15),
    minTransaction: 3,
    percent: 25,
  },
  {
    id: 'v5',
    title: 'Weekend Refuel',
    body: '15% off on all drinks every Saturday and Sunday.',
    validUntil: daysFromNow(12),
    minTransaction: 3.5,
    percent: 15,
  },
  {
    id: 'v6',
    title: 'Free Upsize Friday',
    body: 'Get your Tall upgraded to Grande for free every Friday.',
    validUntil: daysFromNow(30),
    minTransaction: 3,
    percent: 10,
  },
];

/** Points a user can spend: 100 points = $1.00. */
export const POINTS_PER_DOLLAR = 100;

export const POINTS_HISTORY: PointsEntry[] = [
  { id: 'p1', amount: 25, at: daysFromNow(0, 9, 41) },
  { id: 'p2', amount: -200, at: daysFromNow(0, 9, 41) },
  { id: 'p3', amount: 50, at: daysFromNow(-3, 19, 20) },
  { id: 'p4', amount: 100, at: daysFromNow(-4, 20, 46) },
  { id: 'p5', amount: 50, at: daysFromNow(-5, 10, 7) },
  { id: 'p6', amount: -100, at: daysFromNow(-8, 16, 44) },
  { id: 'p7', amount: 25, at: daysFromNow(-10, 8, 15) },
  { id: 'p8', amount: 75, at: daysFromNow(-12, 13, 30) },
  { id: 'p9', amount: 175, at: daysFromNow(-20, 11, 5) },
];

/** Balance shown on the points card = sum of the history. */
export const pointsBalance = (history: PointsEntry[] = POINTS_HISTORY) =>
  history.reduce((sum, e) => sum + e.amount, 0);

/** "Dec 22, 2026" */
export const formatDate = (d: Date) =>
  d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

/** "Dec 22, 2026 · 09:41:20 AM" */
export const formatDateTime = (d: Date) => {
  const h = d.getHours();
  const hh = String(h % 12 || 12).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  const ss = String(d.getSeconds()).padStart(2, '0');
  return `${formatDate(d)} · ${hh}:${mm}:${ss} ${h < 12 ? 'AM' : 'PM'}`;
};

/** Stable 6-character referral code derived from the user's email (demo). */
export function referralCode(seed: string) {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const MOD = 2147483647; // keeps the arithmetic within safe integers
  let h = 7;
  for (let i = 0; i < seed.length; i++) {
    h = (h * 31 + seed.charCodeAt(i)) % MOD;
  }
  let code = '';
  for (let i = 0; i < 6; i++) {
    h = (h * 48271 + i) % MOD;
    code += alphabet[h % alphabet.length];
  }
  return code;
}

export const referralMessage = (code: string, link?: string) =>
  `Join me on ${APP_NAME} and get a free coffee! Use my referral code: ${code}` +
  (link ? `\n${link}` : '');
