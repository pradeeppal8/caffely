/**
 * Ready-made website themes, one per colour offered under admin → Settings → Website Background
 * Color. Keep in sync with THEME_COLORS in admin/src/components/ColorPicker.tsx.
 *  - background    header, hero, footer, menu drawer, login side…
 *  - text          normal text on that background
 *  - secondaryText smaller / softer text on it
 *  - heading       big headings on it (hero, banner, footer titles)
 *  - icon          icons on it (header buttons, social icons, highlighted words)
 *  - imageOverlay  tint laid over the photos behind those sections
 * Any other background colour (typed in the picker) gets colours worked out automatically.
 */
export type WebThemePreset = {
  background: string;
  text: string;
  secondaryText: string;
  heading: string;
  icon: string;
  imageOverlay: string;
  /** Light section / card colour on the white pages (optional; else a tint of the theme colour). */
  surface?: string;
};

export const WEB_THEMES: WebThemePreset[] = [
  { background: '#30261C', text: '#FFFFFF', secondaryText: '#E2D9C8', heading: '#FFFFFF', icon: '#E2D9C8', imageOverlay: 'rgba(30, 22, 14, 0.45)', surface: '#E2D9C8' },
  { background: '#5C3028', text: '#FFFFFF', secondaryText: '#E8D5CF', heading: '#FFF4EE', icon: '#DEA785', imageOverlay: 'rgba(45, 20, 15, 0.45)' },
  { background: '#8F6779', text: '#FFFFFF', secondaryText: '#F0E2E9', heading: '#FFF5FA', icon: '#F5C9D9', imageOverlay: 'rgba(50, 25, 40, 0.40)' },
  { background: '#5A322A', text: '#FFFFFF', secondaryText: '#EAD6CF', heading: '#FFF4EE', icon: '#DEA785', imageOverlay: 'rgba(40, 18, 12, 0.45)' },
  { background: '#094542', text: '#FFFFFF', secondaryText: '#C8E5DF', heading: '#E9FFFA', icon: '#65D6C0', imageOverlay: 'rgba(0, 30, 28, 0.45)' },
  { background: '#DEA785', text: '#352018', secondaryText: '#684A3A', heading: '#29170F', icon: '#5C3028', imageOverlay: 'rgba(80, 40, 20, 0.20)' },
  { background: '#6F2451', text: '#FFFFFF', secondaryText: '#F0D5E5', heading: '#FFF0F8', icon: '#F3A8D0', imageOverlay: 'rgba(40, 5, 25, 0.45)' },
  { background: '#05250B', text: '#FFFFFF', secondaryText: '#C9D9CA', heading: '#E9FFE9', icon: '#79D68A', imageOverlay: 'rgba(0, 15, 0, 0.50)' },
  { background: '#562F54', text: '#FFFFFF', secondaryText: '#E4D3E5', heading: '#FFF2FF', icon: '#D8A7DD', imageOverlay: 'rgba(25, 5, 30, 0.45)' },
  { background: '#015A84', text: '#FFFFFF', secondaryText: '#D1E9F5', heading: '#F0FAFF', icon: '#80D5F5', imageOverlay: 'rgba(0, 25, 55, 0.40)' },
  { background: '#28694B', text: '#FFFFFF', secondaryText: '#D5EBDD', heading: '#F0FFF5', icon: '#9AE6B4', imageOverlay: 'rgba(5, 35, 20, 0.40)' },
  { background: '#9D6777', text: '#FFFFFF', secondaryText: '#F2E0E5', heading: '#FFF5F7', icon: '#FFD0DD', imageOverlay: 'rgba(50, 20, 30, 0.40)' },
  { background: '#542C3C', text: '#FFFFFF', secondaryText: '#E9D5DE', heading: '#FFF1F6', icon: '#E9A9C0', imageOverlay: 'rgba(30, 5, 15, 0.45)' },
  { background: '#B7A771', text: '#292417', secondaryText: '#51482D', heading: '#211C0E', icon: '#5C4A1E', imageOverlay: 'rgba(40, 30, 10, 0.20)' },
  { background: '#1E1E1E', text: '#FFFFFF', secondaryText: '#C8C8C8', heading: '#FFFFFF', icon: '#B7A771', imageOverlay: 'rgba(0, 0, 0, 0.55)' },
  { background: '#153933', text: '#FFFFFF', secondaryText: '#C9DDD8', heading: '#EFFFF9', icon: '#8EDBC6', imageOverlay: 'rgba(0, 20, 15, 0.45)' },
  { background: '#362806', text: '#FFFFFF', secondaryText: '#E5D9B8', heading: '#FFF8E5', icon: '#E6C76F', imageOverlay: 'rgba(20, 12, 0, 0.45)' },
  { background: '#0FA08F', text: '#FFFFFF', secondaryText: '#D2F5EF', heading: '#F0FFFC', icon: '#B2FFF0', imageOverlay: 'rgba(0, 40, 35, 0.40)' },
];
