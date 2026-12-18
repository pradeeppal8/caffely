'use client';

import Link from 'next/link';
import { useState, useCallback } from 'react';
import { ArrowLeft, ArrowRight, Award, BadgeIndianRupee, Bean, Coffee, Quote, Check } from 'lucide-react';
import { api, MenuItem, Review } from '@/lib/api';
import { inr, productPhoto } from '@/lib/format';
import { useCart, useFetch, useToast } from '@/lib/store';
import { COUPON_KEY } from '@/components/Celebration';
import SectionParty from '@/components/SectionParty';
import Tinted from '@/components/Tinted';

/* Home page — "morning coffee" design: hero, discover, blends, why us, banner, feedback, subscribe. */

const WHY = [
  { Icon: Bean, title: 'Supreme Beans', text: 'Beans that provides great taste' },
  { Icon: Award, title: 'High Quality', text: 'We provide the highest quality' },
  { Icon: Coffee, title: 'Extraordinary', text: 'Coffee like you have never tasted' },
  { Icon: BadgeIndianRupee, title: 'Affordable Price', text: 'Our Coffee prices are easy to afford' },
];

function BlendCard({ item }: { item: MenuItem }) {
  const { add } = useCart();
  const toast = useToast();
  const photo = productPhoto(item.name, item.image);
  return (
    <article className="blend-card">
      <Link href={`/products/${item.id}`} className="blend-photo" aria-label={`${item.name} details`}><img src={photo} alt={item.name} loading="lazy" /></Link>
      <div className="blend-body">
        <h3><Link href={`/products/${item.id}`}>{item.name}</Link></h3>
        <p>{item.category} | ★ {item.rating.toFixed(1)}</p>
        <b>{inr(item.price)}</b>
      </div>
      <button
        className="bean-btn blend-btn"
        onClick={() => {
          add(item, photo);
          toast(`${item.name} added to cart`);
        }}>
        Order Now
      </button>
    </article>
  );
}

function BlendSkeleton() {
  return (
    <div className="blend-card" aria-hidden>
      <div className="blend-photo skel" style={{ borderRadius: 0 }} />
      <div className="blend-body">
        <div className="skel" style={{ width: '60%', height: 18, margin: '0 auto 10px' }} />
        <div className="skel" style={{ width: '75%', height: 12, margin: '0 auto 10px' }} />
        <div className="skel" style={{ width: '30%', height: 14, margin: '0 auto' }} />
      </div>
      <div className="skel blend-btn" style={{ width: 112, height: 38, borderRadius: 999 }} />
    </div>
  );
}

function Feedback() {
  const { data, loading } = useFetch(() => api<{ items: Review[] }>('/reviews?limit=6'), []);
  const items = data?.items ?? [];
  const [i, setI] = useState(0);
  const r = items.length ? items[((i % items.length) + items.length) % items.length] : null;

  return (
    <section className="bean-section feedback">
      <div className="container">
        <div className="bean-title">
          <h2>Our coffee perfection feedback</h2>
          <p>Our customers has amazing things to say about us</p>
        </div>
      </div>
      {/* Splashes overlap the card corners and run off the screen edges (design). */}
      <div className="feedback-stage">
        <Tinted className="splash splash-fb-right" src="/images/home/splash-right.png" />
        <Tinted className="splash splash-fb-left" src="/images/home/splash-bottom-left.png" />
        <div className="container">
        <div className="feedback-card">
          <button className="feedback-nav prev" onClick={() => setI(x => x - 1)} aria-label="Previous review" disabled={!items.length}><ArrowLeft size={18} /></button>
          <Quote className="feedback-quote" size={56} fill="currentColor" strokeWidth={0} />
          {loading || !r ? (
            <div style={{ width: '100%' }}>
              <div className="skel" style={{ height: 14, width: '90%', margin: '0 auto 10px' }} />
              <div className="skel" style={{ height: 14, width: '80%', margin: '0 auto 10px' }} />
              <div className="skel" style={{ height: 14, width: '60%', margin: '0 auto 24px' }} />
              <div className="skel" style={{ height: 22, width: 160, margin: '0 auto' }} />
            </div>
          ) : (
            <div key={r.id} className="feedback-body">
              <p>“{r.text}”</p>
              <h3>{r.name}</h3>
              <span>{'★'.repeat(r.rating)}{r.product ? ` · ${r.product}` : ''}</span>
            </div>
          )}
          <button className="feedback-nav next" onClick={() => setI(x => x + 1)} aria-label="Next review" disabled={!items.length}><ArrowRight size={18} /></button>
          <div className="feedback-avatar">{r ? r.name.split(' ').map(w => w[0]).join('').slice(0, 2) : ''}</div>
        </div>
      </div>
      </div>
    </section>
  );
}

