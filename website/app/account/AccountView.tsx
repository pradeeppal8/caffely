'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { ClipboardList, CreditCard, Gift, LogOut, MapPin, Pencil, Plus, Smartphone, Trash2, User, X } from 'lucide-react';
import { Account, api, MenuItem, Order } from '@/lib/api';
import { inr, productPhoto } from '@/lib/format';
import { useAuth, useCart, useToast } from '@/lib/store';
import { StatusPill } from '@/components/ui';

/* My Account (design: profile card + menu · account settings · saved addresses · payment
   methods · recent orders). Needs a logged-in customer. */

const shortDate = (d: string) => new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
const memberSince = (d: string) => new Date(d).toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
const initials = (name: string) => name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();

type Modal = null | 'address' | 'payment';

export default function AccountView() {
  const router = useRouter();
  const toast = useToast();
  const { user, ready, logout, updateUser } = useAuth();
  const { add } = useCart();
  const [acc, setAcc] = useState<Account | null>(null);
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ name: '', phone: '', dob: '' });
  const [busy, setBusy] = useState(false);
  const [modal, setModal] = useState<Modal>(null);

  useEffect(() => {
    if (!ready) return;
    if (!user) {
      router.replace('/login?next=/account');
      return;
    }
    api<Account>('/account')
      .then(a => {
        setAcc(a);
        setForm({ name: a.user.name, phone: a.user.phone, dob: a.profile.dob });
      })
      .catch(e => setError(e.message));
    api<{ items: Order[] }>('/orders')
      .then(r => setOrders(r.items))
      .catch(() => setOrders([]));
  }, [ready, user, router]);

  /** Runs an account change and shows the fresh data. */
  const change = async (fn: () => Promise<Account>, done: string) => {
    setBusy(true);
    try {
      const a = await fn();
      setAcc(a);
      updateUser(a.user);
      toast(done);
      return true;
    } catch (e) {
      toast((e as Error).message, 'error');
      return false;
    } finally {
      setBusy(false);
    }
  };

  const saveProfile = async () => {
    if (await change(() => api<Account>('/account', { method: 'PUT', body: form }), 'Profile updated successfully!')) setEditing(false);
  };

  const reorder = async (o: Order) => {
    try {
      const menu = (await api<{ items: MenuItem[] }>('/menu')).items;
      let n = 0;
      for (const it of o.items) {
        const p = menu.find(m => m.id === it.productId) ?? menu.find(m => m.name === it.name);
        if (p) {
          add(p, productPhoto(p.name, p.image), it.qty);
          n += it.qty;
        }
      }
      toast(n ? `${n} item${n > 1 ? 's' : ''} added to cart` : 'These items are not available any more', n ? 'ok' : 'error');
    } catch (e) {
      toast((e as Error).message, 'error');
    }
  };

  const signOut = () => {
    logout();
    toast('Logged out');
    router.push('/');
  };

  if (!ready || !user || (!acc && !error)) {
    return (
      <section className="section acc">
        <div className="container">
          <div className="skel" style={{ height: 36, width: 260, marginBottom: 24 }} />
          <div className="acc-grid">
            <div className="skel" style={{ height: 420, borderRadius: 14 }} />
            <div className="skel" style={{ height: 420, borderRadius: 14 }} />
          </div>
        </div>
      </section>
    );
  }
  if (!acc) {
    return (
      <section className="section">
        <div className="container empty"><p className="error-text">{error}</p></div>
      </section>
    );
  }

  const { profile, rewards } = acc;
  const u = acc.user;

  return (
    <section className="section acc">
      <div className="container">
        <nav className="pd-crumbs" aria-label="Breadcrumb">
          <Link href="/">Home</Link> <span>/</span> <b>My Account</b>
        </nav>
        <h1 className="acc-title">My Account</h1>
        <p className="acc-sub">
          Welcome back, {u.name} • Member since {memberSince(profile.joinedAt)}
        </p>

        <div className="acc-grid">
          {/* Left: profile card + menu */}
          <aside className="acc-side">
            <div className="acc-card acc-profile">
              <span className="acc-avatar">{initials(u.name)}</span>
              <h2>{u.name}</h2>
              <p>{u.email}</p>
              {u.phone ? <p>{u.phone}</p> : null}
              <span className="acc-tier">
                Caffely {rewards.tier} Member • {rewards.points} Points
              </span>
            </div>
            <nav className="acc-card acc-menu" aria-label="Account">
              <a href="#settings" className="on"><User size={18} /> Profile &amp; Account Settings</a>
              <Link href="/orders"><ClipboardList size={18} /> Order History</Link>
              <a href="#addresses"><MapPin size={18} /> Saved Addresses</a>
              <a href="#payments"><CreditCard size={18} /> Payment Methods</a>
              <Link href="/offers"><Gift size={18} /> My Rewards &amp; Coupons</Link>
              <hr />
              <button className="acc-out" onClick={signOut}><LogOut size={18} /> Sign Out</button>
            </nav>
          </aside>

          {/* Right */}
          <div className="acc-main">
            <section id="settings">
              <div className="acc-head">
                <h3>Account Settings</h3>
                {editing ? (
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button className="acc-small" onClick={() => { setEditing(false); setForm({ name: u.name, phone: u.phone, dob: profile.dob }); }} disabled={busy}>Cancel</button>
                    <button className="acc-small dark" onClick={saveProfile} disabled={busy}>{busy ? 'Saving…' : 'Save'}</button>
                  </div>
                ) : (
                  <button className="acc-small" onClick={() => setEditing(true)}><Pencil size={14} /> Edit Profile</button>
                )}
              </div>
              <div className="acc-fields">
                <label>Full Name<input value={form.name} disabled={!editing} onChange={e => setForm({ ...form, name: e.target.value })} maxLength={80} /></label>
                <label>Email Address<input value={u.email} disabled title="Email can't be changed" /></label>
                <label>Phone Number<input value={form.phone} disabled={!editing} onChange={e => setForm({ ...form, phone: e.target.value })} inputMode="tel" maxLength={30} placeholder="+91 98765 43210" /></label>
                <label>Date of Birth<input value={form.dob} disabled={!editing} onChange={e => setForm({ ...form, dob: e.target.value })} placeholder="DD/MM/YYYY" maxLength={10} /></label>
              </div>
            </section>

            <section id="addresses">
              <h3>Saved Addresses</h3>
              <div className="acc-tiles">
                {profile.addresses.map(a => (
                  <div key={a.id} className="acc-tile">
                    <b>{a.label}{a.isDefault ? ' (Default)' : ''}</b>
                    <p>{a.line}</p>
                    <div className="acc-tile-actions">
                      {!a.isDefault ? (
                        <button onClick={() => change(() => api<Account>(`/account/addresses/${a.id}/default`, { method: 'PATCH' }), `${a.label} is now your default address`)}>Make default</button>
                      ) : null}
                      <button aria-label={`Delete ${a.label}`} onClick={() => change(() => api<Account>(`/account/addresses/${a.id}`, { method: 'DELETE' }), 'Address removed')}>
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))}
                <button className="acc-tile acc-add" onClick={() => setModal('address')}><Plus size={17} /> Add New Address</button>
              </div>
            </section>

            <section id="payments">
              <h3>Payment Methods</h3>
              <div className="acc-tiles">
                {profile.payments.map(p => (
                  <div key={p.id} className="acc-tile acc-pay">
                    <span className={`acc-pay-logo ${p.type}`}>{p.type === 'card' ? (p.brand.toUpperCase().slice(0, 4) || 'CARD') : 'UPI'}</span>
                    <span className="acc-pay-text">
                      {p.type === 'card' ? `${p.brand} ending in •••• ${p.last4}` : `UPI - ${p.upi}`}
                      {p.isDefault ? ' (Default)' : ''}
                    </span>
                    <div className="acc-tile-actions">
                      {!p.isDefault ? (
                        <button onClick={() => change(() => api<Account>(`/account/payments/${p.id}/default`, { method: 'PATCH' }), 'Default payment method updated')}>Default</button>
                      ) : null}
                      <button aria-label="Delete payment method" onClick={() => change(() => api<Account>(`/account/payments/${p.id}`, { method: 'DELETE' }), 'Payment method removed')}>
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))}
                <button className="acc-tile acc-add" onClick={() => setModal('payment')}><Plus size={17} /> Add Payment Method</button>
              </div>
            </section>

            <section>
              <div className="acc-head">
                <h3>Recent Orders</h3>
                <Link href="/orders" className="acc-viewall">View All</Link>
              </div>
              <div className="acc-orders">
                {orders === null ? (
                  [0, 1, 2].map(k => <div key={k} className="skel" style={{ height: 52, margin: 6 }} />)
                ) : orders.length === 0 ? (
                  <p className="muted" style={{ padding: 16, margin: 0 }}>No orders yet. <Link href="/menu" style={{ color: 'var(--brand)' }}>Order your first coffee</Link></p>
                ) : (
                  orders.slice(0, 3).map((o, i) => (
                    <div key={o.orderNo} className="acc-order">
                      <span className="acc-order-no">{o.orderNo} • {shortDate(o.placedAt)}</span>
                      <span className="acc-order-items">{o.items.map(it => `${it.qty}x ${it.name}`).join(', ')}</span>
                      <b>{inr(o.total)}</b>
                      <StatusPill status={o.status} />
                      <span className={`acc-order-actions ${i === 0 ? 'show' : ''}`}>
                        <button onClick={() => reorder(o)}>Reorder</button>
                        <Link href={`/orders?no=${encodeURIComponent(o.orderNo)}`}>View Details</Link>
                      </span>
                    </div>
                  ))
                )}
              </div>
            </section>
          </div>
        </div>
      </div>

      {modal === 'address' ? (
        <AddressModal busy={busy} onClose={() => setModal(null)} onSave={async body => {
          if (await change(() => api<Account>('/account/addresses', { body }), 'Address saved successfully!')) setModal(null);
        }} />
      ) : null}
      {modal === 'payment' ? (
        <PaymentModal busy={busy} onClose={() => setModal(null)} onSave={async body => {
          if (await change(() => api<Account>('/account/payments', { body }), 'Payment method saved successfully!')) setModal(null);
        }} />
      ) : null}
    </section>
  );
}

