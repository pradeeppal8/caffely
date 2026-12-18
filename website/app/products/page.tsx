'use client';

import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { api, MenuItem } from '@/lib/api';
import { useFetch } from '@/lib/store';
import { ProductGrid } from '@/components/ui';

const SORTS = {
  popular: { label: 'Popular', fn: (a: MenuItem, b: MenuItem) => b.sold - a.sold },
  rating: { label: 'Top rated', fn: (a: MenuItem, b: MenuItem) => b.rating - a.rating },
  low: { label: 'Price: low to high', fn: (a: MenuItem, b: MenuItem) => a.price - b.price },
  high: { label: 'Price: high to low', fn: (a: MenuItem, b: MenuItem) => b.price - a.price },
};
type SortKey = keyof typeof SORTS;
const PAGE = 8;
/** How many page numbers the pager shows at once. */
const WINDOW = 5;

export default function ProductsPage() {
  const { data, loading, error, reload } = useFetch(() => api<{ items: MenuItem[] }>('/menu'), []);
  const [sort, setSort] = useState<SortKey>('popular');
  const [page, setPage] = useState(1);
  const sorted = useMemo(() => [...(data?.items ?? [])].sort(SORTS[sort].fn), [data, sort]);
  const pages = Math.max(1, Math.ceil(sorted.length / PAGE));
  const shown = sorted.slice((page - 1) * PAGE, page * PAGE);
  // First of the 5 visible page numbers: keeps the current page in the middle where possible.
  const first = Math.max(1, Math.min(page - Math.floor(WINDOW / 2), pages - WINDOW + 1));
  const go = (n: number) => {
    setPage(Math.min(pages, Math.max(1, n)));
    window.scrollTo({ top: 0 });
  };

  return (
    <section className="section">
      <div className="container">
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 16, flexWrap: 'wrap', marginBottom: 26 }}>
          <div style={{ flex: 1 }}>
            <h1 style={{ fontSize: 'clamp(28px, 4vw, 40px)' }}>Coffee Products</h1>
            <p className="muted" style={{ margin: '8px 0 0' }}>Premium coffee for true enthusiasts.</p>
          </div>
          <label className="field" style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            Sort by:
            <select value={sort} onChange={e => { setSort(e.target.value as SortKey); setPage(1); }} style={{ width: 'auto' }}>
              {Object.entries(SORTS).map(([k, s]) => <option key={k} value={k}>{s.label}</option>)}
            </select>
          </label>
        </div>
        <ProductGrid items={shown} loading={loading} error={error} onRetry={reload} />
        {pages > 1 ? (
          <nav className="pager" aria-label="Pages">
            <button className="pager-arrow" onClick={() => go(page - 1)} disabled={page === 1} aria-label="Previous page">
              <ChevronLeft size={18} />
            </button>
            {/* 5 page numbers at a time, moving along with the current page */}
            {Array.from({ length: Math.min(WINDOW, pages) }, (_, i) => first + i).map(n => (
              <button key={n} className={page === n ? 'on' : ''} onClick={() => go(n)} aria-current={page === n ? 'page' : undefined}>
                {n}
              </button>
            ))}
            <button className="pager-arrow" onClick={() => go(page + 1)} disabled={page === pages} aria-label="Next page">
              <ChevronRight size={18} />
            </button>
          </nav>
        ) : null}
      </div>
    </section>
  );
}
