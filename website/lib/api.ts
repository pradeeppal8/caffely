/**
 * Calls to the Caffely API (backend/src/publicRoutes.js). The base URL comes from
 * NEXT_PUBLIC_API_URL (.env.local). By default it uses the same host the site was opened on,
 * port 5000 — so it also works from a phone on the same Wi-Fi.
 */
export const TOKEN_KEY = 'caffely-web-token';

export function apiBase() {
  if (process.env.NEXT_PUBLIC_API_URL) return process.env.NEXT_PUBLIC_API_URL;
  if (typeof window !== 'undefined') return `${window.location.protocol}//${window.location.hostname}:5000/api`;
  return 'http://localhost:5000/api';
}

/** Product images like "/images/cups/…" live on the website too; absolute URLs pass through. */
export const assetUrl = (path: string) => path;

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

export async function api<T>(path: string, opts: { method?: string; body?: unknown; auth?: boolean } = {}): Promise<T> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  const token = typeof window !== 'undefined' ? localStorage.getItem(TOKEN_KEY) : null;
  if (token) headers.Authorization = `Bearer ${token}`;
  let res: Response;
  try {
    res = await fetch(`${apiBase()}/public${path}`, {
      method: opts.method ?? (opts.body ? 'POST' : 'GET'),
      headers,
      body: opts.body ? JSON.stringify(opts.body) : undefined,
      cache: 'no-store',
    });
  } catch {
    throw new ApiError(0, 'Cannot reach the server. Please check your connection and try again.');
  }
  const text = await res.text();
  const data = text ? JSON.parse(text) : null;
  if (!res.ok) throw new ApiError(res.status, data?.message || `Request failed (${res.status})`);
  return data as T;
}

/* ---- types returned by the API ---- */

export type MenuItem = {
  id: string;
  code: string;
  name: string;
  category: string;
  price: number;
  image: string;
  sold: number;
  rating: number;
  reviews: number;
};

export type Review = { id: string; name: string; product: string; rating: number; text: string; postedAt: string };

export type OrderStatus = 'Pending' | 'Processing' | 'Out for Delivery' | 'Delivered' | 'Cancelled';
export type Order = {
  id: string;
  orderNo: string;
  status: OrderStatus;
  placedAt: string;
  mode: 'Delivery' | 'Pick up';
  total: number;
  payment: string;
  deliveryAddress: string;
  /** Coupon used (e.g. BREWCLUB10) and the ₹ it took off. */
  coupon?: string;
  discount?: number;
  /** When each status was reached (older orders may not have it). */
  statusHistory?: { status: OrderStatus; at: string }[];
  customer?: { name: string; phone: string } | null;
  items: { name: string; qty: number; price: number; image?: string; options?: string; productId?: string }[];
};

/** My Account page data (GET /public/account). */
export type Account = {
  user: Customer;
  profile: {
    dob: string;
    joinedAt: string;
    addresses: { id: string; label: string; line: string; isDefault: boolean }[];
    payments: { id: string; type: 'card' | 'upi'; brand: string; last4: string; upi: string; isDefault: boolean }[];
  };
  rewards: { points: number; tier: string; orders: number };
};

export type Customer = { id: string; name: string; email: string; phone: string };
