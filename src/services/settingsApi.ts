import { API_URL, APP_API_KEY } from '../config';

const HEX = /^#[0-9a-fA-F]{6}$/;

/** Colours chosen in the admin panel (Settings). */
export type AppColors = {
  /** Mobile App Color Palette — buttons and highlights. */
  themeColor: string | null;
  /** Mobile App Background Color — '' means the app's own light / dark colours. */
  appBackground: string;
};

/**
 * Colours from the admin panel. Returns null when the server can't be reached —
 * the app keeps its current colours.
 */
export async function fetchAppColors(): Promise<AppColors | null> {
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
    const data = (await res.json()) as { themeColor?: string; appBackground?: string };
    return {
      themeColor: data.themeColor && HEX.test(data.themeColor) ? data.themeColor.toUpperCase() : null,
      appBackground: data.appBackground && HEX.test(data.appBackground) ? data.appBackground.toUpperCase() : '',
    };
  } catch {
    return null;
  } finally {
    clearTimeout(t);
  }
}

/** Just the theme colour (kept for older callers / tests). */
export async function fetchThemeColor(): Promise<string | null> {
  return (await fetchAppColors())?.themeColor ?? null;
}
