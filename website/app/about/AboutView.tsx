'use client';

import Link from 'next/link';
import { useRef, useState, useCallback } from 'react';
import { ArrowLeft, ArrowRight, ChevronsRight, CupSoda, Coffee, Cake, Heart, Mail, Star, Check } from 'lucide-react';
import { api, MenuItem, Review } from '@/lib/api';
import { productPhoto } from '@/lib/format';
import { useCart, useFetch, useToast } from '@/lib/store';
import { COUPON_KEY } from '@/components/Celebration';
import SectionParty from '@/components/SectionParty';

/* About page — design: dark hero · category strip · special coffee / dessert sliders ·
   coffee-beans banner · happy customers · newsletter. Colours follow admin → Settings. */

const CATEGORIES = [
  { label: 'Hot Coffee', cat: 'Coffee', Icon: Coffee },
  { label: 'Cold Coffee', cat: 'Iced', Icon: CupSoda },
  { label: 'Cup Coffee', cat: 'Latte', Icon: CupCoffee },
  { label: 'Dessert', cat: 'Specials', Icon: Cake },
];

/** Takeaway cup icon (design: "Cup Coffee"). */
function CupCoffee({ size = 34, strokeWidth = 1.8 }: { size?: number; strokeWidth?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M6 6h12l-1.4 15H7.4L6 6Z" />
      <path d="M5 6h14V3.5H5V6Z" />
      <path d="M6.6 11h10.8" />
    </svg>
  );
}

/** Photos for items that have no photo of their own (newer products use cup pictures). */
const POOL = ['p-cappuccino', 'gallery-11', 'gallery-2', 'p-latte', 'gallery-10', 'hero', 'p-flat', 'gallery-4', 'p-espresso', 'p-latte2', 'p-coffee', 'p-black'];
const photoFor = (item: MenuItem, i: number) => {
  const own = productPhoto(item.name, '');
  return own || `/images/photos/${POOL[i % POOL.length]}.jpg`;
};

function ProductCard({ item, index }: { item: MenuItem; index: number }) {
  const { add } = useCart();
  const toast = useToast();
  const [fav, setFav] = useState(false);
  const photo = photoFor(item, index);
  return (
    <article className="ab-card">
      <div className="ab-card-photo">
        <Link href={`/products/${item.id}`} aria-label={`${item.name} details`}>
          <img src={photo} alt={item.name} loading="lazy" />
        </Link>
        <button
          className={`ab-heart ${fav ? 'on' : ''}`}
          onClick={() => setFav(f => !f)}
          aria-label={fav ? `Remove ${item.name} from favourites` : `Add ${item.name} to favourites`}
          aria-pressed={fav}>
          <Heart size={16} fill={fav ? 'currentColor' : 'none'} />
        </button>
      </div>
      <h3>
        <Link href={`/products/${item.id}`}>{item.name}</Link>
      </h3>
      <p>
        {item.category} · ★ {item.rating.toFixed(1)} · freshly made for you
      </p>
      <div className="ab-card-foot">
        <b>Rs. {item.price}</b>
        <button
          className="ab-order"
          onClick={() => {
            add(item, photo);
            toast(`${item.name} added to cart`);
          }}>
          Order Now
        </button>
      </div>
    </article>
  );
}

function CardSkeleton() {
  return (
    <div className="ab-card" aria-hidden>
      <div className="ab-card-photo skel" />
      <div className="skel" style={{ height: 18, width: '70%', marginTop: 12 }} />
      <div className="skel" style={{ height: 12, width: '90%', marginTop: 8 }} />
      <div className="skel" style={{ height: 26, width: '100%', marginTop: 12 }} />
    </div>
  );
}

/** Row of product cards with ← → buttons (scroll-snap; swipe on phones). */
function Slider({ title, items, loading }: { title: string; items: MenuItem[]; loading: boolean }) {
  const track = useRef<HTMLDivElement>(null);
  const go = (dir: 1 | -1) => {
    const el = track.current;
    if (!el) return;
    const card = el.querySelector<HTMLElement>('.ab-card');
    el.scrollBy({ left: dir * ((card?.offsetWidth ?? 240) + 12) * 2, behavior: 'smooth' });
  };
  return (
    <section className="ab-slider">
      <h2 className="ab-title">{title}</h2>
      <div className="ab-slider-row">
        <button className="ab-arrow" onClick={() => go(-1)} aria-label={`Previous — ${title}`}>
          <ArrowLeft size={18} />
        </button>
        <div className="ab-track" ref={track}>
          {loading
            ? [0, 1, 2, 3].map(k => <CardSkeleton key={k} />)
            : items.map((it, i) => <ProductCard key={it.id} item={it} index={i} />)}
        </div>
        <button className="ab-arrow" onClick={() => go(1)} aria-label={`Next — ${title}`}>
          <ArrowRight size={18} />
        </button>
      </div>
    </section>
  );
}

