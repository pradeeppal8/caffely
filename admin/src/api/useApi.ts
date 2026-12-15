import { useCallback, useEffect, useRef, useState } from 'react';
import { errorMessage } from './client';

/**
 * Loads data from the API and re-loads when `deps` change.
 *   const { data, loading, error, reload, setData } = useApi(() => api.orders({ page }), [page]);
 * Out-of-date responses (from older deps) are ignored.
 */
export function useApi<T>(fn: () => Promise<T>, deps: unknown[]) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const call = useRef(0);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const load = useCallback(fn, deps);

  const reload = useCallback(async () => {
    const id = ++call.current;
    setLoading(true);
    setError(null);
    try {
      const result = await load();
      if (id === call.current) setData(result);
    } catch (e) {
      if (id === call.current) setError(errorMessage(e));
    } finally {
      if (id === call.current) setLoading(false);
    }
  }, [load]);

  useEffect(() => {
    reload();
  }, [reload]);

  return { data, loading, error, reload, setData };
}

/** Fired by the layout when a new order arrives (see useOrderWatcher in Layout). */
export const ORDERS_CHANGED = 'caffely:orders-changed';

/** Calls `fn` whenever a new order comes in. */
export function useOnOrdersChanged(fn: () => void) {
  const ref = useRef(fn);
  ref.current = fn;
  useEffect(() => {
    const on = () => ref.current();
    window.addEventListener(ORDERS_CHANGED, on);
    return () => window.removeEventListener(ORDERS_CHANGED, on);
  }, []);
}

/** Debounced value for search boxes (avoids one request per keystroke). */
export function useDebounced<T>(value: T, ms = 300) {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), ms);
    return () => clearTimeout(t);
  }, [value, ms]);
  return v;
}
