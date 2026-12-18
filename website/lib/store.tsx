'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { Check, X } from 'lucide-react';
import { api, Customer, MenuItem, TOKEN_KEY } from './api';
import { DrinkOptions, optionsExtra, optionsLabel } from './productOptions';

/* ───────── Cart (kept in localStorage) ───────── */

/**
 * One cart line. `key` = product id, or product id + options when the drink was customised on
 * its page (the same coffee in two sizes is two lines).
 */
export type CartLine = {
  key: string;
  productId: string;
  name: string;
  price: number;
  image: string;
  qty: number;
  options?: DrinkOptions;
};

type CartState = {
  lines: CartLine[];
  count: number;
  subtotal: number;
  add: (item: MenuItem, image: string, qty?: number, options?: DrinkOptions) => void;
  /** By line key (= product id for lines without options). */
  setQty: (key: string, qty: number) => void;
  remove: (key: string) => void;
  clear: () => void;
  ready: boolean;
};

const CART_KEY = 'caffely-web-cart';
const CartContext = createContext<CartState | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(CART_KEY);
      // older carts had no line keys
      if (raw) setLines((JSON.parse(raw) as CartLine[]).map(l => ({ ...l, key: l.key || l.productId })));
    } catch {
      /* corrupt cart → start empty */
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) localStorage.setItem(CART_KEY, JSON.stringify(lines));
  }, [lines, ready]);

  const value = useMemo<CartState>(
    () => ({
      lines,
      ready,
      count: lines.reduce((s, l) => s + l.qty, 0),
      subtotal: lines.reduce((s, l) => s + l.price * l.qty, 0),
      add: (item, image, qty = 1, options) =>
        setLines(ls => {
          const key = options ? `${item.id}|${optionsLabel(options)}` : item.id;
          const hit = ls.find(l => l.key === key);
          if (hit) return ls.map(l => (l.key === key ? { ...l, qty: Math.min(20, l.qty + qty) } : l));
          const price = Math.max(0, item.price + (options ? optionsExtra(options) : 0));
          return [...ls, { key, productId: item.id, name: item.name, price, image, qty: Math.min(20, qty), options }];
        }),
      setQty: (key, qty) =>
        setLines(ls => (qty <= 0 ? ls.filter(l => l.key !== key) : ls.map(l => (l.key === key ? { ...l, qty: Math.min(20, qty) } : l)))),
      remove: key => setLines(ls => ls.filter(l => l.key !== key)),
      clear: () => setLines([]),
    }),
    [lines, ready],
  );
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside CartProvider');
  return ctx;
}

/* ───────── Customer account ───────── */

type AuthState = {
  user: Customer | null;
  ready: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (data: { name: string; email: string; phone: string; password: string }) => Promise<void>;
  logout: () => void;
  /** After the profile was edited (My Account). */
  updateUser: (u: Customer) => void;
};

const USER_KEY = 'caffely-web-user';
const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<Customer | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const raw = localStorage.getItem(USER_KEY);
    if (raw && localStorage.getItem(TOKEN_KEY)) setUser(JSON.parse(raw));
    setReady(true);
    // Validate the saved session quietly.
    if (localStorage.getItem(TOKEN_KEY)) {
      api<{ user: Customer }>('/auth/me')
        .then(r => setUser(r.user))
        .catch(e => {
          if (e.status === 401) {
            localStorage.removeItem(TOKEN_KEY);
            localStorage.removeItem(USER_KEY);
            setUser(null);
          }
        });
    }
  }, []);

  const save = (token: string, u: Customer) => {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, JSON.stringify(u));
    setUser(u);
  };

  const value = useMemo<AuthState>(
    () => ({
      user,
      ready,
      login: async (email, password) => {
        const r = await api<{ token: string; user: Customer }>('/auth/login', { body: { email, password } });
        save(r.token, r.user);
      },
      register: async data => {
        const r = await api<{ token: string; user: Customer }>('/auth/register', { body: data });
        save(r.token, r.user);
      },
      logout: () => {
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(USER_KEY);
        setUser(null);
      },
      updateUser: u => {
        localStorage.setItem(USER_KEY, JSON.stringify(u));
        setUser(u);
      },
    }),
    [user, ready],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}

/* ───────── Guest orders (so "My Orders" works without an account) ───────── */

const GUEST_KEY = 'caffely-web-guest-orders';
export type GuestOrderRef = { orderNo: string; email: string };

export const guestOrders = (): GuestOrderRef[] => {
  try {
    return JSON.parse(localStorage.getItem(GUEST_KEY) || '[]');
  } catch {
    return [];
  }
};
export const rememberGuestOrder = (ref: GuestOrderRef) =>
  localStorage.setItem(GUEST_KEY, JSON.stringify([ref, ...guestOrders().filter(o => o.orderNo !== ref.orderNo)].slice(0, 20)));

/* ───────── Toasts ───────── */

type Toast = { id: number; text: string; tone: 'ok' | 'error'; leaving?: boolean };
const ToastContext = createContext<(text: string, tone?: Toast['tone']) => void>(() => {});
const TOAST_MS = 3500;

/** Card toasts at the top-right: coloured bar, round icon, title + message, close button. */
export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<Toast[]>([]);
  const dismiss = useCallback((id: number) => {
    setItems(l => l.map(t => (t.id === id ? { ...t, leaving: true } : t)));
    setTimeout(() => setItems(l => l.filter(t => t.id !== id)), 260); // after the slide-out
  }, []);
  const push = useCallback(
    (text: string, tone: Toast['tone'] = 'ok') => {
      const id = Date.now() + Math.random();
      setItems(l => [...l, { id, text, tone }].slice(-3));
      setTimeout(() => dismiss(id), TOAST_MS);
    },
    [dismiss],
  );
  return (
    <ToastContext.Provider value={push}>
      {children}
      <div className="toasts" aria-live="polite">
        {items.map(t => (
          <div key={t.id} className={`toast ${t.tone} ${t.leaving ? 'leaving' : ''}`} role={t.tone === 'error' ? 'alert' : 'status'}>
            <span className="toast-icon">{t.tone === 'error' ? <X size={19} strokeWidth={3} /> : <Check size={19} strokeWidth={3.2} />}</span>
            <span className="toast-text">
              <b>{t.tone === 'error' ? 'Error' : 'Success'}</b>
              <span>{t.text}</span>
            </span>
            <button className="toast-close" onClick={() => dismiss(t.id)} aria-label="Dismiss"><X size={16} /></button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);

/* ───────── Data loading with skeletons ───────── */

/** `const { data, loading, error, reload } = useFetch(() => api('/menu'), [])` */
export function useFetch<T>(fn: () => Promise<T>, deps: unknown[]) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tick, setTick] = useState(0);
  useEffect(() => {
    let alive = true;
    setLoading(true);
    setError(null);
    fn()
      .then(d => alive && setData(d))
      .catch(e => alive && setError(e.message || 'Something went wrong'))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, tick]);
  return { data, loading, error, reload: () => setTick(t => t + 1) };
}