function Customers() {
  const { data, loading } = useFetch(() => api<{ items: Review[] }>('/reviews?limit=9'), []);
  const items = data?.items ?? [];
  const pages = Math.max(1, Math.ceil(items.length / 3));
  const [page, setPage] = useState(0);
  const shown = items.slice(page * 3, page * 3 + 3);
  return (
    <section className="ab-customers">
      <div className="container">
        <p className="ab-kicker">Come and Join</p>
        <h2 className="ab-title" style={{ marginTop: 4 }}>Our Happy Customers</h2>
        <div className="ab-reviews">
          {loading
            ? [0, 1, 2].map(k => <div key={k} className="ab-review skel" style={{ height: 170 }} />)
            : shown.map((r, i) => (
                <article key={r.id} className={`ab-review ${i === 1 ? 'mid' : ''}`}>
                  <div className="ab-review-head">
                    <span className="ab-avatar">{r.name.split(' ').map(w => w[0]).join('').slice(0, 2)}</span>
                    <div>
                      <b>{r.name}</b>
                      <small>{r.product || 'Coffee lover'}</small>
                    </div>
                    <span className="ab-stars" aria-label={`${r.rating} out of 5`}>
                      {[1, 2, 3, 4, 5].map(n => (
                        <Star key={n} size={15} fill={n <= r.rating ? 'currentColor' : 'none'} className={n <= r.rating ? 'on' : ''} />
                      ))}
                    </span>
                  </div>
                  <p>{r.text}</p>
                </article>
              ))}
        </div>
        {pages > 1 ? (
          <div className="ab-dots">
            {Array.from({ length: pages }, (_, i) => (
              <button key={i} className={i === page ? 'on' : ''} onClick={() => setPage(i)} aria-label={`Reviews page ${i + 1}`} />
            ))}
          </div>
        ) : null}
      </div>
    </section>
  );
}

function Newsletter() {
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  /** Welcome code after subscribing → the section celebrates in place. */
  const [code, setCode] = useState<string | null>(null);
  /** The BOOM party plays for 5 s, then hides. */
  const [party, setParty] = useState(false);
  const endParty = useCallback(() => setParty(false), []);
  const toast = useToast();
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code ?? '');
      toast(`Code ${code} copied — use it at checkout`);
    } catch {
      toast(`Your code: ${code}`);
    }
  };
  return (
    <section className={`ab-news ${party ? 'booming' : ''}`}>
      <img className="ab-news-beans left" src="/images/about/beans-left.png" alt="" />
      <img className="ab-news-beans right" src="/images/about/beans-right.png" alt="" />
      {party ? <SectionParty duration={5000} onDone={endParty} /> : null}
      <div className="container">
        {code ? <p className="subscribe-kicker dark">🎉 You&apos;re in! Welcome to the Caffely Club! 🎉</p> : null}
        <h2>Join in and get 10% off!</h2>
        <p>Subscribe to our newsletter and get a 10% discount code for your first order.</p>
        {code ? (
          <div className="subscribe-done light" role="status">
            <span className="subscribe-thanks">
              <span className="subscribe-check"><Check size={14} strokeWidth={3} /></span> Subscription Confirmed!
            </span>
            <button type="button" onClick={copy} aria-label={`Copy code ${code}`}>🎁 Code: {code} (10% OFF)</button>
          </div>
        ) : (
          <form
            onSubmit={async e => {
              e.preventDefault();
              setBusy(true);
              try {
                const r = await api<{ code?: string }>('/subscribe', { body: { email } });
                const c = r.code || 'BREWCLUB10';
                localStorage.setItem(COUPON_KEY, c);
                setEmail('');
                setCode(c);
                setParty(true);
              } catch (err) {
                toast((err as Error).message, 'error');
              } finally {
                setBusy(false);
              }
            }}>
            <label className="ab-email">
              <Mail size={16} />
              <input type="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="Email address" aria-label="Email address" />
            </label>
            <button disabled={busy}>{busy ? '…' : 'Subscribe'}</button>
          </form>
        )}
      </div>
    </section>
  );
}

export default function AboutView() {
  const menu = useFetch(() => api<{ items: MenuItem[] }>('/menu'), []);
  const all = menu.data?.items ?? [];
  const coffee = all.filter(i => ['Coffee', 'Latte', 'Espresso'].includes(i.category)).slice(0, 10);
  const dessert = all.filter(i => ['Specials', 'Iced'].includes(i.category)).slice(0, 10);

  return (
    <div className="about-v2">
      {/* Hero */}
      <section className="ab-hero">
        <img className="ab-hero-img" src="/images/about/hero-cup.jpg" alt="Latte with coffee beans" />
        <div className="container ab-hero-text">
          <p className="ab-welcome">Welcome</p>
          <h1>We serve the richest coffee in the city!</h1>
          <p>
            Caffely roasts its own beans in small batches and brews every cup by hand — from a quick espresso to
            your favourite latte.
          </p>
          <Link href="/menu" className="ab-hero-btn">Order Now</Link>
        </div>
      </section>

      {/* Categories */}
      <nav className="ab-cats" aria-label="Menu categories">
        {CATEGORIES.map(({ label, cat, Icon }) => (
          <Link key={label} href={`/menu?cat=${encodeURIComponent(cat)}`} className="ab-cat">
            <Icon size={34} strokeWidth={1.8} />
            <span>{label}</span>
          </Link>
        ))}
      </nav>

      <div className="ab-sliders container">
        {menu.error ? (
          <p className="error-text" style={{ textAlign: 'center' }}>{menu.error}</p>
        ) : (
          <>
            <Slider title="Our Special Coffee" items={coffee} loading={menu.loading} />
            <Slider title="Our Special Dessert" items={dessert} loading={menu.loading} />
          </>
        )}
      </div>

      {/* Coffee beans banner */}
      <section className="ab-beans">
        <img className="ab-beans-hand" src="/images/about/hand-scoop.png" alt="" />
        <img className="ab-beans-pile" src="/images/about/beans-pile.png" alt="" />
        <div className="ab-beans-text">
          <h2>Check Out Our Best Coffee Beans</h2>
          <Link href="/products" className="ab-dark-btn">
            Explore Our Products <ChevronsRight size={16} />
          </Link>
        </div>
      </section>

      <Customers />
      <Newsletter />
    </div>
  );
}
