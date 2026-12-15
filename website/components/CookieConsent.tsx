'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Check, X } from 'lucide-react';

/**
 * Cookie banner shown on the first visit (bottom of the screen, theme colours).
 * The choice is kept in localStorage + a first-party cookie so it isn't asked again.
 */
export const CONSENT_KEY = 'caffely-cookie-consent';
export const OPEN_EVENT = 'caffely-cookie-open';
export const openCookieSettings = () => window.dispatchEvent(new Event(OPEN_EVENT));
export type Consent = { necessary: true; analytics: boolean; marketing: boolean; at: string };

export function readConsent(): Consent | null {
  try {
    return JSON.parse(localStorage.getItem(CONSENT_KEY) || 'null');
  } catch {
    return null;
  }
}

function storeConsent(analytics: boolean, marketing: boolean) {
  const c: Consent = { necessary: true, analytics, marketing, at: new Date().toISOString() };
  localStorage.setItem(CONSENT_KEY, JSON.stringify(c));
  const value = `n1.a${analytics ? 1 : 0}.m${marketing ? 1 : 0}`;
  document.cookie = `caffely_consent=${value}; Max-Age=${60 * 60 * 24 * 180}; Path=/; SameSite=Lax`;
}

const OPTIONS = [
  { key: 'necessary', title: 'Necessary', text: 'basket, checkout and sign-in. Always on.' },
  { key: 'analytics', title: 'Analytics', text: 'how visitors use the site, so we can improve it.' },
  { key: 'marketing', title: 'Marketing', text: 'measuring and personalising our adverts.' },
] as const;

export default function CookieConsent() {
  const [open, setOpen] = useState(false);
  const [closing, setClosing] = useState(false);
  const [choice, setChoice] = useState({ analytics: true, marketing: true });

  // Only after mount (localStorage isn't available on the server).
  useEffect(() => {
    const c = readConsent();
    if (!c) setOpen(true);
    // "Cookie settings" on the privacy page opens the banner again with the saved choice.
    const reopen = () => {
      const saved = readConsent();
      if (saved) setChoice({ analytics: saved.analytics, marketing: saved.marketing });
      setClosing(false);
      setOpen(true);
    };
    window.addEventListener(OPEN_EVENT, reopen);
    return () => window.removeEventListener(OPEN_EVENT, reopen);
  }, []);

  if (!open) return null;

  const finish = (analytics: boolean, marketing: boolean) => {
    storeConsent(analytics, marketing);
    setClosing(true);
    setTimeout(() => setOpen(false), 250);
  };

  return (
    <section className={`cookie ${closing ? 'closing' : ''}`} role="dialog" aria-modal="false" aria-labelledby="cookie-title">
      <div className="cookie-inner">
        <div className="cookie-text">
          <h2 id="cookie-title">We use cookies</h2>
          <p>
            Some cookies are needed for the site to work, such as your basket. With your permission we would also like to
            use cookies to understand how the site is used and to improve our marketing.{' '}
            <Link href="/privacy">Privacy and cookie policy</Link>
          </p>
          <ul className="cookie-options">
            {OPTIONS.map(o => {
              const locked = o.key === 'necessary';
              const on = locked || choice[o.key];
              return (
                <li key={o.key}>
                  <label className={locked ? 'locked' : ''}>
                    <input
                      type="checkbox"
                      checked={on}
                      disabled={locked}
                      onChange={e => !locked && setChoice(c => ({ ...c, [o.key]: e.target.checked }))}
                    />
                    <span className="cookie-box" aria-hidden>
                      {on ? <Check size={14} strokeWidth={3.2} /> : null}
                    </span>
                    <span>
                      <b>{o.title}</b> — {o.text}
                    </span>
                  </label>
                </li>
              );
            })}
          </ul>
        </div>
        <div className="cookie-actions">
          <button className="cookie-btn outline" onClick={() => finish(choice.analytics, choice.marketing)}>
            Save choices
          </button>
          <button className="cookie-btn" onClick={() => finish(false, false)}>
            Reject all
          </button>
          <button className="cookie-btn" onClick={() => finish(true, true)}>
            Accept all
          </button>
        </div>
      </div>
      {/* Closing without choosing = only the necessary cookies. */}
      <button className="cookie-close" onClick={() => finish(false, false)} aria-label="Close (necessary cookies only)">
        <X size={22} />
      </button>
    </section>
  );
}
