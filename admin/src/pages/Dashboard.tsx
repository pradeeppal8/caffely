import { asset } from '../asset';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  LabelList,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  BarChart3,
  CalendarDays,
  ChevronDown,
  IndianRupee,
  RefreshCw,
  ShoppingBag,
  ShoppingCart,
  Star,
  Trophy,
  Users,
} from 'lucide-react';
import { api, Dashboard as DashboardData } from '../api';
import { useApi, useOnOrdersChanged } from '../api/useApi';
import { compact, inr, shortDate } from '../format';
import { useChartColors, useTheme } from '../theme';
import { Dropdown, LoadState, StatusBadge } from '../components/ui';

type Tone = 'green' | 'orange' | 'pink' | 'purple';
const TONE_COLOR: Record<Tone, string> = { green: '#00B879', orange: '#F59E4B', pink: '#F0447A', purple: '#8B6CFF' };

function Change({ value, color }: { value: number; color?: string }) {
  const down = value < 0;
  return (
    <span className="up" style={{ color: down ? 'var(--bad)' : color }} title="vs previous 30 days">
      {down ? <ArrowDown size={14} /> : <ArrowUp size={14} />}
      {Math.abs(value)}%
    </span>
  );
}

function StatCard({ tone, icon, label, value, change, spark }: {
  tone: Tone; icon: React.ReactNode; label: string; value: string; change: number; spark: number[];
}) {
  const data = spark.map((v, i) => ({ i, v }));
  const { brand } = useTheme();
  const color = tone === 'green' ? brand : TONE_COLOR[tone];
  return (
    <div className={`card stat ${tone}`}>
      <div className="stat-row">
        <div className="stat-icon">{icon}</div>
        <div>
          <div className="stat-label">{label}</div>
          <div className="stat-value">
            <b>{value}</b>
            <Change value={change} color={color} />
          </div>
        </div>
      </div>
      <div className="stat-spark">
        <ResponsiveContainer>
          <AreaChart data={data} margin={{ top: 4, right: 0, bottom: 0, left: 0 }}>
            <defs>
              <linearGradient id={`sp-${tone}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={color} stopOpacity={0.25} />
                <stop offset="100%" stopColor={color} stopOpacity={0} />
              </linearGradient>
            </defs>
            <Area type="monotone" dataKey="v" stroke={color} strokeWidth={2} fill={`url(#sp-${tone})`} isAnimationActive={false} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

const RANGES = [
  { label: 'Last 7 Days', days: 7 },
  { label: 'Last 30 Days', days: 30 },
  { label: 'Last 90 Days', days: 90 },
];

function SalesOverview({ data, days, setDays }: { data: DashboardData['sales']; days: number; setDays: (d: number) => void }) {
  const series = data.series.map(d => ({
    day: new Date(d.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }),
    sales: d.sales,
  }));
  return (
    <div className="card sales">
      <img className="sales-cup" src={asset('/images/logo.png')} alt="" />
      <div className="card-head">
        <h3><BarChart3 size={22} color="#3ee6a6" /> Sales Overview</h3>
        <select className="pill-select" value={days} onChange={e => setDays(Number(e.target.value))} aria-label="Sales range">
          {RANGES.map(r => <option key={r.days} value={r.days}>{r.label}</option>)}
        </select>
      </div>
      <div className="sales-total">{inr(data.total)}</div>
      <div className="sales-change">
        {data.change < 0 ? <ArrowDown size={18} /> : <ArrowUp size={18} />} {Math.abs(data.change)}% <span>vs previous 30 days</span>
      </div>
      <div className="sales-chart">
        <ResponsiveContainer>
          <AreaChart data={series} margin={{ top: 14, right: 18, bottom: 0, left: 0 }}>
            <defs>
              <linearGradient id="salesFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#00E096" stopOpacity={0.45} />
                <stop offset="100%" stopColor="#00E096" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="rgba(255,255,255,0.08)" vertical={false} />
            <XAxis dataKey="day" tick={{ fill: '#cfe3db', fontSize: 12 }} axisLine={false} tickLine={false} interval={Math.max(0, Math.ceil(series.length / 5) - 1)} />
            <YAxis tick={{ fill: '#cfe3db', fontSize: 12 }} axisLine={false} tickLine={false} width={40} tickFormatter={compact} />
            <Tooltip
              contentStyle={{ background: '#0b2c23', border: '1px solid #1d5141', borderRadius: 10, color: '#fff' }}
              labelStyle={{ color: '#9fd8c2' }}
              formatter={(v: number) => [inr(v), 'Sales']}
            />
            <Area type="monotone" dataKey="sales" stroke="#2AF0A6" strokeWidth={3} fill="url(#salesFill)"
              dot={{ r: 0 }} activeDot={{ r: 6, fill: '#2AF0A6', stroke: '#fff', strokeWidth: 2 }} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

function RecentOrders({ orders }: { orders: DashboardData['recentOrders'] }) {
  const { brand } = useTheme();
  return (
    <div className="card card-pad recent">
      <div className="card-head">
        <h3><ShoppingBag size={22} color={brand} /> Recent Orders</h3>
        <Link className="link" to="/orders">View All <ArrowRight size={16} /></Link>
      </div>
      <ul>
        {orders.map(o => (
          <li key={o.id}>
            <div className="thumb">{o.product ? <img src={asset(o.product.image)} alt="" /> : null}</div>
            <div>
              <div className="id">{o.orderNo}</div>
              <div className="sub">{o.product?.name ?? 'Deleted product'} ({o.qty}x)</div>
            </div>
            <StatusBadge status={o.status} />
            <div className="when">{shortDate(o.placedAt)}</div>
          </li>
        ))}
        {orders.length === 0 ? <li className="muted">No orders yet.</li> : null}
      </ul>
    </div>
  );
}

function TopProducts({ products }: { products: DashboardData['topProducts'] }) {
  const max = Math.max(1, ...products.map(p => p.sold));
  return (
    <div className="card card-pad top-products">
      <div className="card-head">
        <h3><Trophy size={22} color="#F5B301" /> Top Products</h3>
        <Link className="link" to="/products">View All <ArrowRight size={16} /></Link>
      </div>
      <ul>
        {products.map((p, i) => (
          <li key={p.id}>
            <span className={`rank r${i + 1}`}>{i + 1}</span>
            <div className="thumb"><img src={asset(p.image)} alt="" /></div>
            <div>
              <b>{p.name}</b>
              <div className="muted" style={{ fontSize: 13 }}>{p.sold.toLocaleString('en-IN')} sold</div>
              <div className="bar"><i style={{ width: `${(p.sold / max) * 100}%` }} /></div>
            </div>
            <b>{inr(p.price)}</b>
          </li>
        ))}
      </ul>
    </div>
  );
}

function CustomerGrowth({ data }: { data: DashboardData['customerGrowth'] }) {
  const c = useChartColors();
  return (
    <div className="card card-pad">
      <div className="card-head">
        <h3><Users size={22} color={c.primary} /> Customer Growth</h3>
        <span className="link" style={{ color: 'var(--text)' }}>Last 6 Months</span>
      </div>
      <div style={{ height: 200 }}>
        <ResponsiveContainer>
          <BarChart data={data} margin={{ top: 22, right: 4, bottom: 0, left: 4 }}>
            <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: c.text, fontSize: 13 }} />
            <Tooltip cursor={{ fill: c.grid }} contentStyle={{ background: c.tooltipBg, border: `1px solid ${c.tooltipBorder}`, borderRadius: 10 }}
              formatter={(v: number) => [v.toLocaleString('en-IN'), 'New customers']} />
            <Bar dataKey="value" fill={c.primary} radius={[6, 6, 0, 0]} barSize={38}>
              <LabelList dataKey="value" position="top" fill={c.text} fontSize={13} fontWeight={600} formatter={compact} />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const [days, setDays] = useState(30);
  const { data, loading, error, reload } = useApi(() => api.dashboard(days), [days]);
  useOnOrdersChanged(reload); // new order from the app → refresh numbers + recent orders
  const range = RANGES.find(r => r.days === days)!;

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Welcome Back, Admin! 👋</h1>
          <p>Here's what's happening with your Caffely store today.</p>
        </div>
        <div className="actions">
          <button className="pill-select" onClick={reload} aria-label="Refresh" title="Refresh" disabled={loading}>
            <RefreshCw size={16} className={loading ? 'spin' : ''} />
          </button>
          <Dropdown trigger={(_, t) => (
            <button className="pill-select" onClick={t}><CalendarDays size={17} /> {range.label} <ChevronDown size={16} /></button>
          )}>
            {close => RANGES.map(r => (
              <button key={r.days} className={r.days === days ? 'sel' : ''} onClick={() => { setDays(r.days); close(); }}>{r.label}</button>
            ))}
          </Dropdown>
        </div>
      </div>

      {!data ? (
        <div className="card"><LoadState loading={loading} error={error} onRetry={reload} /></div>
      ) : (
        <div className={`stack ${loading ? 'is-loading' : ''}`}>
          <section className="stats">
            <StatCard tone="green" icon={<ShoppingCart size={28} />} label="Total Orders" value={data.stats.orders.value.toLocaleString('en-IN')} change={data.stats.orders.change} spark={data.stats.orders.spark} />
            <StatCard tone="orange" icon={<Users size={26} />} label="Total Customers" value={data.stats.customers.value.toLocaleString('en-IN')} change={data.stats.customers.change} spark={data.stats.customers.spark} />
            <StatCard tone="pink" icon={<IndianRupee size={26} />} label="Total Revenue" value={inr(data.stats.revenue.value)} change={data.stats.revenue.change} spark={data.stats.revenue.spark} />
            <StatCard tone="purple" icon={<Star size={26} fill="#fff" />} label="Total Reviews" value={data.stats.reviews.value.toLocaleString('en-IN')} change={data.stats.reviews.change} spark={data.stats.reviews.spark} />
          </section>

          <section className="grid-2">
            <SalesOverview data={data.sales} days={days} setDays={setDays} />
            <RecentOrders orders={data.recentOrders} />
          </section>

          <section className="grid-3">
            <TopProducts products={data.topProducts} />
            <CustomerGrowth data={data.customerGrowth} />
            <div className="card grow">
              <h2>Grow Your Caffely Business</h2>
              <p>Manage orders, track sales and delight your customers.</p>
              <Link className="btn" to="/analytics">View Analytics →</Link>
              <img src={asset('/images/cups/cup_m8.png')} alt="" />
            </div>
          </section>
        </div>
      )}
    </>
  );
}
