'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, Clock3, Coffee, Heart, Minus, Plus, ShoppingCart, Star, Truck } from 'lucide-react';
import { api, MenuItem } from '@/lib/api';
import { inr, productPhoto } from '@/lib/format';
import { CUP_COLOURS, DEFAULT_OPTIONS, defaultColour, DrinkOptions, OPTION_GROUPS, optionsExtra } from '@/lib/productOptions';
import { useCart, useFetch, useToast } from '@/lib/store';

/* Product page (design: breadcrumb · back · gallery · details · options · qty + Add to Cart). */

const FAV_KEY = 'caffely-web-favourites';

/** Short description per category (until products have their own text). */
const ABOUT: Record<string, string> = {
  Coffee: 'freshly brewed from our house-roasted beans — rich, smooth and full-bodied, with a clean finish.',
  Latte: 'silky steamed milk poured over a double shot of espresso, finished with a light layer of foam. Creamy, mellow and comforting.',
  Espresso: 'a concentrated shot pulled from freshly ground beans — bold, aromatic and topped with a golden crema.',
  Tea: 'brewed from hand-picked leaves and spices, served piping hot. Fragrant, soothing and perfectly balanced.',
  Iced: 'chilled over crushed ice and made to order. Cool, smooth and deeply refreshing.',
  Specials: 'one of our signature creations — indulgent, handcrafted and made fresh for you.',
};
const describe = (i: MenuItem) =>
  `Indulge in our ${i.name}: ${ABOUT[i.category] ?? 'handcrafted with care and served fresh.'}`;

/** Extra gallery shots (same style of photo) next to the product's own picture. */
const EXTRA = ['p-latte', 'gallery-4', 'p-cappuccino', 'gallery-11', 'p-flat', 'gallery-10'];

