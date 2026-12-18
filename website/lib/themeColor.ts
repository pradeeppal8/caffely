/**
 * Website colours from admin → Settings:
 *  - themeColor    ("Mobile App Color Palette") → accent: buttons, tabs, chips, badges, highlights
 *  - webBackground ("Website Background Color") → header, hero, footer, menu drawer, login side…
 * Both are applied to CSS variables, so every page follows them.
 */
import { WEB_THEMES, WebThemePreset } from './webThemes';

export const THEME_KEY = 'caffely-web-theme';
export type WebTheme = { themeColor?: string; webBackground?: string };

/**
 * Self-contained so the exact same code can run inline in <head> before the first paint
 * (no flash of the old colours) and from React after loading the settings.
 * A background from the ready-made list (lib/webThemes.ts) uses that theme's text, heading,
 * icon and photo-overlay colours; any other colour gets them worked out from its brightness.
 */
function applyWebTheme(t: WebTheme, presets: WebThemePreset[]) {
  var HEX = /^#[0-9a-fA-F]{6}$/;
  var rgb = function (h: string) { return [1, 3, 5].map(function (i) { return parseInt(h.slice(i, i + 2), 16); }); };
  var hex = function (c: number[]) {
    return '#' + c.map(function (v) { return ('0' + Math.round(Math.min(255, Math.max(0, v))).toString(16)).slice(-2); }).join('');
  };
  var mix = function (h: string, a: number) { var t = a < 0 ? 0 : 255; return hex(rgb(h).map(function (v) { return v + (t - v) * Math.abs(a); })); };
  var lum = function (h: string) {
    var c = rgb(h).map(function (v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  };
  var s = document.documentElement.style;
  if (t.themeColor && HEX.test(t.themeColor)) {
    s.setProperty('--brand', t.themeColor);
    s.setProperty('--brand-600', mix(t.themeColor, -0.14));
    s.setProperty('--brand-soft', mix(t.themeColor, 0.88));
    s.setProperty('--on-brand', lum(t.themeColor) > 0.45 ? '#1d1d1b' : '#ffffff');
  }
  if (t.webBackground && HEX.test(t.webBackground)) {
    // The exact colour is used. On a light colour the text there turns dark (--on-bg*),
    // on a dark colour it stays white.
    var bg = t.webBackground.toUpperCase();
    var p: WebThemePreset | null = null;
    for (var k = 0; k < presets.length; k++) if (presets[k].background.toUpperCase() === bg) p = presets[k];
    // "light" = dark text on the background
    var light = p ? lum(p.text) < 0.2 : lum(bg) > 0.2;
    var ink = bg; // headings on white pages: a dark shade of the background colour
    for (var i = 0; i < 14 && lum(ink) > 0.06; i++) ink = mix(ink, -0.15);
    var c900 = mix(bg, light ? -0.1 : -0.32);
    var text = p ? p.text : light ? '#1d1d1b' : '#ffffff';
    s.setProperty('--green-800', bg);
    s.setProperty('--green-900', c900);
    s.setProperty('--green-700', mix(bg, light ? 0.14 : 0.16));
    s.setProperty('--bg-ink', ink);
    s.setProperty('--on-bg', text);
    s.setProperty('--on-bg-soft', p ? p.secondaryText : light ? 'rgba(29, 29, 27, 0.78)' : 'rgba(255, 255, 255, 0.86)');
    s.setProperty('--on-bg-heading', p ? p.heading : text);
    s.setProperty('--on-bg-icon', p ? p.icon : text);
    s.setProperty('--bg-overlay', p ? p.imageOverlay : 'rgba(' + rgb(c900).join(', ') + ', 0.15)');
    // Light sections / cards on the white pages (e.g. beige for the coffee-brown theme).
    if (p && p.surface) s.setProperty('--web-surface', p.surface);
    else s.removeProperty('--web-surface');
    s.setProperty('--on-bg-veil', light ? 'rgba(0, 0, 0, 0.07)' : 'rgba(255, 255, 255, 0.1)');
    s.setProperty('--on-bg-danger', light ? '#b42318' : '#ffb4b4');
    // Logo cup on the header / footer: the theme colour, unless it would vanish into the
    // background (e.g. dark-brown accent on a dark-brown bar) — then the light icon colour.
    var accent = t.themeColor && HEX.test(t.themeColor) ? t.themeColor : null;
    if (accent) {
      var la = lum(accent), lb = lum(bg);
      var contrast = (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
      var low = contrast < 2;
      s.setProperty('--logo-color', low ? (p ? p.icon : text) : accent);
      // Buttons sitting on the background colour (header, hero, banner, newsletter): same idea —
      // a light button with dark text when the accent matches the background.
      if (low) {
        var btn = p ? p.surface || p.icon : text;
        s.setProperty('--bg-btn', btn);
        s.setProperty('--bg-btn-text', lum(btn) > 0.45 ? bg : '#ffffff');
      } else {
        s.removeProperty('--bg-btn');
        s.removeProperty('--bg-btn-text');
      }
    } else {
      s.removeProperty('--logo-color');
      s.removeProperty('--bg-btn');
      s.removeProperty('--bg-btn-text');
    }
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', bg); // phone browser bar colour
  }
}

export function applyTheme(t: WebTheme) {
  applyWebTheme(t, WEB_THEMES);
}

/** Inline <head> script: re-applies the last saved colours before the page paints. */
export const THEME_BOOT_SCRIPT = `(function(){try{var t=JSON.parse(localStorage.getItem('${THEME_KEY}')||'null');if(t)(${applyWebTheme.toString()})(t,${JSON.stringify(WEB_THEMES)});}catch(e){}})();`;
