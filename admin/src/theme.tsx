import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { DEFAULT_BRAND, readableOn, shade, withAlpha } from './color';

export type ThemePref = 'light' | 'dark' | 'system';
const KEY = 'caffely-admin-theme';
const BRAND_KEY = 'caffely-admin-brand';

type ThemeState = {
  pref: ThemePref;
  setPref: (p: ThemePref) => void;
  isDark: boolean;
  toggle: () => void;
  /** The admin panel's own accent colour (fixed Caffely green). */
  brand: string;
};

const ThemeContext = createContext<ThemeState | null>(null);

const systemDark = () => window.matchMedia('(prefers-color-scheme: dark)').matches;

/** Pushes the theme colour into the CSS variables used by buttons, menu, badges… */
export function applyBrand(hex: string) {
  const root = document.documentElement.style;
  root.setProperty('--brand', hex);
  root.setProperty('--brand-600', shade(hex, -0.12));
  root.setProperty('--brand-soft', withAlpha(hex, 0.14));
  root.setProperty('--on-brand', readableOn(hex));
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [pref, setPref] = useState<ThemePref>(() => (localStorage.getItem(KEY) as ThemePref) || 'system');
  const [sysDark, setSysDark] = useState(systemDark);
  // The admin panel always uses Caffely green. (Settings → Mobile App Color Palette only
  // changes the mobile app.) Older versions saved a colour here — clear it.
  const brand = DEFAULT_BRAND;

  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const on = () => setSysDark(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);

  const isDark = pref === 'dark' || (pref === 'system' && sysDark);

  useEffect(() => {
    document.documentElement.dataset.theme = isDark ? 'dark' : 'light';
    localStorage.setItem(KEY, pref);
  }, [isDark, pref]);

  useEffect(() => {
    localStorage.removeItem(BRAND_KEY);
    applyBrand(brand);
  }, [brand]);

  const value = useMemo(
    () => ({ pref, setPref, isDark, toggle: () => setPref(isDark ? 'light' : 'dark'), brand }),
    [pref, isDark, brand],
  );
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used inside ThemeProvider');
  return ctx;
}

/** Chart colours that follow the theme (Recharts needs real values, not CSS vars). */
export function useChartColors() {
  const { isDark, brand } = useTheme();
  return {
    primary: brand,
    grid: isDark ? 'rgba(255,255,255,0.08)' : '#EEF0F4',
    axis: isDark ? '#8FA39B' : '#6B7280',
    tooltipBg: isDark ? '#13221D' : '#FFFFFF',
    tooltipBorder: isDark ? '#22362F' : '#E5E7EB',
    text: isDark ? '#E8F0EC' : '#111827',
  };
}
