'use client';

import { api, Review } from '@/lib/api';
import { useFetch } from '@/lib/store';
import { Stars } from '@/components/ui';
import Newsletter from '@/components/Newsletter';

export default function Reviews() {
  const { data, loading, error, reload } = useFetch(() => api<{ items: Review[] }>('/reviews?limit=9'), []);
  return (
    <section className="section">
      <div className="container">
        <div className="section-title">
          <h1 style={{ fontSize: 'clamp(30px, 4vw, 44px)' }}>What Our Customers Say</h1>
          <p>Real stories. Real coffee lovers.</p>
        </div>
        {error ? (
          <div className="empty"><p className="error-text">{error}</p><button className="btn ghost" onClick={reload}>Try again</button></div>
        ) : (
          <div className="reviews">
            {loading
              ? Array.from({ length: 6 }, (_, i) => (
                  <div key={i} className="card review">
                    <div className="skel" style={{ width: 64, height: 64, borderRadius: '50%', margin: '0 auto 12px' }} />
                    <div className="skel" style={{ width: '50%', height: 16, margin: '0 auto 10px' }} />
                    <div className="skel" style={{ width: '80%', height: 14, margin: '0 auto 6px' }} />
                    <div className="skel" style={{ width: '60%', height: 14, margin: '0 auto' }} />
                  </div>
                ))
              : (data?.items ?? []).map(r => (
                  <div key={r.id} className="card review">
                    <div className="avatar">{r.name.split(' ').map(w => w[0]).join('').slice(0, 2)}</div>
                    <b>{r.name}</b>
                    <div><Stars value={r.rating} /></div>
                    <p>“{r.text}”</p>
                    {r.product ? <small className="muted">— {r.product}</small> : null}
                  </div>
                ))}
          </div>
        )}
        <div style={{ marginTop: 44 }}><Newsletter /></div>
      </div>
    </section>
  );
}
