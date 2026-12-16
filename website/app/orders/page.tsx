'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useState } from 'react';
import { PackageSearch, RefreshCw } from 'lucide-react';
import { api, Order } from '@/lib/api';
import { inr } from '@/lib/format';
import { guestOrders, useAuth } from '@/lib/store';
import { StatusPill } from '@/components/ui';
import TrackOrder from '@/components/TrackOrder';

/** Logged in → the account's orders. Guest → orders placed from this browser. */
async function loadOrders(loggedIn: boolean): Promise<Order[]> {
  if (loggedIn) return (await api<{ items: Order[] }>('/orders')).items;
  const refs = guestOrders();
  const res = await Promise.allSettled(
    refs.map(r => api<{ order: Order }>(`/orders/${encodeURIComponent(r.orderNo.replace('#', ''))}?email=${encodeURIComponent(r.email)}`)),
  );
  return res.flatMap(r => (r.status === 'fulfilled' ? [r.value.order] : []));
}

function OrdersInner() {
  const { user, ready } = useAuth();
  const params = useSearchParams();
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [error, setError] = useState('');
  const [selected, setSelected] = useState<string | null>(params.get('no'));
  const [tick, setTick] = useState(0);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    if (!ready) return;
    let alive = true;
    setError('');
    loadOrders(!!user)
      .then(list => {
        if (!alive) return;
        setOrders(list);
        setSelected(s => s ?? list[0]?.orderNo ?? null);
      })
      .catch(e => alive && setError(e.message))
      .finally(() => alive && setRefreshing(false));
    return () => {
      alive = false;
    };
  }, [ready, user, tick]);

  const order = orders?.find(o => o.orderNo === selected) ?? null;
  const refresh = () => {
    setRefreshing(true);
    setTick(t => t + 1);
  };

  // Live tracking: check again every 30 s while the selected order is still on its way.
  const active = !!order && !['Delivered', 'Cancelled'].includes(order.status);
  useEffect(() => {
    if (!active) return;
    const id = setInterval(() => setTick(t => t + 1), 30000);
    return () => clearInterval(id);
  }, [active]);

  return (
    <section className="section">
      <div className="container">
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 22, flexWrap: 'wrap' }}>
          <h1 style={{ fontSize: 'clamp(28px, 4vw, 40px)', flex: 1 }}>My Orders</h1>
          <button className="btn ghost sm" onClick={refresh} disabled={refreshing}><RefreshCw size={15} className={refreshing ? 'spin' : ''} /> Refresh</button>
          {!user && ready ? <Link href="/login?next=/orders" className="btn sm">Log in</Link> : null}
        </div>
        {error ? (
          <div className="panel empty"><p className="error-text">{error}</p></div>
        ) : orders === null ? (
          <div className="split">
            <div className="panel">{[0, 1, 2].map(i => <div key={i} className="skel" style={{ height: 58, marginBottom: 10 }} />)}</div>
            <div className="panel"><div className="skel" style={{ height: 22, width: '60%', marginBottom: 14 }} /><div className="skel" style={{ height: 160 }} /></div>
          </div>
        ) : orders.length === 0 ? (
          <div className="panel empty">
            <PackageSearch size={48} />
            <h3>No orders yet</h3>
            <p>{user ? 'Your orders will show up here.' : 'Log in to see orders from your account, or place an order.'}</p>
            <Link href="/menu" className="btn">Order now</Link>
          </div>
        ) : (
          <div className="split track-split">
            <div className="panel">
              {orders.map(o => (
                <button key={o.orderNo} className={`order-row ${o.orderNo === selected ? 'on' : ''}`} onClick={() => setSelected(o.orderNo)}>
                  <b>{o.orderNo}</b>
                  <span>{inr(o.total)}</span>
                  <StatusPill status={o.status} />
                </button>
              ))}
            </div>
            {order ? <TrackOrder order={order} onRefresh={refresh} refreshing={refreshing} /> : null}
          </div>
        )}
      </div>
    </section>
  );
}

export default function OrdersPage() {
  return (
    <Suspense fallback={null}>
      <OrdersInner />
    </Suspense>
  );
}
