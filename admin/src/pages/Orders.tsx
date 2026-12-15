import { asset } from '../asset';
import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Download, Search } from 'lucide-react';
import { api, Order, ORDER_STATUSES, OrderStatus } from '../api';
import { errorMessage } from '../api/client';
import { useApi, useDebounced, useOnOrdersChanged } from '../api/useApi';
import { inr, shortDate } from '../format';
import { LoadState, PageHead, toast, toneOf } from '../components/ui';
import OrderDetails from '../components/OrderDetails';

const TABS: (OrderStatus | 'All')[] = ['All', ...ORDER_STATUSES];
const PAGE = 12;

export default function Orders() {
  const [params, setParams] = useSearchParams();
  const q = params.get('q') ?? '';
  const term = useDebounced(q.trim());
  const [tab, setTab] = useState<(typeof TABS)[number]>('All');
  const [page, setPage] = useState(1);
  const [exporting, setExporting] = useState(false);

  const { data, loading, error, reload, setData } = useApi(
    () => api.orders({ q: term, status: tab, page, limit: PAGE }),
    [term, tab, page],
  );
  const rows = data?.items ?? [];
  useOnOrdersChanged(reload); // new order from the app / website → refresh the list
  const [openId, setOpenId] = useState<string | null>(null);
  const openOrder = rows.find(o => o.id === openId) ?? null;

  const changeStatus = async (o: Order, status: OrderStatus) => {
    const before = o.status;
    // Optimistic update, rolled back if the API refuses.
    setData(d => (d ? { ...d, items: d.items.map(x => (x.id === o.id ? { ...x, status } : x)) } : d));
    try {
      await api.setOrderStatus(o.id, status);
      toast(`${o.orderNo} updated to ${status} successfully!`);
    } catch (e) {
      setData(d => (d ? { ...d, items: d.items.map(x => (x.id === o.id ? { ...x, status: before } : x)) } : d));
      toast(errorMessage(e), 'error');
    }
  };

  /** Downloads every order matching the current search + filter (not just this page). */
  const exportCsv = async () => {
    setExporting(true);
    try {
      const all: Order[] = [];
      for (let p = 1; ; p++) {
        const res = await api.orders({ q: term, status: tab, page: p, limit: 100 });
        all.push(...res.items);
        if (p >= res.pages) break;
      }
      const cell = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
      const lines = [['Order', 'Customer', 'Product', 'Qty', 'Total', 'Status', 'Type', 'Date']].concat(
        all.map(o => [o.orderNo, o.customer?.name ?? '', o.product?.name ?? '', String(o.qty), String(o.total), o.status, o.mode, o.placedAt]),
      );
      const blob = new Blob([lines.map(l => l.map(cell).join(',')).join('\n')], { type: 'text/csv' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'caffely-orders.csv';
      a.click();
      URL.revokeObjectURL(a.href);
      toast(`${all.length} orders exported successfully!`);
    } catch (e) {
      toast(errorMessage(e), 'error');
    } finally {
      setExporting(false);
    }
  };

  return (
    <>
      <PageHead
        title="Orders"
        sub={data ? `${data.total.toLocaleString('en-IN')} orders` : ' '}
        actions={<button className="btn ghost" onClick={exportCsv} disabled={exporting}><Download size={16} /> {exporting ? 'Exporting…' : 'Export CSV'}</button>}
      />
      <div className="card card-pad">
        <div className="toolbar">
          <div className="search">
            <Search size={18} className="muted" />
            <input
              value={q}
              placeholder="Search by order, customer or product"
              aria-label="Search orders"
              onChange={e => { setParams(e.target.value ? { q: e.target.value } : {}); setPage(1); }}
            />
          </div>
          <div className="tabs" role="tablist">
            {TABS.map(t => (
              <button key={t} role="tab" aria-selected={tab === t} className={tab === t ? 'on' : ''} onClick={() => { setTab(t); setPage(1); }}>{t}</button>
            ))}
          </div>
        </div>
        <div className={`table-wrap ${loading && data ? 'is-loading' : ''}`}>
          <table>
            <thead>
              <tr><th>Order</th><th>Product</th><th>Customer</th><th>Type</th><th>Date</th><th>Total</th><th>Status</th></tr>
            </thead>
            <tbody>
              {rows.map(o => (
                <tr key={o.id} className="clickable" onClick={() => setOpenId(o.id)} title="Open order details">
                  <td>
                    <b>{o.orderNo}</b>
                    {o.source === 'app' || o.source === 'web' ? (
                      <div>
                        <span className={`badge ${o.source === 'web' ? 'ok' : 'info'}`} style={{ fontSize: 11, padding: '2px 8px', marginTop: 4 }}>
                          {o.source === 'web' ? 'Website' : 'App'}
                        </span>
                      </div>
                    ) : null}
                  </td>
                  <td>
                    <div className="cell-product">
                      <div className="thumb">{o.product ? <img src={asset(o.product.image)} alt="" /> : null}</div>
                      <div>
                        {o.product?.name ?? 'Deleted product'}
                        {o.items && o.items.length > 1 ? <span className="muted"> + {o.items.length - 1} more</span> : null}
                        <div className="muted" style={{ fontSize: 12 }}>Qty {o.qty}</div>
                      </div>
                    </div>
                  </td>
                  <td>{o.customer?.name ?? '—'}</td>
                  <td className="muted">{o.mode}</td>
                  <td className="muted">{shortDate(o.placedAt)}</td>
                  <td><b>{inr(o.total)}</b></td>
                  <td onClick={e => e.stopPropagation()}>
                    {/* Badge-styled dropdown: change the order status inline. */}
                    <select
                      className={`badge ${toneOf(o.status)}`}
                      aria-label={`Status of ${o.orderNo}`}
                      value={o.status}
                      onChange={e => changeStatus(o, e.target.value as OrderStatus)}
                      style={{ border: 0, cursor: 'pointer' }}>
                      {ORDER_STATUSES.map(s => <option key={s}>{s}</option>)}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <LoadState loading={loading && !data} error={error} onRetry={reload} empty={!loading && !error && rows.length === 0 && 'No orders match your filters.'} />
        </div>
        {data ? (
          <div className="toolbar" style={{ marginTop: 14, marginBottom: 0, justifyContent: 'space-between' }}>
            <span className="muted">Page {data.page} of {data.pages}</span>
            <div className="tabs">
              <button disabled={page <= 1} onClick={() => setPage(p => p - 1)}>Previous</button>
              <button disabled={page >= data.pages} onClick={() => setPage(p => p + 1)}>Next</button>
            </div>
          </div>
        ) : null}
      </div>
      {openOrder ? <OrderDetails order={openOrder} onClose={() => setOpenId(null)} onStatus={changeStatus} /> : null}
    </>
  );
}
