'use client';

import Link from 'next/link';
import { Check, Coffee, Headset, Home, MapPin, Package, Phone, RefreshCw, ShoppingBag, Store, Truck, X } from 'lucide-react';
import type { Order, OrderStatus } from '@/lib/api';
import { inr, productPhoto } from '@/lib/format';

/**
 * "Track Order" card (design: header · status timeline · items · address · actions).
 * Colours follow admin → Settings: --green-800 (website background) for the dark parts,
 * --brand (theme colour) for progress.
 */

const SHOP_PHONE = '+91 98765 43210';
const SHOP_ADDRESS = 'Caffely, 123 Coffee Street, New York, NY 10001';

type Step = { status: OrderStatus; title: string; etaMin: number };
const DELIVERY_STEPS: Step[] = [
  { status: 'Pending', title: 'Order Placed', etaMin: 0 },
  { status: 'Processing', title: 'Preparing your order', etaMin: 5 },
  { status: 'Out for Delivery', title: 'Out for Delivery', etaMin: 20 },
  { status: 'Delivered', title: 'Delivered', etaMin: 40 },
];
const PICKUP_STEPS: Step[] = [
  { status: 'Pending', title: 'Order Placed', etaMin: 0 },
  { status: 'Processing', title: 'Preparing your order', etaMin: 5 },
  { status: 'Out for Delivery', title: 'Ready for Pick up', etaMin: 15 },
  { status: 'Delivered', title: 'Picked up', etaMin: 30 },
];

const PILL: Record<OrderStatus, string> = {
  Pending: 'Order Placed',
  Processing: 'Preparing',
  'Out for Delivery': 'In Transit',
  Delivered: 'Delivered',
  Cancelled: 'Cancelled',
};

export const trackDate = (d: string | Date) =>
  new Date(d)
    .toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: true })
    .replace(/\b(am|pm)\b/, m => m.toUpperCase());

export default function TrackOrder({ order, onRefresh, refreshing }: { order: Order; onRefresh: () => void; refreshing?: boolean }) {
  const pickup = order.mode === 'Pick up';
  const steps = pickup ? PICKUP_STEPS : DELIVERY_STEPS;
  const cancelled = order.status === 'Cancelled';
  const current = cancelled ? -1 : steps.findIndex(s => s.status === order.status);
  const placed = new Date(order.placedAt).getTime();
  const reachedAt = (s: OrderStatus) =>
    s === 'Pending' ? order.placedAt : [...(order.statusHistory ?? [])].reverse().find(h => h.status === s)?.at;
  const pill = PILL[order.status] ?? order.status;
  const name = order.customer?.name;

  return (
    <div className="track">
      <div className="track-bar">
        <h2>Track Order</h2>
        <Link href="/contact" className="track-help" aria-label="Help">
          <Headset size={20} />
        </Link>
      </div>

      <div className="track-body">
        {/* Order + status */}
        <div className="track-card track-head">
          <div className="track-ico">{pickup ? <Store size={30} /> : <Truck size={30} />}</div>
          <div className="track-head-text">
            <h3>Order {order.orderNo}</h3>
            <p>Placed on: {trackDate(order.placedAt)}</p>
          </div>
          <span className={`track-pill ${cancelled ? 'bad' : ''}`}>
            <i /> {pill}
          </span>
        </div>

        {/* Timeline */}
        <div className="track-card track-progress">
          {cancelled ? (
            <div className="track-cancelled">
              <span className="track-dot bad"><X size={18} strokeWidth={3} /></span>
              <div>
                <b>Order Cancelled</b>
                <p>This order was cancelled. Contact us if you have any questions.</p>
              </div>
            </div>
          ) : (
            <ol className="track-steps" aria-label="Order progress">
              {steps.map((s, i) => {
                const state = i < current ? 'done' : i === current ? 'current' : 'todo';
                const last = i === steps.length - 1;
                const at = reachedAt(s.status);
                const finished = state === 'current' && last;
                const when =
                  state === 'todo'
                    ? `Expected: ${trackDate(new Date(placed + s.etaMin * 60000))}`
                    : at
                      ? trackDate(at)
                      : state === 'current'
                        ? 'Just now'
                        : 'Done';
                return (
                  <li key={s.status} className={`track-step ${state} ${finished ? 'finished' : ''}`}>
                    <span className="track-dot">
                      {state === 'done' || finished ? (
                        <Check size={18} strokeWidth={3} />
                      ) : state === 'current' ? (
                        pickup ? <Coffee size={22} /> : <Truck size={22} />
                      ) : last ? (
                        <Home size={17} />
                      ) : null}
                    </span>
                    <div className="track-step-text">
                      <b>{s.title}</b>
                      <span>{when}</span>
                    </div>
                    {state === 'current' && !finished ? <em className="track-now">{pill}</em> : null}
                  </li>
                );
              })}
            </ol>
          )}
          {/* Illustration (theme colours) */}
          <div className="track-art" aria-hidden>
            <span className="track-art-blob" />
            <MapPin className="track-art-pin" size={44} />
            <Package className="track-art-box" size={70} strokeWidth={1.4} />
            {pickup ? <Coffee className="track-art-truck" size={120} strokeWidth={1.2} /> : <Truck className="track-art-truck" size={130} strokeWidth={1.2} />}
          </div>
        </div>

        {/* Items */}
        <div className="track-card track-items">
          {order.items.map((it, k) => (
            <div key={k} className="track-item">
              <img src={productPhoto(it.name, it.image || '/images/cups/cup_m1.png')} alt="" />
              <div className="track-item-text">
                <b>{it.name}</b>
                <span>Qty: {it.qty}</span>
                <strong>{inr(it.price * it.qty)}</strong>
              </div>
              {k === 0 ? (
                <Link href="/menu" className="track-soft-btn">
                  <ShoppingBag size={18} /> View Product
                </Link>
              ) : null}
            </div>
          ))}
          <div className="track-total">
            <span>Total{order.payment ? ` · ${order.payment}` : ''}</span>
            <b>{inr(order.total)}</b>
          </div>
        </div>

        {/* Address + contact */}
        <div className="track-card track-address">
          <MapPin className="track-address-pin" size={40} fill="currentColor" stroke="var(--card)" strokeWidth={1.6} />
          <div className="track-address-text">
            <b>{pickup ? 'Pick up at' : 'Delivery Address'}</b>
            {name && !pickup ? <span>{name}</span> : null}
            <span>{pickup ? SHOP_ADDRESS : order.deliveryAddress || '—'}</span>
          </div>
          <a href={`tel:${SHOP_PHONE.replace(/\s/g, '')}`} className="track-contact">
            <Phone size={20} fill="currentColor" strokeWidth={0} /> Contact Us
          </a>
        </div>

        <div className="track-actions">
          <button className="track-btn outline" onClick={onRefresh} disabled={refreshing}>
            <RefreshCw size={18} className={refreshing ? 'spin' : ''} /> Refresh Status
          </button>
          <Link href="/menu" className="track-btn">
            <ShoppingBag size={18} /> Order Again
          </Link>
        </div>
      </div>
    </div>
  );
}
