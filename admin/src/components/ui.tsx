import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { OrderStatus } from '../data/mock';

export const toneOf = (status: OrderStatus | string) =>
  status === 'Delivered' || status === 'Confirmed' || status === 'Active'
    ? 'ok'
    : status === 'Processing' || status === 'Out for Delivery'
      ? 'info'
      : status === 'Pending'
        ? 'warn'
        : 'bad';

export function StatusBadge({ status }: { status: OrderStatus | string }) {
  return <span className={`badge ${toneOf(status)}`}>{status}</span>;
}

/** Loading / error placeholder for API-backed sections. */
export function LoadState({ loading, error, onRetry, empty }: {
  loading: boolean;
  error: string | null;
  onRetry?: () => void;
  empty?: string | false;
}) {
  if (error) {
    return (
      <div className="empty">
        <div style={{ color: 'var(--bad)', fontWeight: 600, marginBottom: 12 }}>{error}</div>
        {onRetry ? <button className="btn ghost" onClick={onRetry}>Try again</button> : null}
      </div>
    );
  }
  if (loading) return <div className="empty"><span className="spinner" /> Loading…</div>;
  if (empty) return <div className="empty">{empty}</div>;
  return null;
}

export function PageHead({ title, sub, actions }: { title: string; sub?: string; actions?: React.ReactNode }) {
  return (
    <div className="page-head">
      <div>
        <h1>{title}</h1>
        {sub ? <p>{sub}</p> : null}
      </div>
      {actions ? <div className="actions">{actions}</div> : null}
    </div>
  );
}

export function Switch({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      className={`switch ${on ? 'on' : ''}`}
      onClick={() => onChange(!on)}
    />
  );
}

export function Stars({ n }: { n: number }) {
  return (
    <span className="stars" aria-label={`${n} out of 5 stars`}>
      {'★'.repeat(n)}
      <span style={{ opacity: 0.25 }}>{'★'.repeat(5 - n)}</span>
    </span>
  );
}

/** Click-outside dropdown. */
export function Dropdown({
  trigger,
  children,
  align = 'right',
}: {
  trigger: (open: boolean, toggle: () => void) => React.ReactNode;
  children: (close: () => void) => React.ReactNode;
  align?: 'left' | 'right';
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', onDoc);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDoc);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);
  return (
    <div className="dropdown" ref={ref}>
      {trigger(open, () => setOpen(o => !o))}
      {open ? (
        <div className="dropdown-panel" style={align === 'left' ? { left: 0, right: 'auto' } : undefined}>
          {children(() => setOpen(false))}
        </div>
      ) : null}
    </div>
  );
}

/**
 * Global toasts, stacked one under another at the bottom-right.
 *   toast('Data saved successfully!')            // green (default)
 *   toast('Enter a name and a price', 'error')    // red
 *   toast('Coming soon', 'info')                  // dark
 */
export type ToastType = 'success' | 'error' | 'info';
type ToastItem = { id: number; msg: string; type: ToastType; leaving?: boolean };

const TOAST_MS = 3000;
const MAX_TOASTS = 4;
let pushToast: ((msg: string, type: ToastType) => void) | null = null;
export const toast = (msg: string, type: ToastType = 'success') => pushToast?.(msg, type);

const TOAST_FONT_MAX = 16;
const TOAST_FONT_MIN = 11;

/** One-line toast: lowers the font size (16px → 11px) until the message fits the box. */
function FitToast({ text, className, onClick }: { text: string; className: string; onClick: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    let size = TOAST_FONT_MAX;
    el.style.fontSize = `${size}px`;
    while (el.scrollWidth > el.clientWidth && size > TOAST_FONT_MIN) {
      size -= 0.5;
      el.style.fontSize = `${size}px`;
    }
  }, [text]);
  return (
    <div ref={ref} className={className} onClick={onClick} title={text}>
      {text}
    </div>
  );
}

export function ToastHost() {
  const [items, setItems] = useState<ToastItem[]>([]);
  useEffect(() => {
    let nextId = 1;
    const timers = new Set<ReturnType<typeof setTimeout>>();
    const later = (fn: () => void, ms: number) => {
      const t = setTimeout(() => {
        timers.delete(t);
        fn();
      }, ms);
      timers.add(t);
    };
    pushToast = (msg, type) => {
      const id = nextId++;
      setItems(list => [...list, { id, msg, type }].slice(-MAX_TOASTS));
      later(() => setItems(list => list.map(x => (x.id === id ? { ...x, leaving: true } : x))), TOAST_MS);
      later(() => setItems(list => list.filter(x => x.id !== id)), TOAST_MS + 250);
    };
    return () => {
      pushToast = null;
      timers.forEach(clearTimeout);
    };
  }, []);
  return (
    <div className="toasts" role="status" aria-live="polite">
      {items.map(t => (
        <FitToast
          key={t.id}
          className={`toast ${t.type} ${t.leaving ? 'leaving' : ''}`}
          onClick={() => setItems(list => list.filter(x => x.id !== t.id))}
          text={t.msg}
        />
      ))}
    </div>
  );
}
