import { APP_SCHEME, PUBLIC_WEB_URL } from '../config';

const CODE_RE = /^[A-Z0-9]{4,16}$/;

/** Link encoded in the referral QR: a web page that opens the app (or explains how to get it). */
export const referralLink = (code: string) => `${PUBLIC_WEB_URL}/r/${encodeURIComponent(code)}`;

/**
 * Referral code from a link that opened the app, or null.
 * Accepts caffely://referral/CODE and http(s)://<host>/r/CODE.
 */
export function parseReferral(url: string | null | undefined): string | null {
  if (!url) {
    return null;
  }
  const m =
    url.match(new RegExp(`^${APP_SCHEME}://referral/([^/?#]+)`, 'i')) ??
    url.match(/^https?:\/\/[^/]+\/r\/([^/?#]+)/i);
  if (!m) {
    return null;
  }
  const code = decodeURIComponent(m[1]).toUpperCase();
  return CODE_RE.test(code) ? code : null;
}
