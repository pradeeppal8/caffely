import { useEffect } from 'react';
import { Mail, MapPin, Phone, X } from 'lucide-react';
import { Order, ORDER_STATUSES, OrderStatus } from '../api';
import { inr } from '../format';
import { toneOf } from './ui';

const SOURCE: Record<string, string> = { app: 'Mobile app', web: 'Website', demo: 'Demo data' };

/** Side panel with everything about one order (items, customer, address, payment, status). */
export default function OrderDetails({ order, onClose, onStatus }: {
  order: Order;
  onClose: () => void;
  onStatus: (o: Order, s: OrderStatus) => void;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const items = order.items?.length
    ? order.items
    : [{ name: order.product?.name ?? 'Product', qty: order.qty, price: Math.round(order.total / order.qty), options: '' }];
  const itemsTotal = items.reduce((s, i) => s + i.price * i.qty, 0);
  const placed = new Date(order.placedAt);

  return (
    <>
      <div className="sheet-backdrop" onClick={onClose} />
      <aside className="sheet" role="dialog" aria-label={`Order ${order.orderNo}`}>
        <div className="sheet-head">
          <div>
            <h2>{order.orderNo}</h2>
            <span className="muted">{placed.toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}</span>
          </div>
          <button className="icon-btn" onClick={onClose} aria-label="Close"><X size={18} /></button>
        </div>

        <div className="sheet-body">
          <div className="sheet-row">
            <span className={`badge ${order.source === 'web' ? 'ok' : order.source === 'app' ? 'info' : 'warn'}`}>{SOURCE[order.source ?? 'demo']}</span>
            <span className="badge warn" style={{ background: 'var(--card-2)', color: 'var(--text)' }}>{order.mode}</span>
            <select
              className={`badge ${toneOf(order.status)}`}
              value={order.status}
              onChange={e => onStatus(order, e.target.value as OrderStatus)}
              aria-label="Order status"
              style={{ border: 0, cursor: 'pointer', marginLeft: 'auto' }}>
              {ORDER_STATUSES.map(s => <option key={s}>{s}</option>)}
            </select>
          </div>

          <h4>Items</h4>
          {items.map((i, k) => (
            <div key={k} className="sheet-item">
              <div>
                <b>{i.qty} × {i.name}</b>
                {i.options ? <div className="muted" style={{ fontSize: 13 }}>{i.options}</div> : null}
              </div>
              <span>{inr(i.price * i.qty)}</span>
            </div>
          ))}
          <div className="sheet-item muted"><span>Items</span><span>{inr(itemsTotal)}</span></div>
          <div className="sheet-item total"><span>Total paid</span><span>{inr(order.total)}</span></div>

          <h4>Customer</h4>
          <p><b>{order.customer?.name ?? '—'}</b></p>
          {order.customer?.email ? <p className="sheet-line"><Mail size={15} /> <a href={`mailto:${order.customer.email}`}>{order.customer.email}</a></p> : null}
          {order.customer?.phone ? <p className="sheet-line"><Phone size={15} /> <a href={`tel:${order.customer.phone}`}>{order.customer.phone}</a></p> : null}

          <h4>{order.mode === 'Delivery' ? 'Delivery address' : 'Pick up'}</h4>
          <p className="sheet-line"><MapPin size={15} /> {order.mode === 'Delivery' ? order.deliveryAddress || '—' : 'Customer collects at the shop'}</p>

          <h4>Payment</h4>
          <p>{order.payment || '—'}</p>
        </div>
      </aside>
    </>
  );
}
