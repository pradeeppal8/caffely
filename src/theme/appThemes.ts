/**
 * Ready-made app backgrounds (admin → Settings → Mobile App Background Color).
 * Same list as THEME_COLORS in admin/src/components/ColorPicker.tsx (and website/lib/webThemes.ts).
 * Each background comes with its text colours; any other colour gets them worked out automatically.
 */
export type AppThemePreset = {
  background: string;
  text: string;
  secondaryText: string;
  heading: string;
  icon: string;
};

export const APP_THEMES: AppThemePreset[] = [
  { background: '#30261C', text: '#FFFFFF', secondaryText: '#E2D9C8', heading: '#FFFFFF', icon: '#E2D9C8' },
  { background: '#5C3028', text: '#FFFFFF', secondaryText: '#E8D5CF', heading: '#FFF4EE', icon: '#DEA785' },
  { background: '#8F6779', text: '#FFFFFF', secondaryText: '#F0E2E9', heading: '#FFF5FA', icon: '#F5C9D9' },
  { background: '#5A322A', text: '#FFFFFF', secondaryText: '#EAD6CF', heading: '#FFF4EE', icon: '#DEA785' },
  { background: '#094542', text: '#FFFFFF', secondaryText: '#C8E5DF', heading: '#E9FFFA', icon: '#65D6C0' },
  { background: '#DEA785', text: '#352018', secondaryText: '#684A3A', heading: '#29170F', icon: '#5C3028' },
  { background: '#6F2451', text: '#FFFFFF', secondaryText: '#F0D5E5', heading: '#FFF0F8', icon: '#F3A8D0' },
  { background: '#05250B', text: '#FFFFFF', secondaryText: '#C9D9CA', heading: '#E9FFE9', icon: '#79D68A' },
  { background: '#562F54', text: '#FFFFFF', secondaryText: '#E4D3E5', heading: '#FFF2FF', icon: '#D8A7DD' },
  { background: '#015A84', text: '#FFFFFF', secondaryText: '#D1E9F5', heading: '#F0FAFF', icon: '#80D5F5' },
  { background: '#28694B', text: '#FFFFFF', secondaryText: '#D5EBDD', heading: '#F0FFF5', icon: '#9AE6B4' },
  { background: '#9D6777', text: '#FFFFFF', secondaryText: '#F2E0E5', heading: '#FFF5F7', icon: '#FFD0DD' },
  { background: '#542C3C', text: '#FFFFFF', secondaryText: '#E9D5DE', heading: '#FFF1F6', icon: '#E9A9C0' },
  { background: '#B7A771', text: '#292417', secondaryText: '#51482D', heading: '#211C0E', icon: '#5C4A1E' },
  { background: '#1E1E1E', text: '#FFFFFF', secondaryText: '#C8C8C8', heading: '#FFFFFF', icon: '#B7A771' },
  { background: '#153933', text: '#FFFFFF', secondaryText: '#C9DDD8', heading: '#EFFFF9', icon: '#8EDBC6' },
  { background: '#362806', text: '#FFFFFF', secondaryText: '#E5D9B8', heading: '#FFF8E5', icon: '#E6C76F' },
  { background: '#0FA08F', text: '#FFFFFF', secondaryText: '#D2F5EF', heading: '#F0FFFC', icon: '#B2FFF0' },
];
