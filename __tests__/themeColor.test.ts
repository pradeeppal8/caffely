import { DEFAULT_PRIMARY, lightPalette, darkPalette, withBackground, withPrimary } from '../src/context/ThemeContext';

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

describe('withBackground', () => {
  it('keeps the normal palette when no background is set', () => {
    expect(withBackground(darkPalette, '')).toBe(darkPalette);
  });

  it('uses a ready-made theme with its text colours', () => {
    const p = withBackground(lightPalette, '#015A84');
    expect(p.background).toBe('#015A84');
    expect(p.text).toBe('#FFFFFF');
    expect(p.textMuted).toBe('#D1E9F5');
    expect(p.isDark).toBe(true);
    expect(p.surface).not.toBe(p.background);
  });

  it('gives a light ready-made theme dark text', () => {
    const p = withBackground(darkPalette, '#DEA785');
    expect(p.isDark).toBe(false);
    expect(p.text).toBe('#352018');
  });

  it('works out text colours for any other background', () => {
    expect(withBackground(darkPalette, '#F5F0E6').text).toBe('#1A1C22');
    expect(withBackground(lightPalette, '#202040').text).toBe('#FFFFFF');
  });
});
