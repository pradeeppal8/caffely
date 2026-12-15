/**
 * Website colours from admin → Settings:
 *  - themeColor    ("Mobile App Color Palette") → accent: buttons, tabs, chips, badges, highlights
 *  - webBackground ("Website Background Color") → header, hero, footer, menu drawer, login side…
 * Both are applied to CSS variables, so every page follows them.
 */
export const THEME_KEY = 'caffely-web-theme';
export type WebTheme = { themeColor?: string; webBackground?: string };

/**
 * Self-contained so the exact same code can run inline in <head> before the first paint
 * (no flash of the old colours) and from React after loading the settings.
 */
function applyWebTheme(t: WebTheme) {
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
    var light = lum(bg) > 0.2;
    var ink = bg; // headings on white pages: a dark shade of the background colour
    for (var i = 0; i < 14 && lum(ink) > 0.06; i++) ink = mix(ink, -0.15);
    s.setProperty('--green-800', bg);
    s.setProperty('--green-900', mix(bg, light ? -0.1 : -0.32));
    s.setProperty('--green-700', mix(bg, light ? 0.14 : 0.16));
    s.setProperty('--bg-ink', ink);
    s.setProperty('--on-bg', light ? '#1d1d1b' : '#ffffff');
    s.setProperty('--on-bg-soft', light ? 'rgba(29, 29, 27, 0.78)' : 'rgba(255, 255, 255, 0.86)');
    s.setProperty('--on-bg-veil', light ? 'rgba(0, 0, 0, 0.07)' : 'rgba(255, 255, 255, 0.1)');
    s.setProperty('--on-bg-danger', light ? '#b42318' : '#ffb4b4');
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', bg); // phone browser bar colour
  }
}

export function applyTheme(t: WebTheme) {
  applyWebTheme(t);
}

/** Inline <head> script: re-applies the last saved colours before the page paints. */
export const THEME_BOOT_SCRIPT = `(function(){try{var t=JSON.parse(localStorage.getItem('${THEME_KEY}')||'null');if(t)(${applyWebTheme.toString()})(t);}catch(e){}})();`;
