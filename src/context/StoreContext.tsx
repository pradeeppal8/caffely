import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import {
  Address,
  defaults,
  NOTIFICATION_SETTINGS,
  SECURITY_SETTINGS,
  seedAddresses,
} from '../data/account';
import {
  BasketLine,
  computePricing,
  FulfilmentMode,
  makeId,
  PickupTime,
  Pricing,
} from '../data/orderMath';
import { findMenuItem } from '../data/coffee';
import {
  brandName,
  cardKind,
  maskedCard,
  PaymentMethod,
  PaymentMethodId,
  SEED_PAYMENT_METHODS,
  WALLET_NAME,
} from '../data/payments';
import { POINTS_HISTORY, PointsEntry, VOUCHERS } from '../data/rewards';
import { buildOrderPayload, sendOrder, sendOrderStatus } from '../services/ordersApi';
import { useApp } from './AppContext';

/* ------------------------------------------------------------------ */
/* Types                                                               */
/* ------------------------------------------------------------------ */

export type CheckoutDraft = {
  mode: FulfilmentMode;
  pickup: PickupTime | null;
  voucherId: string | null;
  usePoints: boolean;
  paymentId: PaymentMethodId | null;
};

export type OrderStatus = 'active' | 'completed' | 'canceled';

export type Order = {
  id: string;
  shopId: string;
  lines: BasketLine[];
  mode: FulfilmentMode;
  pickup: PickupTime | null;
  deliveryAddress?: string;
  createdAt: Date;
  status: OrderStatus;
  remind: boolean;
  pricing: Pricing;
  /** Filled in by the post-delivery feedback flow. */
  feedback?: OrderFeedback;
  paymentId: PaymentMethodId;
  /** Payment method name at the time of ordering (e.g. "Caffely Wallet"). */
  paymentLabel: string;
  transactionId: string;
  referenceId: string;
};

export type OrderFeedback = {
  mood?: string;
  driverRating?: number;
  tip?: number;
  shopRating?: number;
  review?: string;
};

export type WalletTx = { id: string; title: string; at: Date; amount: number; method: string };

type Basket = { shopId: string | null; lines: BasketLine[] };

type StoreState = {
  basket: Basket;
  addLine: (shopId: string, line: Omit<BasketLine, 'lineId'>) => void;
  updateLine: (lineId: string, patch: Partial<BasketLine>) => void;
  removeLine: (lineId: string) => void;
  clearBasket: () => void;

  checkout: CheckoutDraft;
  setCheckout: (patch: Partial<CheckoutDraft>) => void;
  /** Places the order from the basket + checkout draft. Returns the order id, or an error message. */
  placeOrder: (deliveryAddress: string) => { ok: true; orderId: string } | { ok: false; error: string };

  orders: Order[];
  cancelOrder: (id: string) => void;
  setOrderRemind: (id: string, remind: boolean) => void;
  /** Driver delivered: order -> completed and loyalty points awarded. */
  completeDelivery: (id: string, points: number) => void;
  saveFeedback: (id: string, patch: OrderFeedback) => void;
  /** Pays a driver tip from the wallet. Returns false if the balance is too low. */
  payTip: (orderId: string, amount: number) => boolean;

  walletBalance: number;
  transactions: WalletTx[];
  topUp: (amount: number, methodId: PaymentMethodId) => void;

  pointsHistory: PointsEntry[];
  pointsBalance: number;

  favoriteShopIds: string[];
  toggleFavoriteShop: (id: string) => void;

  paymentMethods: PaymentMethod[];
  findPayment: (id: PaymentMethodId | null) => PaymentMethod | undefined;
  /** Adds a card and returns its id. */
  addCard: (card: { number: string; holder: string; expiry: string }) => PaymentMethodId;

  addresses: Address[];
  primaryAddress: Address | undefined;
  /** Creates (no id) or updates an address. Returns its id. */
  saveAddress: (a: Omit<Address, 'id'> & { id?: string }) => string;
  deleteAddress: (id: string) => void;
  setPrimaryAddress: (id: string) => void;

  settings: Settings;
  setNotificationSetting: (key: string, on: boolean) => void;
  setSecuritySetting: (key: string, on: boolean) => void;
  setLanguage: (code: string) => void;
};

export type Settings = {
  notifications: Record<string, boolean>;
  security: Record<string, boolean>;
  language: string;
};

/* ------------------------------------------------------------------ */
/* Demo seed data                                                      */
/* ------------------------------------------------------------------ */

const DAY = 86400000;
const at = (daysAgo: number, h: number, m: number, s = 0) => {
  const d = new Date(Date.now() - daysAgo * DAY);
  d.setHours(h, m, s, 0);
  return d;
};

