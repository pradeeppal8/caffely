/** Small colour helpers for the theme colour picker. */

export const HEX_RE = /^#[0-9a-fA-F]{6}$/;
export const DEFAULT_BRAND = '#00B879';

const toRgb = (hex: string) => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
const toHex = (rgb: number[]) =>
  '#' + rgb.map(v => Math.round(Math.min(255, Math.max(0, v))).toString(16).padStart(2, '0')).join('').toUpperCase();

/** Mix with black (amount < 0) or white (amount > 0), -1…1. */
export function shade(hex: string, amount: number) {
  const target = amount < 0 ? 0 : 255;
  const t = Math.abs(amount);
  return toHex(toRgb(hex).map(c => c + (target - c) * t));
}

export const withAlpha = (hex: string, a: number) => {
  const [r, g, b] = toRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${a})`;
};

/** Relative luminance 0…1 (WCAG). */
export function luminance(hex: string) {
  const [r, g, b] = toRgb(hex).map(v => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Text colour that stays readable on top of `hex`. */
export const readableOn = (hex: string) => (luminance(hex) > 0.45 ? '#111827' : '#FFFFFF');

/** Normalises "145c3e" / "#145c3e" → "#145C3E", or null if it isn't a 6-digit hex colour. */
export function normalizeHex(input: string) {
  const v = input.trim().replace(/^#?/, '#').toUpperCase();
  return HEX_RE.test(v) ? v : null;
}
