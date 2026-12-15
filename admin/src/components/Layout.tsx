import { asset } from '../asset';
import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  Bell,
  CalendarCheck,
  ChevronDown,
  LayoutGrid,
  LogOut,
  Menu,
  MessageSquareText,
  Moon,
  Package,
  Search,
  ShoppingBag,
  Sun,
  Tags,
  TicketPercent,
  User,
  Users,
} from 'lucide-react';
import { useAuth } from '../auth';
import { useTheme } from '../theme';
import { NOTIFICATIONS } from '../data/mock';
import { api } from '../api';
import { ORDERS_CHANGED } from '../api/useApi';
import { Dropdown, toast, ToastHost } from './ui';

const NAV: { to: string; label: string; Icon: typeof LayoutGrid; end?: boolean; badge?: 'openOrders' }[] = [
  { to: '/', label: 'Dashboard', Icon: LayoutGrid, end: true },
  { to: '/orders', label: 'Orders', Icon: ShoppingBag, badge: 'openOrders' },
  { to: '/products', label: 'Products', Icon: Package },
  { to: '/categories', label: 'Categories', Icon: Tags },
  { to: '/customers', label: 'Customers', Icon: Users },
  { to: '/offers', label: 'Offers & Discount', Icon: TicketPercent },
  { to: '/bookings', label: 'Bookings', Icon: CalendarCheck },
  { to: '/reviews', label: 'Reviews', Icon: MessageSquareText },
  { to: '/analytics', label: 'Analytics', Icon: BarChart3 },
  // Notifications and Settings open from the bell and the Admin menu in the top bar.
];

const POLL_MS = 10000;

/**
 * Pending + Processing count for the sidebar badge. Polls the API every 10 s; when a newer
 * order shows up (e.g. placed from the mobile app) it shows a toast and tells open pages to reload.
 */
function useOpenOrders() {
  const { pathname } = useLocation();
  const [count, setCount] = useState<number | null>(null);
  const lastSeen = useRef<string | null>(null);

  useEffect(() => {
    let alive = true;
    const check = () =>
      api
        .orderSummary()
        .then(s => {
          if (!alive) return;
          setCount(s.open);
          const id = s.latest?.id ?? null;
          if (lastSeen.current && id && id !== lastSeen.current) {
            toast(`New order ${s.latest!.orderNo}${s.latest!.customer ? ` from ${s.latest!.customer}` : ''}`);
            window.dispatchEvent(new Event(ORDERS_CHANGED));
          }
          lastSeen.current = id;
        })
        .catch(() => {});
    check();
    const t = setInterval(check, POLL_MS);
    return () => {
      alive = false;
      clearInterval(t);
    };
  }, [pathname]);
  return count;
}

function Sidebar({ open, onClose }: { open: boolean; onClose: () => void }) {
  const openOrders = useOpenOrders();
  return (
    <>
      <div className={`backdrop ${open ? 'open' : ''}`} onClick={onClose} />
      <aside className={`sidebar ${open ? 'open' : ''}`} aria-label="Main navigation">
        <div className="brand">
          <img src={asset('/images/logo.png')} alt="" />
          <b>Caffely</b>
          {/* <span>Admin Panel</span> */}
        </div>
        <nav className="nav">
          {NAV.map(({ to, label, Icon, end, badge }) => (
            <NavLink key={to} to={to} end={end} onClick={onClose}>
              <Icon size={21} />
              {label}
              {badge === 'openOrders' && openOrders ? <span className="count">{openOrders}</span> : null}
            </NavLink>
          ))}
          {/* Logout lives in the profile menu (top right). */}
        </nav>
        {/* The whole banner (with its "View Shop" button) opens Products. */}
        <Link to="/products" className="promo-banner" onClick={onClose} aria-label="Good Coffee Good Mood — View Shop">
          <img src={asset('/images/sidebar_promo.png')} alt="" />
        </Link>
      </aside>
    </>
  );
}

function Topbar({ onMenu }: { onMenu: () => void }) {
  const { isDark, toggle } = useTheme();
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [q, setQ] = useState('');
  const unread = NOTIFICATIONS.filter(n => !n.read).length;

  return (
    <header className="topbar">
      <button className="icon-btn menu-btn" onClick={onMenu} aria-label="Open menu">
        <Menu size={20} />
      </button>
      <form
        className="search"
        role="search"
        onSubmit={e => {
          e.preventDefault();
          navigate(`/orders?q=${encodeURIComponent(q.trim())}`);
        }}>
        <Search size={20} className="muted" />
        <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search orders, customers, products…" aria-label="Search" />
      </form>
      <div className="spacer" />
      <Dropdown
        trigger={(_, t) => (
          <button className="icon-btn" onClick={t} aria-label={`Notifications, ${unread} unread`}>
            <Bell size={20} />
            {unread ? <span className="dot">{unread}</span> : null}
          </button>
        )}>
        {close => (
          <div style={{ width: 300 }}>
            {NOTIFICATIONS.slice(0, 4).map(n => (
              <button key={n.id} onClick={() => { close(); navigate('/notifications'); }}>
                <div>
                  <div style={{ fontWeight: n.read ? 500 : 700 }}>{n.title}</div>
                  <small className="muted">{n.time}</small>
                </div>
              </button>
            ))}
            <button className="sel" onClick={() => { close(); navigate('/notifications'); }}>
              View all notifications →
            </button>
          </div>
        )}
      </Dropdown>
      <Dropdown
        trigger={(_, t) => (
          <button className="profile" onClick={t} aria-label="Account menu">
            <span className="avatar">{(user?.name ?? 'A').slice(0, 1)}</span>
            <span className="who">
              <b>{user?.name ?? 'Admin'}</b>
              <small>{user?.role ?? 'Super Admin'}</small>
            </span>
            <ChevronDown size={18} />
          </button>
        )}>
        {close => (
          <>
            <button onClick={() => { close(); navigate('/settings'); }}>
              <User size={16} /> Profile & settings
            </button>
            <button onClick={() => { close(); toggle(); }}>
              {isDark ? <Sun size={16} /> : <Moon size={16} />} {isDark ? 'Light mode' : 'Dark mode'}
            </button>
            <button onClick={() => { signOut(); navigate('/login'); }}>
              <LogOut size={16} /> Logout
            </button>
          </>
        )}
      </Dropdown>
    </header>
  );
}

export default function Layout() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  useEffect(() => {
    // Braces matter: newer browsers return a Promise from scrollTo, which an effect must not return.
    window.scrollTo(0, 0);
  }, [pathname]);
  return (
    <div className="app">
      <Sidebar open={open} onClose={() => setOpen(false)} />
      <div className="main">
        <Topbar onMenu={() => setOpen(true)} />
        <main className="content">
          <Outlet />
        </main>
      </div>
      <ToastHost />
    </div>
  );
}