const classicBrewLine = (lineId: string): BasketLine => ({
  lineId,
  itemId: 'm1',
  qty: 1,
  temperature: 'hot',
  size: 'grande',
  addOns: { milk: ['skim'], syrup: ['hazelnut'], topping: ['crumble'] },
  notes: 'Less sugar please.',
});

function seedOrder(
  id: string,
  mode: FulfilmentMode,
  status: OrderStatus,
  createdAt: Date,
  lines: BasketLine[],
): Order {
  const pricing = computePricing({
    lines,
    mode,
    voucher: VOUCHERS[0],
    usePoints: true,
    pointsBalance: 200,
  });
  const noon = new Date(createdAt);
  noon.setHours(12, 0, 0, 0);
  return {
    id,
    shopId: 's1',
    lines,
    mode,
    pickup: mode === 'pickup' ? { kind: 'later', at: noon } : null,
    deliveryAddress: mode === 'delivery' ? '701 7th Ave, New York, NY 10036, USA' : undefined,
    createdAt,
    status,
    remind: true,
    pricing,
    paymentId: 'wallet',
    paymentLabel: WALLET_NAME,
    transactionId: makeId('TRX'),
    referenceId: makeId('REF'),
  };
}

const SEED_ORDERS: Order[] = [
  seedOrder('ORD97805CCF', 'pickup', 'active', at(0, 9, 41, 20), [classicBrewLine('l1')]),
  seedOrder('ORD9785CCF1', 'delivery', 'active', at(0, 9, 41, 20), [classicBrewLine('l2')]),
  seedOrder('ORD51C2A7E3', 'pickup', 'completed', at(3, 8, 12), [
    { ...classicBrewLine('l3'), itemId: 'm2', addOns: { milk: [], syrup: [], topping: [] }, notes: '' },
  ]),
  seedOrder('ORD7A1E44B9', 'delivery', 'completed', at(6, 15, 30), [
    { ...classicBrewLine('l4'), itemId: 'm4', notes: '' },
  ]),
  seedOrder('ORD3F9D01C2', 'pickup', 'canceled', at(9, 10, 5), [
    { ...classicBrewLine('l5'), itemId: 'm6', notes: '' },
  ]),
];

const SEED_TRANSACTIONS: WalletTx[] = [
  { id: 't1', title: 'Classic Brew', at: at(0, 9, 41, 20), amount: -4.2, method: WALLET_NAME },
  { id: 't2', title: 'Classic Brew', at: at(0, 9, 41, 15), amount: -3.2, method: WALLET_NAME },
  { id: 't3', title: 'Top Up Wallet', at: at(2, 14, 25, 37), amount: 50, method: 'Mastercard' },
  { id: 't4', title: 'Blueberry Bliss', at: at(3, 19, 20, 49), amount: -5.5, method: 'PayPal' },
  { id: 't5', title: 'Minty Fresh Brew', at: at(4, 20, 46, 53), amount: -4.5, method: 'VISA' },
  { id: 't6', title: 'Smoky Espresso', at: at(5, 10, 7, 38), amount: -4, method: WALLET_NAME },
  { id: 't7', title: 'Top Up Wallet', at: at(7, 10, 58, 20), amount: 100, method: 'Apple Pay' },
  { id: 't8', title: 'Sunshine Latte', at: at(8, 16, 44, 57), amount: -5.5, method: WALLET_NAME },
  { id: 't9', title: 'Raspberry Rose Latte', at: at(9, 10, 5, 44), amount: -5.5, method: 'Mastercard' },
];

const emptyCheckout = (): CheckoutDraft => ({
  mode: 'pickup',
  pickup: null,
  voucherId: null,
  usePoints: false,
  paymentId: null,
});

/* ------------------------------------------------------------------ */
/* Provider                                                            */
/* ------------------------------------------------------------------ */

