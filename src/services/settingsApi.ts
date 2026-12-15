import { API_URL, APP_API_KEY } from '../config';

const HEX = /^#[0-9a-fA-F]{6}$/;

/**
 * Theme colour chosen in the admin panel (Settings → Theme Colour).
 * Returns null when the server can't be reached — the app keeps its current colour.
 */
export async function fetchThemeColor(): Promise<string | null> {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), 6000);
  try {
    const res = await fetch(`${API_URL}/app/settings`, {
      headers: { 'X-App-Key': APP_API_KEY },
      signal: ctrl.signal,
    });
    if (!res.ok) {
      return null;
    }
    const data = (await res.json()) as { themeColor?: string };
    return data.themeColor && HEX.test(data.themeColor) ? data.themeColor.toUpperCase() : null;
  } catch {
    return null;
  } finally {
    clearTimeout(t);
  }
}
