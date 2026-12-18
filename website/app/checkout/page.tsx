'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { ArrowLeft, Banknote, Building2, CreditCard, Lock, Smartphone } from 'lucide-react';
import { api, Order } from '@/lib/api';
import { inr } from '@/lib/format';
import { rememberGuestOrder, useAuth, useCart, useToast } from '@/lib/store';
import { COUPON_KEY, useCelebrate } from '@/components/Celebration';

const PAYMENTS = [
  { key: 'UPI', Icon: Smartphone },
  { key: 'Credit/Debit Card', Icon: CreditCard },
  { key: 'Net Banking', Icon: Building2 },
  { key: 'Cash on Delivery', Icon: Banknote },
] as const;
type Payment = (typeof PAYMENTS)[number]['key'];
const STEPS = ['Shipping', 'Payment', 'Review'];

export default function Checkout() {
  const toast = useToast();
  const { user } = useAuth();
  const { lines, subtotal, clear, ready } = useCart();
  const [step, setStep] = useState(0);
  const [mode, setMode] = useState<'delivery' | 'pickup'>('delivery');
  const [ship, setShip] = useState({ name: '', email: '', phone: '', line: '', city: '', pin: '' });
  const [payment, setPayment] = useState<Payment>('UPI');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const celebrate = useCelebrate();
  /** Order placed → show "thank you" (not the empty-cart message) behind the party popup. */
  const [placed, setPlaced] = useState<Order | null>(null);
  // Coupon (e.g. BREWCLUB10 from the newsletter); the server checks it again and does the maths.
  const [couponText, setCouponText] = useState('');
  const [coupon, setCoupon] = useState<{ code: string; percent: number; label: string } | null>(null);
  const [couponBusy, setCouponBusy] = useState(false);
  const discount = coupon ? Math.round((subtotal * coupon.percent) / 100) : 0;
  const total = subtotal - discount;

  useEffect(() => {
    setCouponText(localStorage.getItem(COUPON_KEY) || '');
  }, []);

  const applyCoupon = async () => {
    const code = couponText.trim();
    if (!code) return;
    setCouponBusy(true);
    try {
      const c = await api<{ code: string; percent: number; label: string }>(
        `/coupons/${encodeURIComponent(code)}?email=${encodeURIComponent(ship.email || user?.email || '')}`,
      );
      setCoupon(c);
      toast(`${c.code} applied — ${c.label}`);
    } catch (e) {
      setCoupon(null);
      toast((e as Error).message, 'error');
    } finally {
      setCouponBusy(false);
    }
  };

  useEffect(() => {
    if (user) setShip(s => ({ ...s, name: s.name || user.name, email: user.email, phone: s.phone || user.phone }));
  }, [user]);

  const set = (k: keyof typeof ship) => (e: React.ChangeEvent<HTMLInputElement>) => setShip({ ...ship, [k]: e.target.value });

  const validateShipping = () => {
    if (!ship.name.trim()) return 'Enter your full name';
    if (!/^\S+@\S+\.\S+$/.test(ship.email)) return 'Enter a valid email address';
    if (!/^[+\d][\d\s-]{6,}$/.test(ship.phone.trim())) return 'Enter a valid phone number';
    if (mode === 'delivery') {
      if (!ship.line.trim() || !ship.city.trim()) return 'Enter your address and city';
      if (!/^\d{5,6}$/.test(ship.pin.trim())) return 'Enter a valid PIN code';
    }
    return '';
  };

  const next = () => {
    const err = step === 0 ? validateShipping() : '';
    setError(err);
    if (!err) setStep(s => s + 1);
  };

  const placeOrder = async () => {
    setBusy(true);
    setError('');
    try {
      const r = await api<{ order: Order; email: string }>('/orders', {
        body: {
          items: lines.map(l => ({ productId: l.productId, qty: l.qty, options: l.options })),
          customer: { name: ship.name, email: ship.email, phone: ship.phone },
          address: { line: ship.line, city: ship.city, pin: ship.pin },
          payment,
          mode,
          coupon: coupon?.code,
        },
      });
      rememberGuestOrder({ orderNo: r.order.orderNo, email: r.email });
      if (coupon) localStorage.removeItem(COUPON_KEY); // welcome code is used up
      setPlaced(r.order);
      clear();
      setBusy(false);
      celebrate({ kind: 'order', orderNo: r.order.orderNo, total: inr(r.order.total) });
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  };

  if (placed) {
    return (
      <section className="section"><div className="container"><div className="panel empty">
        <h3>Order {placed.orderNo} placed 🎉</h3>
        <p className="muted">Thank you! Total {inr(placed.total)}{placed.discount ? ` (you saved ${inr(placed.discount)})` : ''}.</p>
        <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link href={`/orders?no=${encodeURIComponent(placed.orderNo)}`} className="btn">Track My Order</Link>
          <Link href="/menu" className="btn ghost">Order More</Link>
        </div>
      </div></div></section>
    );
  }

  if (ready && lines.length === 0 && !busy) {
    return (
      <section className="section"><div className="container"><div className="panel empty">
        <h3>Your cart is empty</h3>
        <Link href="/menu" className="btn">Browse Menu</Link>
      </div></div></section>
    );
  }

  return (
    <section className="section">
      <div className="container">
        <h1 style={{ fontSize: 'clamp(28px, 4vw, 40px)', marginBottom: 18 }}>Checkout</h1>
        <div className="steps" aria-label="Checkout steps">
          {STEPS.map((s, i) => (
            <span key={s} style={{ display: 'contents' }}>
              {i ? <span className="line" /> : null}
              <span className={i === step ? 'on' : i < step ? 'done' : ''}><i>{i + 1}</i>{s}</span>
            </span>
          ))}
        </div>

        <div className="split">
          <div className="panel">
            {step === 0 ? (
              <>
                <h3>Shipping Address</h3>
                <div className="tabs" style={{ justifyContent: 'flex-start' }}>
                  <button className={mode === 'delivery' ? 'on' : ''} onClick={() => setMode('delivery')}>Delivery</button>
                  <button className={mode === 'pickup' ? 'on' : ''} onClick={() => setMode('pickup')}>Pick up at shop</button>
                </div>
                <div className="form-grid">
                  <label className="field full">Full Name<input value={ship.name} onChange={set('name')} autoComplete="name" /></label>
                  <label className="field">Email<input type="email" value={ship.email} onChange={set('email')} disabled={!!user} autoComplete="email" /></label>
                  <label className="field">Phone<input type="tel" value={ship.phone} onChange={set('phone')} autoComplete="tel" /></label>
                  {mode === 'delivery' ? (
                    <>
                      <label className="field full">Address<input value={ship.line} onChange={set('line')} autoComplete="street-address" /></label>
                      <label className="field">City<input value={ship.city} onChange={set('city')} autoComplete="address-level2" /></label>
                      <label className="field">PIN Code<input inputMode="numeric" maxLength={6} value={ship.pin} onChange={set('pin')} autoComplete="postal-code" /></label>
                    </>
                  ) : (
                    <p className="muted full" style={{ margin: 0 }}>Pick up at Caffely, 123 Coffee Street — ready in about 15 minutes.</p>
                  )}
                </div>
              </>
            ) : step === 1 ? (
              <>
                <h3>Payment Method</h3>
                {PAYMENTS.map(({ key, Icon }) => (
                  <button key={key} className={`pay-option ${payment === key ? 'on' : ''}`} onClick={() => setPayment(key)} aria-pressed={payment === key}>
                    <span className="radio" /> <Icon size={19} /> {key}
                  </button>
                ))}
                <p className="muted" style={{ fontSize: 'var(--fs-xs)' }}>Online payment isn&apos;t connected yet — you pay when the order arrives.</p>
              </>
            ) : (
              <>
                <h3>Review Order</h3>
                <p style={{ margin: '0 0 6px' }}><b>{ship.name}</b> · {ship.phone} · {ship.email}</p>
                <p className="muted" style={{ marginTop: 0 }}>{mode === 'delivery' ? `${ship.line}, ${ship.city} ${ship.pin}` : 'Pick up at shop'}</p>
                <p className="muted">Payment: <b style={{ color: 'var(--text)' }}>{payment}</b></p>
                {lines.map(l => (
                  <div key={l.key} className="sum-row" style={{ color: 'var(--text)' }}><span>{l.qty} × {l.name}</span><span>{inr(l.price * l.qty)}</span></div>
                ))}
              </>
            )}
            {error ? <p className="error-text">{error}</p> : null}
            <div style={{ display: 'flex', gap: 10, marginTop: 18, flexWrap: 'wrap' }}>
              {step > 0 ? <button className="btn ghost" onClick={() => { setError(''); setStep(s => s - 1); }} disabled={busy}><ArrowLeft size={16} /> Back</button> : <Link href="/cart" className="btn ghost"><ArrowLeft size={16} /> Cart</Link>}
              {step < 2 ? (
                <button className="btn" onClick={next}>Continue</button>
              ) : (
                <button className="pay-btn" onClick={placeOrder} disabled={busy}>
                  {busy ? (
                    'Placing order…'
                  ) : (
                    <>
                      <Lock size={17} strokeWidth={2.4} /> Pay {inr(total)}
                    </>
                  )}
                </button>
              )}
            </div>
          </div>
          <div className="panel">
            <h3>Order Summary</h3>
            {lines.map(l => (
              <div key={l.key} style={{ display: 'flex', gap: 12, alignItems: 'center', marginBottom: 12 }}>
                <img src={l.image} alt="" style={{ width: 48, height: 48, borderRadius: 10, objectFit: 'cover' }} />
                <span style={{ flex: 1 }}>{l.name}<br /><small className="muted">Qty {l.qty}</small></span>
                <b>{inr(l.price * l.qty)}</b>
              </div>
            ))}
            <div className="coupon-box">
              {coupon ? (
                <div className="coupon-on">
                  <span><b>{coupon.code}</b> applied · {coupon.label}</span>
                  <button onClick={() => setCoupon(null)} aria-label="Remove coupon">Remove</button>
                </div>
              ) : (
                <form onSubmit={e => { e.preventDefault(); applyCoupon(); }}>
                  <input value={couponText} onChange={e => setCouponText(e.target.value.toUpperCase())} placeholder="Coupon code" aria-label="Coupon code" maxLength={30} />
                  <button disabled={couponBusy || !couponText.trim()}>{couponBusy ? '…' : 'Apply'}</button>
                </form>
              )}
            </div>
            <div className="sum-row"><span>Subtotal</span><span>{inr(subtotal)}</span></div>
            {discount ? <div className="sum-row"><span>Discount ({coupon?.code})</span><span style={{ color: 'var(--brand)', fontWeight: 600 }}>−{inr(discount)}</span></div> : null}
            <div className="sum-row"><span>Delivery</span><span style={{ color: 'var(--brand)', fontWeight: 600 }}>FREE</span></div>
            <div className="sum-row total"><span>Total</span><span>{inr(total)}</span></div>
          </div>
        </div>
      </div>
    </section>
  );
}
