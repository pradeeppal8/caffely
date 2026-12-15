import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { AppState, useColorScheme } from 'react-native';
import { fetchThemeColor } from '../services/settingsApi';

/** Brand name shown on splash / welcome / onboarding copy. Change it here only. */
export const APP_NAME = 'Caffely';

/** Default brand colour; the admin panel (Settings → Theme Colour) can change it. */
export const DEFAULT_PRIMARY = '#00B265';

const shared = {
  primary: DEFAULT_PRIMARY,
  primaryPressed: '#009955',
  onPrimary: '#FFFFFF',
  danger: '#F75555',
  star: '#FFC107',
};

export const darkPalette = {
  ...shared,
  isDark: true,
  background: '#181A20',
  surface: '#1F222A',
  surfaceAlt: '#262A35',
  inputFocus: '#1D2A26',
  dialog: '#1F222A',
  border: '#2B2E37',
  divider: '#262A35',
  text: '#FFFFFF',
  textMuted: '#D4D5D9',
  textFaint: '#8C8F99',
  placeholder: '#7C7F88',
  secondaryButton: '#35383F',
  onSecondaryButton: '#FFFFFF',
  dotInactive: '#4A4D55',
  mockScreen: '#181A20',
  mockCard: '#262A35',
};

export type Palette = typeof darkPalette;

export const lightPalette: Palette = {
  ...shared,
  isDark: false,
  background: '#FFFFFF',
  surface: '#F7F8FA',
  surfaceAlt: '#EFF1F4',
  inputFocus: '#F2FBF6',
  dialog: '#FFFFFF',
  border: '#EBEDF0',
  divider: '#EEEEEE',
  text: '#1A1C22',
  textMuted: '#5B5E66',
  textFaint: '#9A9DA5',
  placeholder: '#A3A6AD',
  secondaryButton: '#E6F7EF',
  onSecondaryButton: '#00B265',
  dotInactive: '#D6D8DC',
  mockScreen: '#FFFFFF',
  mockCard: '#F1F3F5',
};

/* ---- colour helpers ---- */
const rgb = (hex: string) => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
const hex = (c: number[]) =>
  '#' + c.map(v => Math.round(Math.min(255, Math.max(0, v))).toString(16).padStart(2, '0')).join('').toUpperCase();
/** Mix towards black (amount < 0) or white (amount > 0). */
const mix = (h: string, amount: number) => {
  const target = amount < 0 ? 0 : 255;
  return hex(rgb(h).map(v => v + (target - v) * Math.abs(amount)));
};
const luminance = (h: string) => {
  const [r, g, b] = rgb(h).map(v => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

/** Palette with the brand colour swapped in (pressed shade, tints and readable text derived). */
export function withPrimary(base: Palette, primary: string): Palette {
  if (primary.toUpperCase() === DEFAULT_PRIMARY) {
    return base;
  }
  const light = !base.isDark;
  return {
    ...base,
    primary,
    primaryPressed: mix(primary, -0.15),
    onPrimary: luminance(primary) > 0.45 ? '#1A1C22' : '#FFFFFF',
    inputFocus: light ? mix(primary, 0.93) : mix(primary, -0.8),
    ...(light ? { secondaryButton: mix(primary, 0.88), onSecondaryButton: mix(primary, -0.1) } : null),
  };
}

export type ThemeMode = 'system' | 'light' | 'dark';

type ThemeState = {
  colors: Palette;
  isDark: boolean;
  mode: ThemeMode;
  setMode: (m: ThemeMode) => void;
  toggle: () => void;
};

const ThemeContext = createContext<ThemeState | null>(null);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const scheme = useColorScheme();
  const [mode, setMode] = useState<ThemeMode>('system');
  const [primary, setPrimary] = useState(DEFAULT_PRIMARY);
  const isDark = mode === 'system' ? scheme === 'dark' : mode === 'dark';

  // Theme colour from the admin panel: on start and whenever the app comes back to the foreground.
  useEffect(() => {
    let alive = true;
    const load = () =>
      fetchThemeColor().then(c => {
        if (alive && c) {
          setPrimary(c);
        }
      });
    load();
    const sub = AppState.addEventListener('change', s => s === 'active' && load());
    return () => {
      alive = false;
      sub.remove();
    };
  }, []);

  const value = useMemo<ThemeState>(
    () => ({
      colors: withPrimary(isDark ? darkPalette : lightPalette, primary),
      isDark,
      mode,
      setMode,
      toggle: () => setMode(isDark ? 'light' : 'dark'),
    }),
    [isDark, mode, primary],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useAppTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useAppTheme must be used inside ThemeProvider');
  }
  return ctx;
}
