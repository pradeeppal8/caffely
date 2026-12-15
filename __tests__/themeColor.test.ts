import { DEFAULT_PRIMARY, lightPalette, darkPalette, withPrimary } from '../src/context/ThemeContext';

describe('withPrimary', () => {
  it('keeps the stock palette for the default colour', () => {
    expect(withPrimary(lightPalette, DEFAULT_PRIMARY)).toBe(lightPalette);
  });

  it('swaps in the admin colour with derived shades', () => {
    const p = withPrimary(lightPalette, '#145C3E');
    expect(p.primary).toBe('#145C3E');
    expect(p.primaryPressed).not.toBe(lightPalette.primaryPressed);
    expect(p.onPrimary).toBe('#FFFFFF'); // dark green → white text
    expect(p.background).toBe(lightPalette.background);
  });

  it('uses dark text on a light colour', () => {
    expect(withPrimary(darkPalette, '#F1C40F').onPrimary).toBe('#1A1C22');
  });
});
