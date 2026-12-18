'use client';

import { useEffect, useState } from 'react';
import { apiBase } from './api';

/**
 * Website logos from admin → Settings → Branding. The image paths come relative to the API
 * (e.g. "/public/logo/header?v=3"); null = use the built-in Caffely logo.
 */
export type LogoStyle = 'image' | 'image-name' | 'default';
export type Branding = {
  logoStyle: LogoStyle;
  headerLogo: string | null;
  footerLogo: string | null;
  favicon: string | null;
};

const KEY = 'caffely-web-branding';
const EVENT = 'caffely-branding';
const DEFAULT_FAVICON = '/images/logo.png';

export const logoSrc = (path: string | null) => (path ? `${apiBase()}${path}` : null);

/** Saves the latest branding (from the settings request) and tells every logo on the page. */
export function setBranding(b: Branding | undefined) {
  if (!b) return;
  localStorage.setItem(KEY, JSON.stringify(b));
  applyFavicon(b);
  window.dispatchEvent(new Event(EVENT));
}

function readBranding(): Branding | null {
  try {
    return JSON.parse(localStorage.getItem(KEY) || 'null');
  } catch {
    return null;
  }
}

/** Browser-tab icon: the uploaded favicon, or the Caffely cup. */
function applyFavicon(b: Branding) {
  const href = (b.logoStyle !== 'default' && logoSrc(b.favicon)) || DEFAULT_FAVICON;
  let link = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
  if (!link) {
    link = document.createElement('link');
    link.rel = 'icon';
    document.head.appendChild(link);
  }
  if (link.getAttribute('href') !== href) link.href = href;
}

/** Current branding (cached copy first, then updates when the settings arrive). */
export function useBranding(): Branding | null {
  const [b, setB] = useState<Branding | null>(null);
  useEffect(() => {
    const load = () => {
      const cached = readBranding();
      setB(cached);
      if (cached) applyFavicon(cached);
    };
    load();
    window.addEventListener(EVENT, load);
    return () => window.removeEventListener(EVENT, load);
  }, []);
  return b;
}