export default function ProductDetails({ id }: { id: string }) {
  const router = useRouter();
  const toast = useToast();
  const { add } = useCart();
  const menu = useFetch(() => api<{ items: MenuItem[] }>('/menu'), []);
  const all = menu.data?.items ?? [];
  const item = all.find(i => i.id === id) ?? null;
  const bestSeller = useMemo(() => {
    const top = [...all].sort((a, b) => b.sold - a.sold).slice(0, 8).map(i => i.id);
    return top.includes(id);
  }, [all, id]);

  const photos = useMemo(() => {
    if (!item) return [];
    const n = item.name.length;
    return [productPhoto(item.name, item.image), ...[0, 1].map(k => `/images/photos/${EXTRA[(n + k * 2) % EXTRA.length]}.jpg`)];
  }, [item]);
  const [shown, setShown] = useState(0);
  const [opts, setOpts] = useState<DrinkOptions>(DEFAULT_OPTIONS);
  const [qty, setQty] = useState(1);
  const [fav, setFav] = useState(false);
  /** Takeaway-cup colour; once the user picks one, the big picture shows that cup. */
  const [colour, setColour] = useState<string | null>(null);
  const [showCup, setShowCup] = useState(false);

  useEffect(() => {
    try {
      setFav((JSON.parse(localStorage.getItem(FAV_KEY) || '[]') as string[]).includes(id));
    } catch {
      /* ignore */
    }
  }, [id]);

  const toggleFav = () => {
    let list: string[] = [];
    try {
      list = JSON.parse(localStorage.getItem(FAV_KEY) || '[]');
    } catch {
      /* ignore */
    }
    const next = fav ? list.filter(x => x !== id) : [...list, id];
    localStorage.setItem(FAV_KEY, JSON.stringify(next));
    setFav(!fav);
    toast(fav ? 'Removed from favourites' : 'Added to favourites ♥');
  };

  if (menu.loading) {
    return (
      <section className="section pd">
        <div className="container pd-grid" aria-busy>
          <div className="skel" style={{ aspectRatio: '1 / 1', borderRadius: 14 }} />
          <div>
            <div className="skel" style={{ height: 22, width: 160 }} />
            <div className="skel" style={{ height: 40, width: '60%', marginTop: 14 }} />
            <div className="skel" style={{ height: 120, marginTop: 20 }} />
          </div>
        </div>
      </section>
    );
  }
  if (!item) {
    return (
      <section className="section">
        <div className="container empty">
          <p className="error-text">{menu.error || 'This product is not available any more.'}</p>
          <Link href="/products" className="btn">Back to Products</Link>
        </div>
      </section>
    );
  }

  const unit = Math.max(0, item.price + optionsExtra(opts));
  const colourName = colour ?? defaultColour(item.image);
  const cup = CUP_COLOURS.find(c => c.name === colourName) ?? CUP_COLOURS[0];
  const mainSrc = showCup ? cup.image : photos[shown];
  const reviews = item.reviews || 0;

  return (
    <section className="section pd">
      <div className="container">
        <nav className="pd-crumbs" aria-label="Breadcrumb">
          <Link href="/">Home</Link> <span>/</span> <Link href="/menu">Menu</Link> <span>/</span>{' '}
          <Link href="/products">Coffee Products</Link> <span>/</span> <b>{item.name}</b>
        </nav>
        <button className="pd-back" onClick={() => (history.length > 1 ? router.back() : router.push('/products'))}>
          <ChevronLeft size={16} /> Back to Products
        </button>

        <div className="pd-grid">
          {/* Gallery */}
          <div className="pd-gallery">
            <div className="pd-thumbs">
              {photos.map((src, i) => (
                <button
                  key={src + i}
                  className={!showCup && i === shown ? 'on' : ''}
                  onClick={() => {
                    setShown(i);
                    setShowCup(false);
                  }}
                  aria-label={`Photo ${i + 1}`}>
                  <img src={src} alt="" />
                </button>
              ))}
            </div>
            <div className="pd-main">
              <span className="pd-tag">{item.category}</span>
              <img key={mainSrc} className={showCup ? 'cup' : ''} src={mainSrc} alt={showCup ? `${item.name} in a ${cup.name} cup` : item.name} />
            </div>
          </div>

          {/* Details */}
          <div className="pd-info">
            <span className="pd-pill">
              {item.category === 'Iced' ? 'Iced Coffee' : item.category}
              {bestSeller ? ' • Best Seller' : ''}
            </span>
            <h1>{item.name}</h1>
            <div className="pd-rating">
              <span className="pd-stars" aria-label={`${item.rating.toFixed(1)} out of 5`}>
                {[1, 2, 3, 4, 5].map(n => (
                  <Star key={n} size={18} fill={n <= Math.round(item.rating) ? 'currentColor' : 'none'} />
                ))}
              </span>
              <b>{item.rating.toFixed(1)}</b>
              <span className="muted">({reviews} reviews)</span>
              <Link href="/reviews" className="pd-see">See all reviews</Link>
            </div>
            <div className="pd-price">
              {inr(unit)} <small>Tax included</small>
            </div>
            <p className="pd-desc">{describe(item)}</p>

            {/* Cup colour — the picture changes to that cup */}
            <div className="pd-opt">
              <span className="pd-opt-label">
                Colour: <b>{cup.name}</b>
              </span>
              <div className="pd-colours" role="radiogroup" aria-label="Cup colour">
                {CUP_COLOURS.map(c => (
                  <button
                    key={c.name}
                    role="radio"
                    aria-checked={c.name === cup.name}
                    aria-label={c.name}
                    title={c.name}
                    className={c.name === cup.name ? 'on' : ''}
                    style={{ ['--swatch' as string]: c.hex }}
                    onClick={() => {
                      setColour(c.name);
                      setShowCup(true);
                    }}
                  />
                ))}
              </div>
            </div>

            {OPTION_GROUPS.map(g => (
              <div key={g.key} className="pd-opt">
                <span className="pd-opt-label">{g.label}</span>
                <div className="pd-chips" role="radiogroup" aria-label={g.label}>
                  {g.choices.map(c => (
                    <button
                      key={c.value}
                      role="radio"
                      aria-checked={opts[g.key] === c.value}
                      className={opts[g.key] === c.value ? 'on' : ''}
                      onClick={() => setOpts(o => ({ ...o, [g.key]: c.value }))}>
                      {c.value}
                      {g.key === 'milk' && c.extra > 0 ? ` (+${inr(c.extra)})` : ''}
                    </button>
                  ))}
                </div>
              </div>
            ))}

            <div className="pd-buy">
              <div className="pd-qty" aria-label="Quantity">
                <button onClick={() => setQty(q => Math.max(1, q - 1))} aria-label="Less"><Minus size={18} /></button>
                <span>{qty}</span>
                <button onClick={() => setQty(q => Math.min(20, q + 1))} aria-label="More"><Plus size={18} /></button>
              </div>
              <button
                className="pd-add"
                onClick={() => {
                  add(item, showCup ? cup.image : photos[0], qty, { ...opts, colour: cup.name });
                  toast(`${qty} × ${item.name} added to cart`);
                }}>
                <ShoppingCart size={20} /> Add to Cart · {inr(unit * qty)}
              </button>
            </div>

            <div className="pd-perks">
              <span><Coffee size={14} /> Freshly Brewed</span>
              <span><Clock3 size={14} /> Ready in 10 mins</span>
              <span><Truck size={14} /> Available for Pick-up &amp; Delivery</span>
            </div>

            <button className={`pd-fav ${fav ? 'on' : ''}`} onClick={toggleFav} aria-pressed={fav}>
              <Heart size={17} fill={fav ? 'currentColor' : 'none'} /> {fav ? 'In Favorites' : 'Add to Favorites'}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
