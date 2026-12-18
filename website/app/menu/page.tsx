'use client';

import { Suspense, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { ChevronDown } from 'lucide-react';
import { api, MenuItem } from '@/lib/api';
import { useFetch } from '@/lib/store';
import { ProductGrid } from '@/components/ui';

/** First 12 items, then "Show More" adds 4 at a time. */
const FIRST = 12;
const MORE = 4;

export default function MenuPage() {
  return (
    <Suspense fallback={null}>
      <MenuInner />
    </Suspense>
  );
}

/** /menu?cat=Iced opens on that category (links from the About page). */
function MenuInner() {
  const { data, loading, error, reload } = useFetch(() => api<{ items: MenuItem[] }>('/menu'), []);
  const [cat, setCat] = useState(useSearchParams().get('cat') || 'All');
  const [limit, setLimit] = useState(FIRST);
  const items = data?.items ?? [];
  const cats = useMemo(() => ['All', ...new Set(items.map(i => i.category))], [items]);
  const filtered = cat === 'All' ? items : items.filter(i => i.category === cat);
  const shown = filtered.slice(0, limit);
  const left = filtered.length - shown.length;

  return (
    <section className="section">
      <div className="container">
        <div className="section-title">
          <h1 style={{ fontSize: 'clamp(30px, 4vw, 44px)' }}>Our Menu</h1>
          <p>Discover our delicious coffee and more.</p>
        </div>
        <div className="tabs" role="tablist">
          {loading
            ? [70, 80, 60, 90, 70].map((w, i) => <div key={i} className="skel" style={{ width: w, height: 38, borderRadius: 999 }} />)
            : cats.map(c => (
                <button
                  key={c}
                  role="tab"
                  aria-selected={cat === c}
                  className={cat === c ? 'on' : ''}
                  onClick={() => {
                    setCat(c);
                    setLimit(FIRST); // each category starts again with 12
                  }}>
                  {c}
                </button>
              ))}
        </div>
        <ProductGrid items={shown} loading={loading} error={error} onRetry={reload} />
        {!loading && !error && filtered.length > 0 ? (
          <div className="show-more">
            <p className="muted">
              Showing {shown.length} of {filtered.length}
            </p>
            {left > 0 ? (
              <button className="btn ghost" onClick={() => setLimit(l => l + MORE)}>
                Show More <ChevronDown size={18} />
              </button>
            ) : null}
          </div>
        ) : null}
      </div>
    </section>
  );
}
