/**
 * Sends orders placed in the app to the Caffely API (backend/) so they appear in the admin panel.
 *
 * Checkout never waits for this: requests run in the background and are retried
 * (every 20 s, up to ~10 minutes) if the server can't be reached. The server ignores
 * duplicates (same appOrderId), so retrying is safe.
 */
import { API_URL, APP_API_KEY } from '../config';
import { findMenuItem } from '../data/coffee';
import { ADD_ON_GROUPS, SIZES } from '../data/coffeeOptions';
import { BasketLine, FulfilmentMode, lineTotal, temperatureLabel } from '../data/orderMath';

export type AppOrderPayload = {
  appOrderId: string;
  customer: { name: string; email: string; phone: string };
  mode: 'delivery' | 'pickup';
  items: { name: string; qty: number; unitPrice: number; options: string }[];
  total: number;
  deliveryAddress?: string;
  payment: string;
};

type Job = { path: string; body: unknown; tries: number; label: string };

const queue: Job[] = [];
let timer: ReturnType<typeof setTimeout> | null = null;
const MAX_TRIES = 30;
const RETRY_MS = 20000;

async function post(path: string, body: unknown) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), 10000);
  try {
    const res = await fetch(`${API_URL}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-App-Key': APP_API_KEY },
      body: JSON.stringify(body),
      signal: ctrl.signal,
    });
    // 4xx (bad data, blocked customer…) won't get better by retrying.
    if (res.status >= 400 && res.status < 500) {
      console.warn(`[orders] ${path} rejected (${res.status})`);
      return true;
    }
    return res.ok;
  } catch {
    return false; // offline / server down → retry later
  } finally {
    clearTimeout(t);
  }
}

async function flush() {
  timer = null;
  while (queue.length) {
    const job = queue[0];
    if (await post(job.path, job.body)) {
      queue.shift();
      continue;
    }
    job.tries += 1;
    if (job.tries >= MAX_TRIES) {
      console.warn(`[orders] giving up on ${job.label}`);
      queue.shift();
      continue;
    }
    timer = setTimeout(flush, RETRY_MS);
    return;
  }
}

function enqueue(job: Omit<Job, 'tries'>) {
  queue.push({ ...job, tries: 0 });
  if (!timer) {
    flush();
  }
}

/** "Iced · Grande · Oat milk, Caramel · note: less ice" */
function lineOptions(line: BasketLine) {
  const parts: string[] = [];
  const temp = temperatureLabel(line.temperature);
  if (temp) {
    parts.push(temp);
  }
  const size = SIZES.find(s => s.key === line.size);
  if (size) {
    parts.push(size.label);
  }
  const addOns = ADD_ON_GROUPS.flatMap(g => g.options.filter(o => line.addOns[g.key]?.includes(o.id)).map(o => o.name));
  if (addOns.length) {
    parts.push(addOns.join(', '));
  }
  if (line.notes.trim()) {
    parts.push(`note: ${line.notes.trim()}`);
  }
  return parts.join(' · ');
}

export function buildOrderPayload(o: {
  id: string;
  lines: BasketLine[];
  mode: FulfilmentMode;
  total: number;
  deliveryAddress?: string;
  payment: string;
  customer: AppOrderPayload['customer'];
}): AppOrderPayload {
  return {
    appOrderId: o.id,
    customer: o.customer,
    mode: o.mode === 'pickup' ? 'pickup' : 'delivery',
    items: o.lines.map(l => ({
      name: findMenuItem(l.itemId)?.name ?? 'Coffee',
      qty: l.qty,
      unitPrice: Math.round((lineTotal(l) / Math.max(1, l.qty)) * 100) / 100,
      options: lineOptions(l),
    })),
    total: o.total,
    deliveryAddress: o.deliveryAddress,
    payment: o.payment,
  };
}

export const sendOrder = (order: AppOrderPayload) =>
  enqueue({ path: '/app/orders', body: order, label: order.appOrderId });

/** The customer cancelled, or the driver delivered — keep the admin's status in sync. */
export const sendOrderStatus = (appOrderId: string, status: 'Cancelled' | 'Delivered') =>
  enqueue({ path: `/app/orders/${encodeURIComponent(appOrderId)}/status`, body: { status }, label: `${appOrderId} ${status}` });
