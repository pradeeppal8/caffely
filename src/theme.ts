export const colors = {
  // Brand greens
  green900: '#14432F',
  green800: '#1B5A41',
  green700: '#21684C',
  green600: '#2C7A5A',
  green200: '#BFE3CF',
  green100: '#D6EEE1',
  green50: '#E8F5EE',

  // Accent gold
  gold: '#D8B04A',
  goldLight: '#E9C766',
  goldSoft: '#FBF1D6',

  // Neutrals
  cream: '#F7F6F1',
  creamDark: '#ECE9E0',
  white: '#FFFFFF',
  text: '#1D2B24',
  textMuted: '#5F6E66',
  textFaint: '#8E9A93',
  border: '#D9E3DD',

  // States
  red: '#B6392B',
  redSoft: '#FBE7E4',
};

export const radius = {
  sm: 8,
  md: 12,
  lg: 18,
  xl: 24,
  pill: 999,
};

export const spacing = (n: number) => n * 4;

export const type = {
  h1: { fontSize: 28, fontWeight: '700' as const, color: colors.text },
  h2: { fontSize: 20, fontWeight: '700' as const, color: colors.text },
  h3: { fontSize: 16, fontWeight: '700' as const, color: colors.text },
  body: { fontSize: 14, color: colors.text },
  small: { fontSize: 12, color: colors.textMuted },
  tiny: { fontSize: 10, color: colors.textMuted },
};
