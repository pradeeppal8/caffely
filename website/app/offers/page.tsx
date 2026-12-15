'use client';

import Link from 'next/link';
import { ArrowRight, Copy } from 'lucide-react';
import { PageHero } from '@/components/ui';
import { useToast } from '@/lib/store';

const OFFERS = [
  { title: '50% OFF', sub: 'On Coffee', code: 'COFFEE50', note: 'Every Monday, all hot coffees' },
  { title: 'Buy 1 Get 1', sub: 'On Cold Drinks', code: 'BOGO', note: 'Weekends, iced coffees & lattes' },
  { title: '20% OFF', sub: 'On Snacks', code: 'SNACK20', note: 'With any coffee order' },
  { title: 'Free Delivery', sub: 'Orders above ₹299', code: 'FREEDEL', note: 'All day, every day' },
  { title: '₹100 OFF', sub: 'First Order', code: 'FIRST100', note: 'New customers only' },
  { title: '15% OFF', sub: 'Table Booking', code: 'TABLE15', note: 'Book online, dine in' },
];

export default function Offers() {
  const toast = useToast();
  return (
    <>
      <PageHero title="Special Offers" subtitle="Save up to 50% — limited time only." image="/images/photos/offers.jpg">
        <Link href="/menu" className="btn">Grab Offer <ArrowRight size={17} /></Link>
      </PageHero>
      <section className="section">
        <div className="container">
          <div className="section-title"><h2>Current Offers</h2><p>Tap a code to copy it.</p></div>
          <div className="offers h-scroll">
            {OFFERS.map(o => (
              <div key={o.code} className="offer">
                <b>{o.title}</b>
                <div style={{ fontWeight: 600 }}>{o.sub}</div>
                <div className="muted" style={{ fontSize: 'var(--fs-sm)', marginTop: 4 }}>{o.note}</div>
                <button
                  className="link-btn"
                  style={{ marginTop: 12 }}
                  onClick={() => navigator.clipboard?.writeText(o.code).then(() => toast(`Code ${o.code} copied`))}>
                  <code>{o.code}</code> <Copy size={14} />
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
