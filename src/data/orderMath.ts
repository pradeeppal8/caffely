import { findMenuItem } from './coffee';
import { ADD_ON_GROUPS, AddOnGroup, SIZES, SizeKey, Temperature } from './coffeeOptions';
import { DELIVERY_FEE, SERVICE_FEE } from './payments';
import { POINTS_PER_DOLLAR, Voucher } from './rewards';

export type AddOnSelections = Record<AddOnGroup['key'], string[]>;

export const emptyAddOns = (): AddOnSelections => ({ milk: [], syrup: [], topping: [] });

/** One configured product in the basket / an order. */
export type BasketLine = {
  lineId: string;
  itemId: string;
  qty: number;
  temperature: Temperature | null;
  size: SizeKey | null;
  addOns: AddOnSelections;
  notes: string;
};

export type FulfilmentMode = 'pickup' | 'delivery';

export type PickupTime = { kind: 'now' } | { kind: 'later'; at: Date };

export type Pricing = {
  subtotal: number;
  serviceFee: number;
  deliveryFee: number;
  discount: number;
  pointsUsed: number;
  pointsValue: number;
  total: number;
};

const round2 = (n: number) => Math.round(n * 100) / 100;

export function lineUnitPrice(line: Pick<BasketLine, 'itemId' | 'size' | 'addOns'>) {
  const base = findMenuItem(line.itemId)?.price ?? 0;
  const size = SIZES.find(s => s.key === line.size)?.price ?? 0;
  const extras = ADD_ON_GROUPS.reduce(
    (sum, g) => sum + g.options.filter(o => line.addOns[g.key].includes(o.id)).reduce((s, o) => s + o.price, 0),
    0,
  );
  return round2(base + size + extras);
}

export const lineTotal = (line: BasketLine) => round2(lineUnitPrice(line) * line.qty);

export const basketSubtotal = (lines: BasketLine[]) => round2(lines.reduce((s, l) => s + lineTotal(l), 0));

export const basketCount = (lines: BasketLine[]) => lines.reduce((s, l) => s + l.qty, 0);

/** Receipt rows for one line: base price, size, add-ons (per unit). */
export function lineBreakdown(line: BasketLine) {
  const item = findMenuItem(line.itemId);
  const rows: { label: string; amount: number }[] = [{ label: 'Base Price', amount: item?.price ?? 0 }];
  const size = SIZES.find(s => s.key === line.size);
  if (size) {
    rows.push({ label: `Size (${size.label})`, amount: size.price });
  }
  for (const g of ADD_ON_GROUPS) {
    for (const o of g.options) {
      if (line.addOns[g.key].includes(o.id)) {
        rows.push({ label: `1 x ${o.name}`, amount: o.price });
      }
    }
  }
  return rows;
}

export const temperatureLabel = (t: Temperature | null) => (t === 'iced' ? 'Iced' : t === 'hot' ? 'Hot' : '');

export function computePricing(opts: {
  lines: BasketLine[];
  mode: FulfilmentMode;
  voucher?: Voucher | null;
  usePoints: boolean;
  pointsBalance: number;
}): Pricing {
  const subtotal = basketSubtotal(opts.lines);
  const serviceFee = subtotal > 0 ? SERVICE_FEE : 0;
  const deliveryFee = subtotal > 0 && opts.mode === 'delivery' ? DELIVERY_FEE : 0;
  const voucherOk = !!opts.voucher && subtotal >= opts.voucher.minTransaction;
  const discount = voucherOk ? round2((subtotal * opts.voucher!.percent) / 100) : 0;
  const beforePoints = round2(subtotal + serviceFee + deliveryFee - discount);
  const pointsUsed = opts.usePoints
    ? Math.max(0, Math.min(opts.pointsBalance, Math.floor(beforePoints * POINTS_PER_DOLLAR)))
    : 0;
  const pointsValue = round2(pointsUsed / POINTS_PER_DOLLAR);
  return {
    subtotal,
    serviceFee,
    deliveryFee,
    discount,
    pointsUsed,
    pointsValue,
    total: round2(beforePoints - pointsValue),
  };
}

/** "ORD97805CCF" style ids. */
export function makeId(prefix: string, length = 8) {
  let s = '';
  while (s.length < length) {
    s += Math.random().toString(36).slice(2).toUpperCase();
  }
  return prefix + s.slice(0, length);
}

/** "12:00 PM" */
export function clockLabel(d: Date) {
  const h = d.getHours();
  return `${String(h % 12 || 12).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;
}

/** "Today, Dec 22 2026" / "Tomorrow, …" / "Mon, Dec 22 2026" */
export function dayWithDate(d: Date, now = new Date()) {
  const date = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) + ` ${d.getFullYear()}`;
  const startOf = (x: Date) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const diff = Math.round((startOf(d) - startOf(now)) / 86400000);
  const prefix =
    diff === 0 ? 'Today' : diff === 1 ? 'Tomorrow' : d.toLocaleDateString('en-US', { weekday: 'short' });
  return `${prefix}, ${date}`;
}
