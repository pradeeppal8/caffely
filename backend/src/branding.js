import { Setting } from './models.js';
import { HttpError } from './http.js';

/**
 * Website branding: header logo, footer logo, favicon and logo style (admin → Settings).
 * Images arrive from the admin panel as data URLs and are stored in the settings document;
 * the website shows them from GET /api/public/logo/:kind (versioned URL, cached for a year).
 */
export const LOGO_KINDS = { header: 'headerLogo', footer: 'footerLogo', favicon: 'favicon' };
export const LOGO_STYLES = ['image', 'image-name', 'default'];

/** Raster images only (SVG could carry scripts when opened directly). */
const DATA_URL = /^data:(image\/(?:png|jpeg|webp|gif|x-icon|vnd\.microsoft\.icon));base64,([A-Za-z0-9+/=]+)$/;
const MAX_BYTES = 1024 * 1024; // 1 MB per image

/** Validates a data URL from the admin panel; returns it unchanged. */
export function checkImage(dataUrl, label) {
  const m = DATA_URL.exec(String(dataUrl));
  if (!m) throw new HttpError(400, `${label}: upload a PNG, JPG, WEBP, GIF or ICO image`);
  if (Buffer.byteLength(m[2], 'base64') > MAX_BYTES) throw new HttpError(400, `${label}: the image must be 1 MB or smaller`);
  return dataUrl;
}

/** Public branding info (no image data — just versioned URLs, relative to /api). */
export async function getBranding() {
  const s = await Setting.findOne({ key: 'app' }).select('+headerLogo +footerLogo +favicon');
  const v = s?.brandingVersion ?? 0;
  const url = (kind, field) => (s?.[field] ? `/public/logo/${kind}?v=${v}` : null);
  return {
    logoStyle: s?.logoStyle || 'image',
    headerLogo: url('header', 'headerLogo'),
    footerLogo: url('footer', 'footerLogo'),
    favicon: url('favicon', 'favicon'),
  };
}

/**
 * Body: any of { headerLogo, footerLogo, favicon } as a data URL (new image) or null (delete),
 * and/or { logoStyle }.
 */
export async function saveBranding(body = {}) {
  const set = {};
  for (const [label, field] of [['Header logo', 'headerLogo'], ['Footer logo', 'footerLogo'], ['Favicon', 'favicon']]) {
    if (body[field] === undefined) continue;
    set[field] = body[field] === null || body[field] === '' ? '' : checkImage(body[field], label);
  }
  if (body.logoStyle !== undefined) {
    if (!LOGO_STYLES.includes(body.logoStyle)) throw new HttpError(400, `logoStyle must be one of ${LOGO_STYLES.join(', ')}`);
    set.logoStyle = body.logoStyle;
  }
  if (!Object.keys(set).length) throw new HttpError(400, 'Nothing to save');
  await Setting.findOneAndUpdate({ key: 'app' }, { $set: set, $inc: { brandingVersion: 1 } }, { upsert: true });
  return getBranding();
}

/** GET /api/public/logo/:kind — the image itself. */
export async function sendLogo(req, res) {
  const field = LOGO_KINDS[req.params.kind];
  if (!field) throw new HttpError(404, 'Not found');
  const s = await Setting.findOne({ key: 'app' }).select(`+${field}`);
  const m = DATA_URL.exec(s?.[field] || '');
  if (!m) throw new HttpError(404, 'No logo uploaded');
  res.set({
    'Content-Type': m[1],
    'Cache-Control': 'public, max-age=31536000, immutable', // URL changes (?v=) when the logo does
    'X-Content-Type-Options': 'nosniff',
    'Content-Security-Policy': "default-src 'none'",
  });
  res.send(Buffer.from(m[2], 'base64'));
}
