import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { AppState, useColorScheme } from 'react-native';
import { fetchAppColors } from '../services/settingsApi';
import { APP_THEMES } from '../theme/appThemes';
import { saveLaunchTheme } from '../services/launchTheme';
import storage from '../services/storage';

/** Where the last admin colours are kept on the phone. */
const THEME_KEY = 'caffely-theme';
const HEX = /^#[0-9a-fA-F]{6}$/;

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
export const mix = (h: string, amount: number) => {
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

/** Mix two colours: t = 0 → a, t = 1 → b. */
const blend = (a: string, b: string, t: number) => {
  const x = rgb(a);
  const y = rgb(b);
  return hex(x.map((v, i) => v + (y[i] - v) * t));
};

/**
 * Palette for a background chosen in the admin panel (Settings → Mobile App Background Color).
 * A ready-made theme (src/theme/appThemes.ts) brings its own text colours; any other colour gets
 * them worked out from its brightness. Cards, borders and buttons are shades of the background.
 * '' → the normal light / dark palette.
 */
export function withBackground(base: Palette, background: string): Palette {
  if (!/^#[0-9a-fA-F]{6}$/.test(background)) {
    return base;
  }
  const bg = background.toUpperCase();
  const preset = APP_THEMES.find(t => t.background.toUpperCase() === bg);
  const isLight = preset ? luminance(preset.text) < 0.2 : luminance(bg) > 0.35;
  const text = preset?.text ?? (isLight ? '#1A1C22' : '#FFFFFF');
  const textMuted = preset?.secondaryText ?? blend(text, bg, 0.25);
  // Light backgrounds: cards a little darker; dark backgrounds: cards a little lighter.
  const shade = (amount: number) => mix(bg, isLight ? -amount : amount);
  return {
    ...base,
    isDark: !isLight,
    background: bg,
    surface: shade(0.06),
    surfaceAlt: shade(0.11),
    dialog: shade(0.06),
    border: shade(0.16),
    divider: shade(0.11),
    text,
    textMuted,
    textFaint: blend(textMuted, bg, 0.35),
    placeholder: blend(textMuted, bg, 0.4),
    secondaryButton: shade(0.18),
    onSecondaryButton: text,
    dotInactive: shade(0.26),
    mockScreen: bg,
    mockCard: shade(0.11),
  };
}

export type ThemeMode = 'system' | 'light' | 'dark';

type ThemeState = {
  colors: Palette;
  isDark: boolean;
  /** Background chosen in the admin panel ('' = the normal light / dark look). */
  appBackground: string;
  mode: ThemeMode;
  setMode: (m: ThemeMode) => void;
  toggle: () => void;
};

const ThemeContext = createContext<ThemeState | null>(null);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const scheme = useColorScheme();
  const [mode, setMode] = useState<ThemeMode>('system');
  const [primary, setPrimary] = useState(DEFAULT_PRIMARY);
  const [background, setBackground] = useState('');
  // Last colours from the admin are kept on the phone, so the app opens in them straight away
  // (matching the native launch screen) instead of flashing the default green first.
  const [restored, setRestored] = useState(false);
  const modeDark = mode === 'system' ? scheme === 'dark' : mode === 'dark';

  useEffect(() => {
    let done = false;
    const finish = () => {
      if (!done) {
        done = true;
        setRestored(true);
      }
    };
    storage
      .getItem(THEME_KEY)
      .then(raw => {
        const saved = raw ? (JSON.parse(raw) as { primary?: string; background?: string }) : null;
        if (saved?.primary && HEX.test(saved.primary)) {
          setPrimary(saved.primary);
        }
        if (saved?.background !== undefined && (saved.background === '' || HEX.test(saved.background))) {
          setBackground(saved.background);
        }
      })
      .catch(() => {})
      .finally(finish);
    const t = setTimeout(finish, 1500); // never keep the app waiting on storage
    return () => clearTimeout(t);
  }, []);

  // Colours from the admin panel (Settings → Mobile App Color Palette / Background Color): on
  // start, whenever the app comes back to the foreground, and every 30 s while it is open.
  useEffect(() => {
    let alive = true;
    const load = () =>
      fetchAppColors().then(c => {
        if (!alive || !c) {
          return;
        }
        const nextPrimary = c.themeColor ?? undefined;
        if (nextPrimary) {
          setPrimary(nextPrimary);
        }
        setBackground(c.appBackground);
        storage
          .setItem(THEME_KEY, JSON.stringify({ primary: nextPrimary, background: c.appBackground }))
          .catch(() => {});
      });
    load();
    const sub = AppState.addEventListener('change', s => s === 'active' && load());
    const timer = setInterval(() => AppState.currentState === 'active' && load(), 30000);
    return () => {
      alive = false;
      sub.remove();
      clearInterval(timer);
    };
  }, []);

  const value = useMemo<ThemeState>(() => {
    // An admin background replaces the light / dark palette (and decides light or dark text).
    const colors = withPrimary(withBackground(modeDark ? darkPalette : lightPalette, background), primary);
    return {
      colors,
      isDark: colors.isDark,
      appBackground: background,
      mode,
      setMode,
      toggle: () => setMode(modeDark ? 'light' : 'dark'),
    };
  }, [modeDark, mode, primary, background]);

  // Native launch screen uses the same colours next time (no blank / wrong-colour flash).
  const { background: splashBg, primary: splashLogo, text: splashText } = value.colors;
  useEffect(() => {
    saveLaunchTheme(splashBg, splashLogo, splashText);
  }, [splashBg, splashLogo, splashText]);

  // Until the saved colours are read (a few ms) nothing is drawn — the native launch screen shows.
  return restored ? <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider> : null;
}

export function useAppTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useAppTheme must be used inside ThemeProvider');
  }
  return ctx;
}
