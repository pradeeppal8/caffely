import React, { createContext, useContext, useMemo, useState } from 'react';
import { useColorScheme } from 'react-native';

/** Brand name shown on splash / welcome / onboarding copy. Change it here only. */
export const APP_NAME = 'Caffely';

const shared = {
  primary: '#00B265',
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
  const isDark = mode === 'system' ? scheme === 'dark' : mode === 'dark';

  const value = useMemo<ThemeState>(
    () => ({
      colors: isDark ? darkPalette : lightPalette,
      isDark,
      mode,
      setMode,
      toggle: () => setMode(isDark ? 'light' : 'dark'),
    }),
    [isDark, mode],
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
