'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { Coffee, Home, LogOut, Menu, Package, ShoppingBag, User, X } from 'lucide-react';
import { useAuth, useCart, useToast } from '@/lib/store';
import BrandLogo from './BrandLogo';

export const NAV = [
  { href: '/', label: 'Home' },
  { href: '/about', label: 'About' },
  { href: '/menu', label: 'Menu' },
  { href: '/offers', label: 'Offers' },
  { href: '/gallery', label: 'Gallery' },
  { href: '/reviews', label: 'Reviews' },
  { href: '/contact', label: 'Contact' },
];

const isActive = (path: string, href: string) => (href === '/' ? path === '/' : path.startsWith(href));

export default function Header() {
  const path = usePathname();
  const { count, ready } = useCart();
  const { user, logout } = useAuth();
  const toast = useToast();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [account, setAccount] = useState(false);
  const accountRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    setOpen(false);
    setAccount(false);
  }, [path]);
  // Account dropdown: close on outside click / Esc.
  useEffect(() => {
    if (!account) return;
    const onDoc = (e: MouseEvent) => accountRef.current && !accountRef.current.contains(e.target as Node) && setAccount(false);
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setAccount(false);
    document.addEventListener('mousedown', onDoc);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDoc);
      document.removeEventListener('keydown', onKey);
    };
  }, [account]);

  const signOut = () => {
    logout();
    setOpen(false);
    setAccount(false);
    toast('Logged out successfully');
    router.push('/');
  };
  // While the drawer is open: no page scrolling behind it, Esc closes it.
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);
  const cartCount = ready ? count : 0;
  // Home page: header is transparent over the hero photo until you scroll.
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 40);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  const overHero = path === '/' && !scrolled && !open;

  return (
    <>
      <header className={`header ${overHero ? 'over-hero' : ''}`}>
        <div className="container">
          <Link href="/" className="logo" aria-label="Caffely home">
            <BrandLogo place="header" />
          </Link>
          <nav className="nav" aria-label="Main">
            {NAV.map(n => (
              <Link key={n.href} href={n.href} className={isActive(path, n.href) ? 'active' : ''}>
                {n.label}
              </Link>
            ))}
          </nav>
          <div className="header-actions">
            {user ? (
              <div className="account-menu hide-sm" ref={accountRef}>
                <button className="icon-link" onClick={() => setAccount(a => !a)} aria-label={`Account: ${user.name}`} aria-expanded={account}>
                  <span className="avatar-sm">{user.name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()}</span>
                </button>
                {account ? (
                  <div className="account-pop" role="menu">
                    <div className="who"><b>{user.name}</b><span>{user.email}</span></div>
                    <Link href="/account" role="menuitem"><User size={17} /> My Account</Link>
                    <Link href="/orders" role="menuitem"><Package size={17} /> My Orders</Link>
                    <button onClick={signOut} role="menuitem" className="danger"><LogOut size={17} /> Logout</button>
                  </div>
                ) : null}
              </div>
            ) : (
              <Link href="/login" className="icon-link hide-sm" aria-label="Log in" title="Log in">
                <User size={19} />
              </Link>
            )}
            <Link href="/cart" className="icon-link hide-sm" aria-label={`Cart, ${cartCount} items`}>
              <ShoppingBag size={19} />
              {cartCount ? <span className="badge-count">{cartCount}</span> : null}
            </Link>
            <Link href="/book" className="btn sm book-btn">Book a Table</Link>
            <button className="icon-link menu-toggle" onClick={() => setOpen(true)} aria-label="Open menu">
              <Menu size={20} />
            </button>
          </div>
        </div>
      </header>

      {/* Always rendered so it can slide in and out smoothly; hidden from tab order when closed. */}
      <>
          <div className={`drawer-backdrop ${open ? 'open' : ''}`} onClick={() => setOpen(false)} aria-hidden />
          <aside className={`drawer ${open ? 'open' : ''}`} aria-label="Menu" aria-hidden={!open} inert={!open}>
            <button className="icon-link" style={{ alignSelf: 'flex-end' }} onClick={() => setOpen(false)} aria-label="Close menu">
              <X size={20} />
            </button>
            {NAV.map(n => (
              <Link key={n.href} href={n.href} className={isActive(path, n.href) ? 'active' : ''}>{n.label}</Link>
            ))}
            <Link href="/products" className={isActive(path, '/products') ? 'active' : ''}>All Products</Link>
            <Link href="/orders" className={isActive(path, '/orders') ? 'active' : ''}>My Orders</Link>
            {user ? (
              <button className="drawer-item" onClick={signOut}><LogOut size={18} /> Logout ({user.name.split(' ')[0]})</button>
            ) : (
              <Link href="/login">Login / Sign up</Link>
            )}
            <Link href="/book" className="btn" style={{ marginTop: 14 }}>Book a Table</Link>
          </aside>
      </>

      {/* Mobile bottom tab bar */}
      <nav className="tabbar" aria-label="Quick links">
        <Link href="/" className={path === '/' ? 'active' : ''}><Home size={21} />Home</Link>
        <Link href="/menu" className={isActive(path, '/menu') ? 'active' : ''}><Coffee size={21} />Menu</Link>
        <Link href="/cart" className={isActive(path, '/cart') || isActive(path, '/checkout') ? 'active' : ''}>
          <ShoppingBag size={21} />Cart
          {cartCount ? <span className="badge-count">{cartCount}</span> : null}
        </Link>
        {/* Signed in → My Account, otherwise the login page */}
        <Link href={user ? '/account' : '/login'} className={isActive(path, user ? '/account' : '/login') ? 'active' : ''}>
          <User size={21} />Account
        </Link>
      </nav>
    </>
  );
}
