'use client';

import Link from 'next/link';
import { Minus, Plus, ShoppingBag } from 'lucide-react';
import { MenuItem } from '@/lib/api';
import { inr, productPhoto } from '@/lib/format';
import { useCart, useToast } from '@/lib/store';

export function Stars({ value }: { value: number }) {
  const full = Math.round(value);
  return (
    <span className="stars" aria-label={`${value} out of 5`}>
      {'★'.repeat(full)}
      <span className="off">{'★'.repeat(5 - full)}</span>
    </span>
  );
}

/** Product card with photo, rating, price and Add to Cart (+/- once it's in the cart). */
export function ProductCard({ item }: { item: MenuItem }) {
  const { lines, add, setQty } = useCart();
  const toast = useToast();
  const photo = productPhoto(item.name, item.image);
  const inCart = lines.find(l => l.productId === item.id);
  return (
    <article className="card product">
      {/* Photo + name open the product page */}
      <Link href={`/products/${item.id}`} className="photo" aria-label={`${item.name} details`}><img src={photo} alt={item.name} loading="lazy" /></Link>
      <div className="body">
        <span className="chip" style={{ alignSelf: 'flex-start' }}>{item.category}</span>
        <h3><Link href={`/products/${item.id}`} className="product-link">{item.name}</Link></h3>
        <Stars value={item.rating} />
        <div className="meta">
          <span className="price">{inr(item.price)}</span>
          {inCart ? (
            <span className="qty" aria-label={`${item.name} quantity`}>
              <button onClick={() => setQty(item.id, inCart.qty - 1)} aria-label="Remove one"><Minus size={14} /></button>
              <span>{inCart.qty}</span>
              <button onClick={() => setQty(item.id, inCart.qty + 1)} aria-label="Add one"><Plus size={14} /></button>
            </span>
          ) : (
            <button
              className="btn sm"
              onClick={() => {
                add(item, photo);
                toast(`${item.name} added to cart`);
              }}>
              <ShoppingBag size={15} /> Add
            </button>
          )}
        </div>
      </div>
    </article>
  );
}

/** Same shape as ProductCard while the menu loads. */
export function ProductSkeleton() {
  return (
    <div className="card product" aria-hidden>
      <div className="photo skel" style={{ borderRadius: 0 }} />
      <div className="body">
        <div className="skel" style={{ width: 70, height: 18, borderRadius: 999 }} />
        <div className="skel" style={{ width: '80%', height: 18 }} />
        <div className="skel" style={{ width: 90, height: 14 }} />
        <div className="meta">
          <div className="skel" style={{ width: 60, height: 20 }} />
          <div className="skel" style={{ width: 76, height: 34, borderRadius: 999 }} />
        </div>
      </div>
    </div>
  );
}

export function ProductGrid({ items, loading, error, onRetry, skeletons = 8 }: {
  items: MenuItem[];
  loading: boolean;
  error: string | null;
  onRetry?: () => void;
  skeletons?: number;
}) {
  if (error) {
    return (
      <div className="empty">
        <p className="error-text">{error}</p>
        {onRetry ? <button className="btn ghost" onClick={onRetry}>Try again</button> : null}
      </div>
    );
  }
  return (
    <div className="grid" aria-busy={loading}>
      {loading
        ? Array.from({ length: skeletons }, (_, i) => <ProductSkeleton key={i} />)
        : items.map(p => <ProductCard key={p.id} item={p} />)}
    </div>
  );
}

export function PageHero({ title, subtitle, image, children }: { title: string; subtitle?: string; image: string; children?: React.ReactNode }) {
  return (
    <section className="hero page-hero">
      <img className="hero-bg" src={image} alt="" />
      <div className="container">
        <h1>{title}</h1>
        {subtitle ? <p>{subtitle}</p> : null}
        {children}
      </div>
    </section>
  );
}

export function StatusPill({ status }: { status: string }) {
  return <span className={`status ${status.replace(/s+/g, '-')}`}>{status}</span>;
}
