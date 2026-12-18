'use client';

import Link from 'next/link';
import { ArrowLeft, ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { inr } from '@/lib/format';
import { useCart } from '@/lib/store';
import { optionsLabel } from '@/lib/productOptions';

export default function CartPage() {
  const { lines, subtotal, setQty, remove, ready } = useCart();

  return (
    <section className="section">
      <div className="container">
        <div className="section-title">
          <h1 style={{ fontSize: 'clamp(30px, 4vw, 44px)' }}>Your Cart</h1>
          <p>Review your items before checkout.</p>
        </div>
        {!ready ? (
          <div className="panel"><div className="skel" style={{ height: 80, marginBottom: 12 }} /><div className="skel" style={{ height: 80 }} /></div>
        ) : lines.length === 0 ? (
          <div className="panel empty">
            <ShoppingBag size={48} />
            <h3>Your cart is empty</h3>
            <p>Add something delicious from our menu.</p>
            <Link href="/menu" className="btn">Browse Menu</Link>
          </div>
        ) : (
          <div className="split">
            <div className="panel">
              {lines.map(l => (
                <div key={l.key} className="cart-line">
                  <img src={l.image} alt="" />
                  <div>
                    <b>{l.name}</b>
                    {l.options ? <small className="muted" style={{ display: 'block', fontSize: 'var(--fs-xs)' }}>{optionsLabel(l.options)}</small> : null}
                    <div className="price" style={{ fontSize: 'var(--fs-base)' }}>{inr(l.price)}</div>
                  </div>
                  <span className="qty">
                    <button onClick={() => setQty(l.key, l.qty - 1)} aria-label={`Less ${l.name}`}><Minus size={14} /></button>
                    <span>{l.qty}</span>
                    <button onClick={() => setQty(l.key, l.qty + 1)} aria-label={`More ${l.name}`}><Plus size={14} /></button>
                  </span>
                  <span className="line-total" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <b>{inr(l.price * l.qty)}</b>
                    <button className="link-btn" style={{ color: 'var(--bad)' }} onClick={() => remove(l.key)} aria-label={`Remove ${l.name}`}><Trash2 size={17} /></button>
                  </span>
                </div>
              ))}
              <Link href="/menu" className="link-btn" style={{ display: 'inline-flex', gap: 6, alignItems: 'center', marginTop: 14 }}>
                <ArrowLeft size={16} /> Continue Shopping
              </Link>
            </div>
            <div className="panel">
              <h3>Cart Summary</h3>
              <div className="sum-row"><span>Subtotal</span><span>{inr(subtotal)}</span></div>
              <div className="sum-row"><span>Delivery</span><span style={{ color: 'var(--brand)', fontWeight: 600 }}>FREE</span></div>
              <div className="sum-row total"><span>Total</span><span>{inr(subtotal)}</span></div>
              <Link href="/checkout" className="btn block" style={{ marginTop: 16 }}>Proceed to Checkout <ArrowRight size={17} /></Link>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
