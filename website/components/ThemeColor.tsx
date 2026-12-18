'use client';

import { useEffect } from 'react';
import { api } from '@/lib/api';
import { applyTheme, THEME_KEY, WebTheme } from '@/lib/themeColor';
import { Branding, setBranding } from '@/lib/branding';

/** Loads the admin's website colours and logos on start and whenever the tab becomes active again. */
export default function ThemeColor() {
  useEffect(() => {
    localStorage.removeItem('caffely-web-theme-color'); // older single-colour cache
    const load = () =>
      api<WebTheme & { branding?: Branding }>('/settings')
        .then(({ branding, ...theme }) => {
          applyTheme(theme);
          localStorage.setItem(THEME_KEY, JSON.stringify(theme));
          setBranding(branding); // logos + favicon (admin → Settings → Branding)
        })
        .catch(() => {}); // offline → keep the current colours
    load();
    const onVisible = () => document.visibilityState === 'visible' && load();
    document.addEventListener('visibilitychange', onVisible);
    return () => document.removeEventListener('visibilitychange', onVisible);
  }, []);
  return null;
}