function Subscribe() {
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  /** Welcome code after subscribing → the section turns into a little party (design). */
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
    <section className={`subscribe ${code ? 'done' : ''} ${party ? 'booming' : ''}`}>
      <img className="subscribe-bg" src="/images/home/subscribe-bg.jpg" alt="" />
      {party ? <SectionParty duration={5000} onDone={endParty} /> : null}
      <div className="container">
        {code ? <p className="subscribe-kicker">🎉 You&apos;re in! Welcome to the Caffely Club! 🎉</p> : null}
        <h2>Subscribe to get the Latest News</h2>
        <p>
          Don&apos;t miss out on our latest news, updates, tips and special offers
          {code ? ' — your 10% welcome code is ready below!' : ''}
        </p>
        {code ? (
          <div className="subscribe-done" role="status">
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
                localStorage.setItem(COUPON_KEY, c); // checkout offers it automatically
                setEmail('');
                setCode(c);
                setParty(true);
              } catch (err) {
                toast((err as Error).message, 'error');
              } finally {
                setBusy(false);
              }
            }}>
            <input type="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="Enter your mail" aria-label="Email" />
            <button disabled={busy}>{busy ? '…' : 'Subscribe'}</button>
          </form>
        )}
      </div>
    </section>
  );
}

export default function Home() {
  const menu = useFetch(() => api<{ items: MenuItem[] }>('/menu'), []);
  const blends = [...(menu.data?.items ?? [])].sort((a, b) => b.sold - a.sold).slice(0, 4);

  return (
    <div className="bean-home">
      {/* Hero */}
      <section className="bean-hero">
        <img className="bean-hero-bg" src="/images/home/hero.jpg" alt="" />
        <div className="container">
          <p className="bean-hero-kicker">We&apos;ve got your morning covered with</p>
          <h1>Coffee</h1>
          <p className="bean-hero-text">
            It is best to start your day with a cup of coffee. Discover the best flavours coffee you will ever have. We
            provide the best for our customers.
          </p>
          <Link href="/menu" className="bean-btn">Order Now</Link>
        </div>
      </section>

      {/* Discover */}
      <section className="bean-section">
        <div className="container discover">
          <div>
            <h2>Discover the best coffee</h2>
            <p>
              Caffely is a coffee shop that provides you with quality coffee that helps boost your productivity and helps
              build your mood. Having a cup of coffee is good, but having a cup of real coffee is greater. There is no doubt
              that you will enjoy this coffee more than others you have ever tasted.
            </p>
            <Link href="/about" className="bean-btn">Learn More</Link>
          </div>
          {/* Takeaway cup in hand — its printed logo takes the theme colour. */}
          <Tinted
            className="discover-img"
            src="/images/home/hand-cup.png"
            mask="/images/home/hand-cup-logo-mask.png"
            solid
            alt="Caffely takeaway coffee in hand"
          />
        </div>
      </section>

      {/* Blends */}
      <section className="bean-section blends">
        <Tinted className="splash splash-blends" src="/images/home/splash-left.png" />
        <div className="container">
          <div className="bean-title">
            <h2>Enjoy a new blend of coffee style</h2>
            <p>Explore all flavours of coffee with us. There is always a new cup worth experiencing</p>
          </div>
          {menu.error ? (
            <div className="empty"><p className="error-text">{menu.error}</p><button className="bean-btn" onClick={menu.reload}>Try again</button></div>
          ) : (
            <div className="blend-grid">
              {menu.loading ? [0, 1, 2, 3].map(k => <BlendSkeleton key={k} />) : blends.map(p => <BlendCard key={p.id} item={p} />)}
            </div>
          )}
        </div>
      </section>

      {/* Why us */}
      <section className="bean-section why">
        <Tinted className="splash splash-why" src="/images/home/splash-top-right.png" />
        <div className="container">
          <div className="bean-title">
            <h2>Why are we different?</h2>
            <p>We don&apos;t just make your coffee, we make your day!</p>
          </div>
          <div className="why-grid">
            {WHY.map(({ Icon, title, text }, k) => (
              <div key={title} className={`why-card ${k === 0 ? 'on' : ''}`}>
                <Icon size={58} strokeWidth={1.3} />
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
            ))}
          </div>
          <div className="why-cta">
            <p>Great ideas start with great coffee, Lets help you achieve that</p>
            <h3>Get started today.</h3>
            <Link href="/login" className="bean-btn">Join Us</Link>
          </div>
        </div>
      </section>

      {/* Banner */}
      <section className="morning">
        <img className="morning-bg" src="/images/home/beans-bg.jpg" alt="" />
        <div className="container morning-inner">
          <div>
            <h2>Get a chance to have an Amazing morning</h2>
            <p>We are giving you are one time opportunity to experience a better life with coffee.</p>
            <Link href="/menu" className="bean-btn">Order Now</Link>
          </div>
          {/* Takeaway cup whose sleeve takes the theme accent colour (admin → Settings). */}
          <div className="morning-cup" role="img" aria-label="Caffely takeaway coffee">
            <img src="/images/cups/cup_m1.png" alt="" />
            <span className="cup-tint" aria-hidden />
          </div>
        </div>
      </section>

      <Feedback />
      <Subscribe />
    </div>
  );
}
