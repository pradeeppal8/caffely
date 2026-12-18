'use client';

import LogoMark from './LogoMark';
import { logoSrc, useBranding } from '@/lib/branding';

/**
 * Site logo for the header / footer — follows admin → Settings → Branding:
 *  - no upload, or style "default": the Caffely cup (theme colour) + name
 *  - style "image": the uploaded logo only
 *  - style "image-name": the uploaded logo + name
 * The footer uses the header logo when no separate footer logo was uploaded.
 */
export default function BrandLogo({ place }: { place: 'header' | 'footer' }) {
  const b = useBranding();
  const path = b ? (place === 'footer' ? b.footerLogo ?? b.headerLogo : b.headerLogo) : null;
  const src = b && b.logoStyle !== 'default' ? logoSrc(path) : null;
  if (!src) {
    return (
      <>
        <LogoMark />
        Caffely
      </>
    );
  }
  return (
    <>
      <img className={`brand-img ${place}`} src={src} alt="Caffely" />
      {b?.logoStyle === 'image-name' ? 'Caffely' : null}
    </>
  );
}
