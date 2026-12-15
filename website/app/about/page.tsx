import Link from 'next/link';
import { ArrowRight, Heart, Leaf, ShieldCheck, Users } from 'lucide-react';
import { PageHero } from '@/components/ui';

export const metadata = { title: 'About' };

const VALUES = [
  { Icon: ShieldCheck, title: 'Quality', text: 'Specialty-grade beans, roasted in small batches.' },
  { Icon: Heart, title: 'Passion', text: 'Every cup is made by baristas who love what they do.' },
  { Icon: Users, title: 'Community', text: 'A neighbourhood place to meet, work and relax.' },
  { Icon: Leaf, title: 'Sustainability', text: 'Fair-trade farms and compostable cups.' },
];

export default function About() {
  return (
    <>
      <PageHero title="About Caffely" subtitle="Our story — great coffee, good vibes and people who care." image="/images/photos/about.jpg">
        <Link href="/menu" className="btn">Learn More <ArrowRight size={17} /></Link>
      </PageHero>
      <section className="section">
        <div className="container about-grid">
          <div>
            <h2 style={{ fontSize: 'clamp(24px, 2.2vw + 16px, 34px)' }}>Our Story</h2>
            <p className="muted" style={{ lineHeight: 1.8, marginTop: 14 }}>
              Caffely is more than just a coffee shop. It&apos;s a place where great coffee meets good vibes. We started with a
              single espresso machine and a simple idea: every cup should make someone&apos;s day a little better.
            </p>
            <p className="muted" style={{ lineHeight: 1.8 }}>
              Today we roast our own beans, bake fresh every morning and deliver across the city — still with the same
              passion for quality, taste and customer happiness.
            </p>
          </div>
          <img src="/images/photos/beans.jpg" alt="Freshly roasted coffee" />
        </div>
      </section>
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container">
          <div className="section-title"><h2>Our Values</h2></div>
          <div className="values h-scroll">
            {VALUES.map(({ Icon, title, text }) => (
              <div key={title} className="card" style={{ padding: 26 }}>
                <div className="ico"><Icon /></div>
                <h3 style={{ fontSize: 'var(--fs-lg)' }}>{title}</h3>
                <p className="muted" style={{ margin: '8px 0 0', lineHeight: 1.6 }}>{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