function ModalShell({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);
  return (
    <div className="acc-modal-bg" onClick={onClose}>
      <div className="acc-modal" role="dialog" aria-modal="true" aria-label={title} onClick={e => e.stopPropagation()}>
        <div className="acc-head">
          <h3>{title}</h3>
          <button className="acc-x" onClick={onClose} aria-label="Close"><X size={18} /></button>
        </div>
        {children}
      </div>
    </div>
  );
}

function AddressModal({ busy, onClose, onSave }: { busy: boolean; onClose: () => void; onSave: (b: { label: string; line: string; isDefault: boolean }) => void }) {
  const [f, setF] = useState({ label: 'Home', line: '', isDefault: false });
  return (
    <ModalShell title="Add New Address" onClose={onClose}>
      <form className="acc-modal-form" onSubmit={e => { e.preventDefault(); onSave(f); }}>
        <label>Label
          <select value={f.label} onChange={e => setF({ ...f, label: e.target.value })}>
            <option>Home</option><option>Work</option><option>Other</option>
          </select>
        </label>
        <label>Full address<textarea value={f.line} onChange={e => setF({ ...f, line: e.target.value })} rows={3} maxLength={200} placeholder="Flat / house, street, area, city, PIN" required /></label>
        <label className="acc-check"><input type="checkbox" checked={f.isDefault} onChange={e => setF({ ...f, isDefault: e.target.checked })} /> Make this my default address</label>
        <button className="acc-small dark big" disabled={busy}>{busy ? 'Saving…' : 'Save Address'}</button>
      </form>
    </ModalShell>
  );
}

