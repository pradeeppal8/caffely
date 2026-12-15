'use client';

import { useEffect, useState } from 'react';
import { X } from 'lucide-react';

const PHOTOS = Array.from({ length: 12 }, (_, i) => `/images/photos/gallery-${i + 1}.jpg`);

export default function Gallery() {
  const [open, setOpen] = useState<string | null>(null);
  const [shown, setShown] = useState(8);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(null);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <>
      <section className="hero page-hero" style={{ minHeight: 260 }}>
        <img className="hero-bg" src="/images/photos/gallery-7.jpg" alt="" />
        <div className="container" style={{ textAlign: 'center' }}>
          <h1 style={{ maxWidth: 'none' }}>Our Gallery</h1>
          <p style={{ margin: '14px auto 0' }}>A glimpse of our coffee moments.</p>
        </div>
      </section>
      <section className="section">
        <div className="container">
          <div className="gallery">
            {PHOTOS.slice(0, shown).map((src, i) => (
              <button key={src} onClick={() => setOpen(src)} aria-label={`Open photo ${i + 1}`}>
                <img src={src} alt={`Caffely moment ${i + 1}`} loading="lazy" />
              </button>
            ))}
          </div>
          {shown < PHOTOS.length ? (
            <div style={{ textAlign: 'center', marginTop: 28 }}>
              <button className="btn" onClick={() => setShown(PHOTOS.length)}>View More</button>
            </div>
          ) : null}
        </div>
      </section>
      {open ? (
        <div className="lightbox" onClick={() => setOpen(null)} role="dialog" aria-label="Photo">
          <button className="btn light sm" style={{ position: 'absolute', top: 20, right: 20 }} aria-label="Close"><X size={18} /></button>
          <img src={open} alt="" />
        </div>
      ) : null}
    </>
  );
}
