'use client';

import { useMemo, useState } from 'react';
import { api, MenuItem } from '@/lib/api';
import { useFetch } from '@/lib/store';
import { ProductGrid } from '@/components/ui';

export default function MenuPage() {
  const { data, loading, error, reload } = useFetch(() => api<{ items: MenuItem[] }>('/menu'), []);
  const [cat, setCat] = useState('All');
  const items = data?.items ?? [];
  const cats = useMemo(() => ['All', ...new Set(items.map(i => i.category))], [items]);
  const shown = cat === 'All' ? items : items.filter(i => i.category === cat);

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
                <button key={c} role="tab" aria-selected={cat === c} className={cat === c ? 'on' : ''} onClick={() => setCat(c)}>{c}</button>
              ))}
        </div>
        <ProductGrid items={shown} loading={loading} error={error} onRetry={reload} />
      </div>
    </section>
  );
}