function PaymentModal({ busy, onClose, onSave }: { busy: boolean; onClose: () => void; onSave: (b: { type: 'card' | 'upi'; brand?: string; last4?: string; upi?: string }) => void }) {
  const [type, setType] = useState<'card' | 'upi'>('card');
  const [brand, setBrand] = useState('Visa');
  const [last4, setLast4] = useState('');
  const [upi, setUpi] = useState('');
  return (
    <ModalShell title="Add Payment Method" onClose={onClose}>
      <form className="acc-modal-form" onSubmit={e => { e.preventDefault(); onSave(type === 'card' ? { type, brand, last4 } : { type, upi }); }}>
        <div className="acc-switch">
          <button type="button" className={type === 'card' ? 'on' : ''} onClick={() => setType('card')}><CreditCard size={16} /> Card</button>
          <button type="button" className={type === 'upi' ? 'on' : ''} onClick={() => setType('upi')}><Smartphone size={16} /> UPI</button>
        </div>
        {type === 'card' ? (
          <>
            <label>Card type
              <select value={brand} onChange={e => setBrand(e.target.value)}>
                <option>Visa</option><option>Mastercard</option><option>RuPay</option><option>Amex</option>
              </select>
            </label>
            <label>Last 4 digits<input value={last4} onChange={e => setLast4(e.target.value.replace(/\D/g, '').slice(0, 4))} inputMode="numeric" placeholder="4321" required /></label>
            <p className="muted" style={{ fontSize: 'var(--fs-xs)', margin: 0 }}>For your safety we only save the card type and last 4 digits — never the full card number.</p>
          </>
        ) : (
          <label>UPI ID<input value={upi} onChange={e => setUpi(e.target.value.trim())} placeholder="name@okaxis" required /></label>
        )}
        <button className="acc-small dark big" disabled={busy}>{busy ? 'Saving…' : 'Save Payment Method'}</button>
      </form>
    </ModalShell>
  );
}

