import { PageHero } from '@/components/ui';
import CookieSettingsButton from './CookieSettingsButton';

export const metadata = { title: 'Privacy and cookie policy' };

const SECTIONS = [
  {
    title: 'What we collect',
    text: 'When you order, book a table or create an account we keep your name, email, phone number and delivery address, plus the details of your orders and bookings. We need these to deliver your coffee and keep you updated.',
  },
  {
    title: 'Necessary cookies',
    text: 'These keep your basket, checkout and sign-in working. The site cannot work without them, so they are always on.',
  },
  {
    title: 'Analytics cookies',
    text: 'Only with your permission: they show us how visitors use the site (for example which pages are popular), so we can improve it.',
  },
  {
    title: 'Marketing cookies',
    text: 'Only with your permission: they help us measure and personalise our adverts.',
  },
  {
    title: 'Your choices',
    text: 'You can change your cookie choice at any time with the button below. To see, correct or delete your personal data, contact us at hello@caffely.com.',
  },
];

export default function Privacy() {
  return (
    <>
      <PageHero title="Privacy and cookie policy" subtitle="How Caffely uses your data and cookies." image="/images/photos/about.jpg" />
      <section className="section">
        <div className="container" style={{ maxWidth: 860 }}>
          {SECTIONS.map(s => (
            <div key={s.title} style={{ marginBottom: 26 }}>
              <h2 style={{ fontSize: 'var(--fs-xl)' }}>{s.title}</h2>
              <p className="muted" style={{ lineHeight: 1.8, margin: '10px 0 0' }}>{s.text}</p>
            </div>
          ))}
          <CookieSettingsButton />
        </div>
      </section>
    </>
  );
}