const StoreContext = createContext<StoreState | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const { profile } = useApp();
  const [basket, setBasket] = useState<Basket>({ shopId: null, lines: [] });
  const [checkout, setCheckoutState] = useState<CheckoutDraft>(emptyCheckout);
  const [orders, setOrders] = useState<Order[]>(SEED_ORDERS);
  const [walletBalance, setWalletBalance] = useState(948.5);
  const [transactions, setTransactions] = useState<WalletTx[]>(SEED_TRANSACTIONS);
  const [pointsHistory, setPointsHistory] = useState<PointsEntry[]>(POINTS_HISTORY);
  const [favoriteShopIds, setFavoriteShopIds] = useState<string[]>(['s1', 's9', 's10', 's11', 's12']);
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>(SEED_PAYMENT_METHODS);
  // Empty recipient = "the signed-in user"; screens fall back to the profile name.
  const [addresses, setAddresses] = useState<Address[]>(() => seedAddresses(''));
  const [settings, setSettings] = useState<Settings>(() => ({
    notifications: defaults(NOTIFICATION_SETTINGS),
    security: defaults(SECURITY_SETTINGS),
    language: 'en-US',
  }));

  const findPayment = useCallback(
    (id: PaymentMethodId | null) => (id ? paymentMethods.find(m => m.id === id) : undefined),
    [paymentMethods],
  );
  const paymentShort = useCallback(
    (id: PaymentMethodId) => findPayment(id)?.short ?? 'Card',
    [findPayment],
  );

  const pointsBalance = useMemo(
    () => pointsHistory.reduce((s, e) => s + e.amount, 0),
    [pointsHistory],
  );

  const addTx = useCallback((tx: Omit<WalletTx, 'id' | 'at'>) => {
    setTransactions(list => [{ ...tx, id: makeId('T'), at: new Date() }, ...list]);
  }, []);

  const placeOrder = useCallback<StoreState['placeOrder']>(
    deliveryAddress => {
      if (!basket.shopId || basket.lines.length === 0) {
        return { ok: false, error: 'Your basket is empty.' };
      }
      if (!checkout.paymentId) {
        return { ok: false, error: 'Please choose a payment method.' };
      }
      const voucher = VOUCHERS.find(v => v.id === checkout.voucherId) ?? null;
      const pricing = computePricing({
        lines: basket.lines,
        mode: checkout.mode,
        voucher,
        usePoints: checkout.usePoints,
        pointsBalance,
      });
      if (checkout.paymentId === 'wallet' && pricing.total > walletBalance) {
        return { ok: false, error: 'Not enough balance in your wallet. Please top up or pick another method.' };
      }

      const order: Order = {
        id: makeId('ORD'),
        shopId: basket.shopId,
        lines: basket.lines,
        mode: checkout.mode,
        pickup: checkout.mode === 'pickup' ? checkout.pickup ?? { kind: 'now' } : null,
        deliveryAddress: checkout.mode === 'delivery' ? deliveryAddress : undefined,
        createdAt: new Date(),
        status: 'active',
        remind: false,
        pricing,
        paymentId: checkout.paymentId,
        paymentLabel: paymentShort(checkout.paymentId),
        transactionId: makeId('TRX'),
        referenceId: makeId('REF'),
      };

      if (checkout.paymentId === 'wallet') {
        setWalletBalance(b => Math.round((b - pricing.total) * 100) / 100);
      }
      const firstName = findMenuItem(basket.lines[0].itemId)?.name ?? 'Coffee order';
      const more = basket.lines.length - 1;
      addTx({
        title: more > 0 ? `${firstName} + ${more} more` : firstName,
        amount: -pricing.total,
        method: paymentShort(checkout.paymentId),
      });
      if (pricing.pointsUsed > 0) {
        setPointsHistory(h => [{ id: makeId('P'), amount: -pricing.pointsUsed, at: new Date() }, ...h]);
      }
      setOrders(list => [order, ...list]);
      setBasket({ shopId: null, lines: [] });
      setCheckoutState(emptyCheckout());
      // Show it in the admin panel (background, retried if the server is unreachable).
      sendOrder(
        buildOrderPayload({
          id: order.id,
          lines: order.lines,
          mode: order.mode,
          total: pricing.total,
          deliveryAddress: order.deliveryAddress,
          payment: order.paymentLabel,
          customer: {
            name: `${profile.firstName} ${profile.lastName}`.trim(),
            email: profile.email,
            phone: profile.mobile,
          },
        }),
      );
      return { ok: true, orderId: order.id };
    },
    [basket, checkout, pointsBalance, walletBalance, addTx, paymentShort, profile],
  );

  const value = useMemo<StoreState>(
    () => ({
      basket,
      addLine: (shopId, line) =>
        setBasket(b => ({
          shopId,
          // A basket belongs to one shop; adding from another shop starts a new one.
          lines: [...(b.shopId === shopId ? b.lines : []), { ...line, lineId: makeId('L') }],
        })),
      updateLine: (lineId, patch) =>
        setBasket(b => ({ ...b, lines: b.lines.map(l => (l.lineId === lineId ? { ...l, ...patch } : l)) })),
      removeLine: lineId =>
        setBasket(b => {
          const lines = b.lines.filter(l => l.lineId !== lineId);
          return { shopId: lines.length ? b.shopId : null, lines };
        }),
      clearBasket: () => setBasket({ shopId: null, lines: [] }),

      checkout,
      setCheckout: patch => setCheckoutState(c => ({ ...c, ...patch })),
      placeOrder,

      orders,
      cancelOrder: id => {
        const order = orders.find(o => o.id === id);
        setOrders(list => list.map(o => (o.id === id ? { ...o, status: 'canceled' } : o)));
        if (order?.status === 'active') {
          sendOrderStatus(id, 'Cancelled');
        }
        if (order && order.status === 'active' && order.paymentId === 'wallet') {
          setWalletBalance(b => Math.round((b + order.pricing.total) * 100) / 100);
          addTx({ title: 'Refund', amount: order.pricing.total, method: WALLET_NAME });
        }
      },
      setOrderRemind: (id, remind) =>
        setOrders(list => list.map(o => (o.id === id ? { ...o, remind } : o))),
      completeDelivery: (id, points) => {
        const order = orders.find(o => o.id === id);
        if (!order || order.status !== 'active') {
          return; // already completed / canceled — don't award twice
        }
        setOrders(list => list.map(o => (o.id === id ? { ...o, status: 'completed' } : o)));
        sendOrderStatus(id, 'Delivered');
        if (points > 0) {
          setPointsHistory(h => [{ id: makeId('P'), amount: points, at: new Date() }, ...h]);
        }
      },
      saveFeedback: (id, patch) =>
        setOrders(list => list.map(o => (o.id === id ? { ...o, feedback: { ...o.feedback, ...patch } } : o))),
      payTip: (orderId, amount) => {
        if (amount > walletBalance) {
          return false;
        }
        setWalletBalance(b => Math.round((b - amount) * 100) / 100);
        addTx({ title: 'Tip for driver', amount: -amount, method: WALLET_NAME });
        setOrders(list =>
          list.map(o => (o.id === orderId ? { ...o, feedback: { ...o.feedback, tip: amount } } : o)),
        );
        return true;
      },

      walletBalance,
      transactions,
      topUp: (amount, methodId) => {
        setWalletBalance(b => Math.round((b + amount) * 100) / 100);
        addTx({ title: 'Top Up Wallet', amount, method: paymentShort(methodId) });
      },

      pointsHistory,
      pointsBalance,

      favoriteShopIds,
      toggleFavoriteShop: id =>
        setFavoriteShopIds(ids => (ids.includes(id) ? ids.filter(x => x !== id) : [...ids, id])),

      paymentMethods,
      findPayment,
      addCard: ({ number, holder }) => {
        const digits = number.replace(/\D/g, '');
        const kind = cardKind(digits);
        const id = makeId('CARD');
        // Only the last 4 digits are kept — never store full card numbers in app state.
        setPaymentMethods(list => [
          ...list,
          { id, kind, label: maskedCard(digits.slice(-4)), short: `${brandName(kind)} · ${holder.trim()}` },
        ]);
        return id;
      },

      addresses,
      primaryAddress: addresses.find(a => a.primary) ?? addresses[0],
      saveAddress: input => {
        const id = input.id ?? makeId('ADR');
        setAddresses(list => {
          const exists = list.some(a => a.id === id);
          const next = exists
            ? list.map(a => (a.id === id ? { ...a, ...input, id } : a))
            : [...list, { ...input, id }];
          // Exactly one primary address; the first one becomes primary if none is.
          const primaryId = input.primary ? id : next.find(a => a.primary)?.id ?? next[0]?.id;
          return next.map(a => ({ ...a, primary: a.id === primaryId }));
        });
        return id;
      },
      deleteAddress: id =>
        setAddresses(list => {
          const next = list.filter(a => a.id !== id);
          if (next.length && !next.some(a => a.primary)) {
            next[0] = { ...next[0], primary: true };
          }
          return next;
        }),
      setPrimaryAddress: id => setAddresses(list => list.map(a => ({ ...a, primary: a.id === id }))),

      settings,
      setNotificationSetting: (key, on) =>
        setSettings(s => ({ ...s, notifications: { ...s.notifications, [key]: on } })),
      setSecuritySetting: (key, on) => setSettings(s => ({ ...s, security: { ...s.security, [key]: on } })),
      setLanguage: language => setSettings(s => ({ ...s, language })),
    }),
    [
      basket,
      checkout,
      placeOrder,
      orders,
      walletBalance,
      transactions,
      addTx,
      paymentShort,
      pointsHistory,
      pointsBalance,
      favoriteShopIds,
      paymentMethods,
      findPayment,
      addresses,
      settings,
    ],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error('useStore must be used inside StoreProvider');
  }
  return ctx;
}
