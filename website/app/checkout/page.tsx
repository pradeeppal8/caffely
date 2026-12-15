'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { ArrowLeft, Banknote, Building2, CreditCard, Smartphone } from 'lucide-react';
import { api, Order } from '@/lib/api';
import { inr } from '@/lib/format';
import { rememberGuestOrder, useAuth, useCart, useToast } from '@/lib/store';

const PAYMENTS = [
  { key: 'UPI', Icon: Smartphone },
  { key: 'Credit/Debit Card', Icon: CreditCard },
  { key: 'Net Banking', Icon: Building2 },
  { key: 'Cash on Delivery', Icon: Banknote },
] as const;
type Payment = (typeof PAYMENTS)[number]['key'];
const STEPS = ['Shipping', 'Payment', 'Review'];

export default function Checkout() {
  const router = useRouter();
  const toast = useToast();
  const { user } = useAuth();
  const { lines, subtotal, clear, ready } = useCart();
  const [step, setStep] = useState(0);
  const [mode, setMode] = useState<'delivery' | 'pickup'>('delivery');
  const [ship, setShip] = useState({ name: '', email: '', phone: '', line: '', city: '', pin: '' });
  const [payment, setPayment] = useState<Payment>('UPI');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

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
          items: lines.map(l => ({ productId: l.productId, qty: l.qty })),
          customer: { name: ship.name, email: ship.email, phone: ship.phone },
          address: { line: ship.line, city: ship.city, pin: ship.pin },
          payment,
          mode,
        },
      });
      rememberGuestOrder({ orderNo: r.order.orderNo, email: r.email });
      clear();
      toast(`Order ${r.order.orderNo} placed successfully!`);
      router.push(`/orders?no=${encodeURIComponent(r.order.orderNo)}`);
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  };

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
                  <div key={l.productId} className="sum-row" style={{ color: 'var(--text)' }}><span>{l.qty} × {l.name}</span><span>{inr(l.price * l.qty)}</span></div>
                ))}
              </>
            )}
            {error ? <p className="error-text">{error}</p> : null}
            <div style={{ display: 'flex', gap: 10, marginTop: 18, flexWrap: 'wrap' }}>
              {step > 0 ? <button className="btn ghost" onClick={() => { setError(''); setStep(s => s - 1); }} disabled={busy}><ArrowLeft size={16} /> Back</button> : <Link href="/cart" className="btn ghost"><ArrowLeft size={16} /> Cart</Link>}
              {step < 2 ? (
                <button className="btn" onClick={next}>Continue</button>
              ) : (
                <button className="btn" onClick={placeOrder} disabled={busy}>{busy ? 'Placing order…' : `Place Order · ${inr(subtotal)}`}</button>
              )}
            </div>
          </div>
          <div className="panel">
            <h3>Order Summary</h3>
            {lines.map(l => (
              <div key={l.productId} style={{ display: 'flex', gap: 12, alignItems: 'center', marginBottom: 12 }}>
                <img src={l.image} alt="" style={{ width: 48, height: 48, borderRadius: 10, objectFit: 'cover' }} />
                <span style={{ flex: 1 }}>{l.name}<br /><small className="muted">Qty {l.qty}</small></span>
                <b>{inr(l.price * l.qty)}</b>
              </div>
            ))}
            <div className="sum-row"><span>Subtotal</span><span>{inr(subtotal)}</span></div>
            <div className="sum-row"><span>Delivery</span><span style={{ color: 'var(--brand)', fontWeight: 600 }}>FREE</span></div>
            <div className="sum-row total"><span>Total</span><span>{inr(subtotal)}</span></div>
          </div>
        </div>
      </div>
    </section>
  );
}
