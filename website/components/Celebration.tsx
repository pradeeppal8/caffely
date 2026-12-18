'use client';

import Link from 'next/link';
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { ArrowRight, Check, Copy, X } from 'lucide-react';

/**
 * Party popup (balloons, confetti, poppers) after subscribing to the newsletter or placing an
 * order. Open it from anywhere with useCelebrate()(...).
 */
export type CelebrateOptions =
  | { kind: 'subscribe'; code: string }
  | { kind: 'order'; orderNo: string; total: string };

const Ctx = createContext<(o: CelebrateOptions) => void>(() => {});
export const useCelebrate = () => useContext(Ctx);

/** Saved so checkout can offer the welcome code automatically. */
export const COUPON_KEY = 'caffely-web-coupon';

const COLORS = ['#f6c344', '#4fb8c4', '#e8665a', '#ffffff', '#9ad06a', '#c79bf0', '#f39a3e'];
const rand = (seed: number) => {
  const x = Math.sin(seed * 9301 + 49297) * 233280;
  return x - Math.floor(x);
};

function Party() {
  // Fixed pseudo-random layout (same on every render → no flicker).
  const confetti = useMemo(
    () =>
      Array.from({ length: 70 }, (_, i) => ({
        left: rand(i) * 100,
        delay: rand(i + 100) * 2.5,
        dur: 2.8 + rand(i + 200) * 2.4,
        color: COLORS[i % COLORS.length],
        size: 6 + rand(i + 300) * 7,
        round: i % 3 === 0,
        drift: (rand(i + 400) - 0.5) * 160,
      })),
    [],
  );
  const balloons = useMemo(
    () =>
      Array.from({ length: 10 }, (_, i) => ({
        left: i < 5 ? 2 + i * 6 : 70 + (i - 5) * 6,
        delay: rand(i + 500) * 1.6,
        dur: 6 + rand(i + 600) * 3,
        color: ['#5fc3d0', '#f6c344', '#f4e4c1', '#4fa7b5', '#ffd27a'][i % 5],
        size: 46 + rand(i + 700) * 22,
      })),
    [],
  );
  return (
    <div className="party" aria-hidden>
      {balloons.map((b, i) => (
        <span
          key={`b${i}`}
          className="balloon"
          style={{ left: `${b.left}%`, animationDelay: `${b.delay}s`, animationDuration: `${b.dur}s`, ['--c' as string]: b.color, width: b.size, height: b.size * 1.2 }}
        />
      ))}
      {confetti.map((c, i) => (
        <span
          key={`c${i}`}
          className={`confetti ${c.round ? 'round' : ''}`}
          style={{
            left: `${c.left}%`,
            animationDelay: `${c.delay}s`,
            animationDuration: `${c.dur}s`,
            background: c.color,
            width: c.size,
            height: c.round ? c.size : c.size * 0.45,
            ['--drift' as string]: `${c.drift}px`,
          }}
        />
      ))}
      <span className="popper left">🎉</span>
      <span className="popper right">🎊</span>
      {[12, 28, 72, 88].map((l, i) => (
        <span key={`s${i}`} className="sparkle" style={{ left: `${l}%`, top: `${14 + (i % 2) * 50}%`, animationDelay: `${i * 0.4}s` }}>
          ✦
        </span>
      ))}
    </div>
  );
}

function Popup({ o, onClose }: { o: CelebrateOptions; onClose: () => void }) {
  const [copied, setCopied] = useState(false);
  const code = o.kind === 'subscribe' ? o.code : o.orderNo;
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
    } catch {
      /* older browsers: the code is still shown */
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="celebrate" role="dialog" aria-modal="true" aria-labelledby="celebrate-title" onClick={onClose}>
      <Party />
      <div className="celebrate-card" onClick={e => e.stopPropagation()}>
        <button className="celebrate-x" onClick={onClose} aria-label="Close"><X size={18} /></button>
        <div className="celebrate-cup" aria-hidden>☕</div>
        <h2 id="celebrate-title">
          <span className="celebrate-big">Thank You</span>
          <span className="celebrate-small">{o.kind === 'subscribe' ? 'for Subscribing!' : 'for Your Order!'}</span>
        </h2>
        <span className="celebrate-pill">
          {o.kind === 'subscribe' ? "You're Officially on the List! 🎉" : 'Order Placed Successfully! 🎉'}
        </span>
        <p>
          {o.kind === 'subscribe'
            ? 'Your 10% welcome discount is ready — use the code below at checkout. Get ready for brewing tips, fresh blends and sweet member-only perks!'
            : `We've got your order (${o.total}) and our baristas are on it. You can follow every step on the tracking page.`}
        </p>
        <div className="celebrate-code">
          <small>{o.kind === 'subscribe' ? 'Your welcome code' : 'Your order number'}</small>
          <div>
            <b>{code}</b>
            <button onClick={copy}>{copied ? <><Check size={13} /> Copied</> : <><Copy size={13} /> Copy Code</>}</button>
          </div>
          <small>{o.kind === 'subscribe' ? '10% off your first order' : 'Keep it to track your order'}</small>
        </div>
        <Link
          href={o.kind === 'subscribe' ? '/menu' : `/orders?no=${encodeURIComponent(o.orderNo)}`}
          className="celebrate-btn"
          onClick={onClose}>
          {o.kind === 'subscribe' ? 'Explore Our Menu' : 'Track My Order'} <ArrowRight size={16} />
        </Link>
        <button className="celebrate-close" onClick={onClose}>Close &amp; Continue Browsing</button>
      </div>
    </div>
  );
}

export function CelebrationProvider({ children }: { children: React.ReactNode }) {
  const [o, setO] = useState<CelebrateOptions | null>(null);
  const celebrate = useCallback((opts: CelebrateOptions) => {
    if (opts.kind === 'subscribe') localStorage.setItem(COUPON_KEY, opts.code);
    setO(opts);
  }, []);
  return (
    <Ctx.Provider value={celebrate}>
      {children}
      {o ? <Popup o={o} onClose={() => setO(null)} /> : null}
    </Ctx.Provider>
  );
}
