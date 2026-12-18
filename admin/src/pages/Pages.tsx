import { asset } from '../asset';
import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Check, Monitor, Moon, Plus, Search, Sun } from 'lucide-react';
// Bookings, Offers and Notifications still use demo data (no API for them yet).
import { NOTIFICATIONS, OFFERS } from '../data/mock';
import { api, Booking, Customer as ApiCustomer } from '../api';
import { errorMessage } from '../api/client';
import { useApi, useDebounced } from '../api/useApi';
import { inr, longDate } from '../format';
import { ThemePref, useChartColors, useTheme } from '../theme';
import { useAuth } from '../auth';
import { LoadState, PageHead, Stars, StatusBadge, Switch, toast, toneOf } from '../components/ui';
import ColorPicker, { THEME_COLORS } from '../components/ColorPicker';
import BrandingSettings from '../components/BrandingSettings';

/* ───────── Categories (API) ───────── */
export function Categories() {
  const { data, loading, error, reload } = useApi(() => api.categories(), []);
  const items = data ?? [];
  return (
    <>
      <PageHead title="Categories" sub={data ? `${items.length} categories` : ' '} actions={<button className="btn" onClick={() => toast('Category editor coming soon', 'info')}><Plus size={16} /> Add Category</button>} />
      <LoadState loading={loading && !data} error={error} onRetry={reload} empty={!loading && items.length === 0 && 'No categories yet.'} />
      <div className="cards-grid">
        {items.map(c => (
          <div key={c.name} className="card card-pad" style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <div className="thumb" style={{ width: 64, height: 64 }}><img src={asset(c.image)} alt="" /></div>
            <div>
              <b style={{ fontSize: 17 }}>{c.name}</b>
              <div className="muted">{c.products} products</div>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

/* ───────── Customers (API) ───────── */
export function Customers() {
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const term = useDebounced(q.trim());
  const { data, loading, error, reload, setData } = useApi(() => api.customers({ q: term, page, limit: 20 }), [term, page]);
  const [busy, setBusy] = useState<string | null>(null);
  const rows = data?.items ?? [];

  const toggleBlock = async (c: ApiCustomer) => {
    const next = c.status === 'Blocked' ? 'Active' : 'Blocked';
    setBusy(c.id);
    try {
      await api.setCustomerStatus(c.id, next);
      setData(d => (d ? { ...d, items: d.items.map(x => (x.id === c.id ? { ...x, status: next } : x)) } : d));
      toast(`${c.name} ${next === 'Blocked' ? 'blocked' : 'unblocked'} successfully!`);
    } catch (e) {
      toast(errorMessage(e), 'error');
    } finally {
      setBusy(null);
    }
  };

  return (
    <>
      <PageHead title="Customers" sub={data ? `${data.total.toLocaleString('en-IN')} customers` : ' '} />
      <div className="card card-pad">
        <div className="toolbar">
          <div className="search"><Search size={18} className="muted" /><input value={q} onChange={e => { setQ(e.target.value); setPage(1); }} placeholder="Search name, email or phone" aria-label="Search customers" /></div>
        </div>
        <div className={`table-wrap ${loading && data ? 'is-loading' : ''}`}>
          <table>
            <thead><tr><th>Customer</th><th>Phone</th><th>Orders</th><th>Spent</th><th>Joined</th><th>Status</th><th /></tr></thead>
            <tbody>
              {rows.map(c => {
                const isBlocked = c.status === 'Blocked';
                return (
                  <tr key={c.id}>
                    <td>
                      <div className="cell-product">
                        <span className="avatar" style={{ width: 40, height: 40, fontSize: 14 }}>{c.name.split(' ').map(w => w[0]).join('')}</span>
                        <div><b>{c.name}</b><div className="muted" style={{ fontSize: 12 }}>{c.email}</div></div>
                      </div>
                    </td>
                    <td className="muted">{c.phone}</td>
                    <td>{c.orders}</td>
                    <td><b>{inr(c.spent)}</b></td>
                    <td className="muted">{longDate(c.joinedAt)}</td>
                    <td><StatusBadge status={c.status} /></td>
                    <td>
                      <button className={`btn ${isBlocked ? 'ghost' : 'danger'}`} style={{ padding: '6px 12px' }}
                        disabled={busy === c.id} onClick={() => toggleBlock(c)}>
                        {isBlocked ? 'Unblock' : 'Block'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <LoadState loading={loading && !data} error={error} onRetry={reload} empty={!loading && !error && rows.length === 0 && 'No customers found.'} />
        </div>
        {data && data.pages > 1 ? (
          <Pager page={page} pages={data.pages} onPage={setPage} />
        ) : null}
      </div>
    </>
  );
}

function Pager({ page, pages, onPage }: { page: number; pages: number; onPage: (p: number) => void }) {
  return (
    <div className="toolbar" style={{ marginTop: 14, marginBottom: 0, justifyContent: 'space-between' }}>
      <span className="muted">Page {page} of {pages}</span>
      <div className="tabs">
        <button disabled={page <= 1} onClick={() => onPage(page - 1)}>Previous</button>
        <button disabled={page >= pages} onClick={() => onPage(page + 1)}>Next</button>
      </div>
    </div>
  );
}

/* ───────── Offers ───────── */
export function Offers() {
  const [offers, setOffers] = useState(OFFERS);
  return (
    <>
      <PageHead title="Offers & Discount" sub="Vouchers shown in the Caffely app" actions={<button className="btn" onClick={() => toast('Offer editor coming soon', 'info')}><Plus size={16} /> New Offer</button>} />
      <div className="cards-grid">
        {offers.map(o => (
          <div key={o.code} className="card card-pad">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span className="badge ok" style={{ fontFamily: 'monospace', fontSize: 14 }}>{o.code}</span>
              <span style={{ marginLeft: 'auto' }}>
                <Switch on={o.active} label={`${o.code} active`} onChange={v => setOffers(l => l.map(x => (x.code === o.code ? { ...x, active: v } : x)))} />
              </span>
            </div>
            <h3 style={{ margin: '14px 0 4px' }}>{o.title}</h3>
            <div className="muted">{o.detail}</div>
            <div className="bar" style={{ marginTop: 16 }}><i style={{ width: `${(o.used / o.limit) * 100}%` }} /></div>
            <div className="muted" style={{ fontSize: 13, marginTop: 6 }}>{o.used} of {o.limit} used</div>
          </div>
        ))}
      </div>
    </>
  );
}

/* ───────── Bookings (API — "Book a Table" on the website) ───────── */
const BOOKING_STATUSES: Booking['status'][] = ['Pending', 'Confirmed', 'Cancelled'];
export function Bookings() {
  const { data, loading, error, reload, setData } = useApi(() => api.bookings(), []);
  const rows = data ?? [];
  const setStatus = async (b: Booking, status: Booking['status']) => {
    setData(list => list?.map(x => (x.id === b.id ? { ...x, status } : x)) ?? list);
    try {
      await api.setBookingStatus(b.id, status);
      toast(`${b.code} ${status.toLowerCase()} successfully!`);
    } catch (e) {
      setData(list => list?.map(x => (x.id === b.id ? { ...x, status: b.status } : x)) ?? list);
      toast(errorMessage(e), 'error');
    }
  };
  return (
    <>
      <PageHead title="Bookings" sub={data ? `${rows.length} table reservations from the website` : ' '} />
      <div className="card card-pad table-wrap">
        <table>
          <thead><tr><th>Booking</th><th>Customer</th><th>People</th><th>Date &amp; time</th><th>Request</th><th>Status</th></tr></thead>
          <tbody>
            {rows.map(b => (
              <tr key={b.id}>
                <td><b>{b.code}</b><div className="muted" style={{ fontSize: 12 }}>{longDate(b.createdAt)}</div></td>
                <td>{b.name}<div className="muted" style={{ fontSize: 12 }}>{b.email}{b.phone ? ` · ${b.phone}` : ''}</div></td>
                <td>{b.people}</td>
                <td>{new Date(`${b.date}T${b.time}`).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</td>
                <td className="muted" style={{ whiteSpace: 'normal', maxWidth: 240 }}>{b.request || '—'}</td>
                <td>
                  <select className={`badge ${toneOf(b.status)}`} value={b.status} onChange={e => setStatus(b, e.target.value as Booking['status'])} aria-label={`Status of ${b.code}`} style={{ border: 0, cursor: 'pointer' }}>
                    {BOOKING_STATUSES.map(s => <option key={s}>{s}</option>)}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <LoadState loading={loading && !data} error={error} onRetry={reload} empty={!loading && !error && rows.length === 0 && 'No bookings yet — they appear here when customers use "Book a Table" on the website.'} />
      </div>
    </>
  );
}

/* ───────── Reviews (API) ───────── */
export function Reviews() {
  const { data, loading, error, reload } = useApi(() => api.reviews(), []);
  return (
    <>
      <PageHead title="Reviews" sub={data ? `${data.total} reviews · average ${data.average.toFixed(1)} ★` : ' '} />
      <LoadState loading={loading && !data} error={error} onRetry={reload} empty={!!data && data.items.length === 0 && 'No reviews yet.'} />
      <div className="cards-grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))' }}>
        {(data?.items ?? []).map(r => (
          <div key={r.id} className="card card-pad">
            <div className="cell-product">
              <div className="thumb" style={{ width: 44, height: 44 }}>{r.product ? <img src={asset(r.product.image)} alt="" /> : null}</div>
              <div><b>{r.customer?.name ?? 'Customer'}</b><div className="muted" style={{ fontSize: 13 }}>{r.product?.name ?? '—'}</div></div>
              <span style={{ marginLeft: 'auto' }}><Stars n={r.rating} /></span>
            </div>
            <p style={{ margin: '14px 0 8px', lineHeight: 1.5 }}>“{r.text}”</p>
            <small className="muted">{longDate(r.postedAt)}</small>
          </div>
        ))}
      </div>
    </>
  );
}

/* ───────── Analytics ───────── */
const PIE_REST = ['#3B6FF5', '#F59E4B', '#F0447A', '#8B6CFF', '#14B8A6'];
export function Analytics() {
  const c = useChartColors();
  const PIE = [c.primary, ...PIE_REST];
  const dash = useApi(() => api.dashboard(90), []);
  const prods = useApi(() => api.products({}), []);
  const products = prods.data?.items ?? [];
  const sales = (dash.data?.sales.series ?? []).map(d => ({
    day: new Date(d.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }),
    sales: d.sales,
  }));
  // Revenue per category ≈ units sold × price.
  const byCategory = useMemo(() => {
    const m = new Map<string, number>();
    products.forEach(p => m.set(p.category, (m.get(p.category) ?? 0) + p.sold * p.price));
    return [...m].map(([name, value]) => ({ name, value }));
  }, [products]);
  const tip = { background: c.tooltipBg, border: `1px solid ${c.tooltipBorder}`, borderRadius: 10, color: c.text };
  const loading = (dash.loading && !dash.data) || (prods.loading && !prods.data);
  const error = dash.error || prods.error;
  return (
    <>
      <PageHead title="Analytics" sub="Last 90 days" />
      <LoadState loading={loading} error={error} onRetry={() => { dash.reload(); prods.reload(); }} />
      {loading || error ? null : <>
        <div className="card card-pad">
          <div className="card-head"><h3>Revenue trend</h3></div>
          <div style={{ height: 280 }}>
            <ResponsiveContainer>
              <AreaChart data={sales} margin={{ left: 0, right: 10 }}>
                <defs><linearGradient id="an" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={c.primary} stopOpacity={0.35} /><stop offset="100%" stopColor={c.primary} stopOpacity={0} /></linearGradient></defs>
                <CartesianGrid stroke={c.grid} vertical={false} />
                <XAxis dataKey="day" tick={{ fill: c.axis, fontSize: 12 }} axisLine={false} tickLine={false} interval={14} />
                <YAxis tick={{ fill: c.axis, fontSize: 12 }} axisLine={false} tickLine={false} width={40} tickFormatter={v => `${v / 1000}k`} />
                <Tooltip contentStyle={tip} formatter={(v: number) => [inr(v), 'Revenue']} />
                <Area dataKey="sales" type="monotone" stroke={c.primary} strokeWidth={2.5} fill="url(#an)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
        <section className="grid-2">
          <div className="card card-pad">
            <div className="card-head"><h3>Top products by units sold</h3></div>
            <div style={{ height: 300 }}>
              <ResponsiveContainer>
                <BarChart data={[...products].sort((a, b) => b.sold - a.sold).slice(0, 7)} layout="vertical" margin={{ left: 30, right: 20 }}>
                  <XAxis type="number" hide />
                  <YAxis type="category" dataKey="name" width={150} tick={{ fill: c.text, fontSize: 13 }} axisLine={false} tickLine={false} />
                  <Tooltip cursor={{ fill: c.grid }} contentStyle={tip} />
                  <Bar dataKey="sold" fill={c.primary} radius={[0, 6, 6, 0]} barSize={18} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
          <div className="card card-pad">
            <div className="card-head"><h3>Sales by category</h3></div>
            <div style={{ height: 300 }}>
              <ResponsiveContainer>
                <PieChart>
                  <Pie data={byCategory} dataKey="value" nameKey="name" innerRadius={70} outerRadius={110} paddingAngle={3} stroke="none">
                    {byCategory.map((_, i) => <Cell key={i} fill={PIE[i % PIE.length]} />)}
                  </Pie>
                  <Tooltip contentStyle={tip} formatter={(v: number) => inr(v)} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, justifyContent: 'center' }}>
              {byCategory.map((b, i) => <span key={b.name} className="muted" style={{ fontSize: 13 }}><span style={{ color: PIE[i % PIE.length] }}>●</span> {b.name}</span>)}
            </div>
          </div>
        </section>
        <div className="card card-pad">
          <div className="card-head"><h3>New customers per month</h3></div>
          <div style={{ height: 240 }}>
            <ResponsiveContainer>
              <BarChart data={dash.data?.customerGrowth ?? []}>
                <CartesianGrid stroke={c.grid} vertical={false} />
                <XAxis dataKey="month" tick={{ fill: c.axis }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: c.axis }} axisLine={false} tickLine={false} width={40} />
                <Tooltip cursor={{ fill: c.grid }} contentStyle={tip} />
                <Bar dataKey="value" fill={c.primary} radius={[6, 6, 0, 0]} barSize={42} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </>}
    </>
  );
}

/* ───────── Notifications ───────── */
export function Notifications() {
  const [items, setItems] = useState(NOTIFICATIONS);
  return (
    <>
      <PageHead title="Notifications" sub={`${items.filter(n => !n.read).length} unread`}
        actions={<button className="btn ghost" onClick={() => setItems(l => l.map(n => ({ ...n, read: true })))}><Check size={16} /> Mark all read</button>} />
      <div className="card">
        {items.map(n => (
          <button key={n.id} onClick={() => setItems(l => l.map(x => (x.id === n.id ? { ...x, read: true } : x)))}
            style={{ display: 'flex', gap: 14, width: '100%', textAlign: 'left', padding: '16px 22px', background: 'none', border: 0, borderBottom: '1px solid var(--border)' }}>
            <span style={{ width: 10, height: 10, borderRadius: 5, marginTop: 6, background: n.read ? 'transparent' : 'var(--brand)', flexShrink: 0 }} />
            <span style={{ flex: 1 }}>
              <b style={{ fontWeight: n.read ? 500 : 700 }}>{n.title}</b>
              <div className="muted" style={{ marginTop: 3 }}>{n.body}</div>
            </span>
            <small className="muted">{n.time}</small>
          </button>
        ))}
      </div>
    </>
  );
}

/* ───────── Settings ───────── */

/** Mobile app colour: saved on the server and applied only in the Caffely mobile app. */
function ThemeColorRow() {
  const { data, loading, error, reload, setData } = useApi(() => api.settings(), []);
  const [saving, setSaving] = useState(false);
  const color = data?.themeColor ?? '#00B265';

  const save = async (hex: string) => {
    setSaving(true);
    try {
      setData(await api.saveSettings({ themeColor: hex }));
      toast('Mobile app colour saved successfully!');
    } catch (e) {
      toast(errorMessage(e), 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="setting-row" style={{ marginTop: 18, borderTop: '1px solid var(--border)' }}>
      <div className="label">
        Mobile App Color Palette <span style={{ color: 'var(--bad)' }}>*</span>
        {/* <small>Main colour of the Caffely mobile app (buttons, highlights). The admin panel keeps its own colours.</small> */}
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
        {loading && !data ? (
          <span className="muted"><span className="spinner" /> Loading…</span>
        ) : error ? (
          <span style={{ color: 'var(--bad)' }}>{error} <button className="btn ghost" onClick={reload}>Retry</button></span>
        ) : (
          <>
            <ColorPicker value={color} onChange={save} disabled={saving} label="Mobile app colour" />
            <code className="muted">{color}</code>
            {saving ? <span className="muted"><span className="spinner" />Saving…</span> : null}
          </>
        )}
      </div>
    </div>
  );
}

/**
 * Website background colours = the ready-made website themes (THEME_COLORS). Each one also sets
 * the website's text, heading, icon and photo-overlay colours (website/lib/webThemes.ts).
 * Any other colour can still be typed; the website then works those colours out itself.
 */
const BACKGROUND_SWATCHES = THEME_COLORS.map(t => t.background);

/** Website background (header, hero, footer…): saved on the server, applied by the website. */
function WebBackgroundRow() {
  const { data, loading, error, reload, setData } = useApi(() => api.settings(), []);
  const [saving, setSaving] = useState(false);
  const color = data?.webBackground ?? '#0C3A2C';

  const save = async (hex: string) => {
    setSaving(true);
    try {
      setData(await api.saveSettings({ webBackground: hex }));
      toast('Website background saved successfully!');
    } catch (e) {
      toast(errorMessage(e), 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="setting-row" style={{ borderTop: '1px solid var(--border)' }}>
      <div className="label">
        Website Background Color <span style={{ color: 'var(--bad)' }}>*</span>
        <small>Header, banner, footer and menu of the website. Each colour comes with matching text, heading, icon and photo colours.</small>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
        {loading && !data ? (
          <span className="muted"><span className="spinner" /> Loading…</span>
        ) : error ? (
          <span style={{ color: 'var(--bad)' }}>{error} <button className="btn ghost" onClick={reload}>Retry</button></span>
        ) : (
          <>
            <ColorPicker value={color} onChange={save} disabled={saving} label="Website background colour" swatches={BACKGROUND_SWATCHES} />
            <code className="muted">{color}</code>
            {saving ? <span className="muted"><span className="spinner" />Saving…</span> : null}
          </>
        )}
      </div>
    </div>
  );
}

/**
 * Mobile app background (screens, cards, sheets): same ready-made themes as the website — each
 * also sets the app's text colours. "Default" = the app's own light / dark colours.
 */
function AppBackgroundRow() {
  const { data, loading, error, reload, setData } = useApi(() => api.settings(), []);
  const [saving, setSaving] = useState(false);
  const color = data?.appBackground ?? '';

  const save = async (hex: string) => {
    setSaving(true);
    try {
      setData(await api.saveSettings({ appBackground: hex }));
      toast(hex ? 'App background saved successfully!' : 'App background set back to default!');
    } catch (e) {
      toast(errorMessage(e), 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="setting-row" style={{ borderTop: '1px solid var(--border)' }}>
      <div className="label">
        Mobile App Background Color <span style={{ color: 'var(--bad)' }}>*</span>
        <small>Background of the Caffely mobile app screens. Each colour comes with matching text colours. Default = the app's own light / dark look.</small>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
        {loading && !data ? (
          <span className="muted"><span className="spinner" /> Loading…</span>
        ) : error ? (
          <span style={{ color: 'var(--bad)' }}>{error} <button className="btn ghost" onClick={reload}>Retry</button></span>
        ) : (
          <>
            <ColorPicker value={color || '#181A20'} onChange={save} disabled={saving} label="Mobile app background colour" swatches={BACKGROUND_SWATCHES} />
            <code className="muted">{color || 'Default'}</code>
            {color ? (
              <button className="btn ghost" onClick={() => save('')} disabled={saving}>Use default</button>
            ) : null}
            {saving ? <span className="muted"><span className="spinner" />Saving…</span> : null}
          </>
        )}
      </div>
    </div>
  );
}

const THEMES: { key: ThemePref; label: string; Icon: typeof Sun; bg: string }[] = [
  { key: 'light', label: 'Light', Icon: Sun, bg: '#F5F6FA' },
  { key: 'dark', label: 'Dark', Icon: Moon, bg: '#0B1411' },
  { key: 'system', label: 'System', Icon: Monitor, bg: 'linear-gradient(90deg,#F5F6FA 50%,#0B1411 50%)' },
];
export function Settings() {
  const { pref, setPref } = useTheme();
  const { user } = useAuth();
  const [store, setStore] = useState({ name: 'Caffely', email: user?.email ?? 'admin@caffely.com', phone: '+91 98765 43210', currency: 'INR (₹)' });
  const [prefs, setPrefs] = useState({ orders: true, reviews: true, stock: true });
  return (
    <>
      <PageHead title="Settings" sub="Store profile, appearance and alerts" />
      <div className="card card-pad">
        <div className="card-head"><h3>Appearance</h3></div>
        <div className="theme-choices">
          {THEMES.map(t => (
            <button key={t.key} className={`theme-choice ${pref === t.key ? 'on' : ''}`} onClick={() => setPref(t.key)} aria-pressed={pref === t.key}>
              <div className="theme-preview"><i /><span style={{ background: t.bg }} /></div>
              <b style={{ display: 'flex', alignItems: 'center', gap: 8 }}><t.Icon size={16} /> {t.label}</b>
            </button>
          ))}
        </div>
        <ThemeColorRow />
        <AppBackgroundRow />
        <WebBackgroundRow />
      </div>
      <BrandingSettings />
      <form className="card card-pad" onSubmit={e => { e.preventDefault(); toast('Data saved successfully!'); }}>
        <div className="card-head"><h3>Store profile</h3></div>
        <div className="form">
          <label className="field">Store name<input value={store.name} onChange={e => setStore({ ...store, name: e.target.value })} /></label>
          <label className="field">Support email<input type="email" value={store.email} onChange={e => setStore({ ...store, email: e.target.value })} /></label>
          <label className="field">Phone<input value={store.phone} onChange={e => setStore({ ...store, phone: e.target.value })} /></label>
          <label className="field">Currency
            <select value={store.currency} onChange={e => setStore({ ...store, currency: e.target.value })}><option>INR (₹)</option><option>USD ($)</option></select>
          </label>
        </div>
        <div className="card-head" style={{ marginTop: 24 }}><h3>Email alerts</h3></div>
        {([['orders', 'New orders'], ['reviews', 'New reviews'], ['stock', 'Low stock']] as const).map(([k, label]) => (
          <div key={k} style={{ display: 'flex', alignItems: 'center', padding: '10px 0', borderTop: '1px solid var(--border)' }}>
            <span style={{ flex: 1 }}>{label}</span>
            <Switch on={prefs[k]} label={label} onChange={v => setPrefs({ ...prefs, [k]: v })} />
          </div>
        ))}
        <button className="btn" type="submit" style={{ marginTop: 18 }}>Save changes</button>
      </form>
    </>
  );
}

/* ───────── Login ───────── */
export function Login() {
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('admin@caffely.com');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  return (
    <div className="login">
      <form className="card" onSubmit={async e => {
        e.preventDefault();
        if (!email.trim() || !password) {
          setError('Enter your email and password.');
          return;
        }
        setBusy(true);
        setError('');
        try {
          await signIn(email.trim(), password);
          navigate('/');
        } catch (err) {
          setError(errorMessage(err));
        } finally {
          setBusy(false);
        }
      }}>
        <div className="brand"><img src={asset('/images/logo.png')} alt="" /><b>Caffely</b></div>
        <div style={{ display: 'grid', gap: 14 }}>
          <label className="field">Email<input type="email" value={email} onChange={e => setEmail(e.target.value)} autoComplete="username" /></label>
          <label className="field">Password<input type="password" value={password} onChange={e => setPassword(e.target.value)} autoComplete="current-password" /></label>
          {error ? <div className="badge bad" style={{ whiteSpace: 'normal' }}>{error}</div> : null}
          <button className="btn" type="submit" style={{ padding: 14 }} disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
        </div>
      </form>
    </div>
  );
}
