'use client';

import { openCookieSettings } from '@/components/CookieConsent';

export default function CookieSettingsButton() {
  return (
    <button className="btn" onClick={openCookieSettings}>
      Cookie settings
    </button>
  );
}
