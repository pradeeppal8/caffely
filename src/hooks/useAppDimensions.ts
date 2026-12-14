import { useWindowDimensions } from 'react-native';

/**
 * The Caffely UI is a phone design. On tablets, TVs and landscape screens the app is shown
 * as a centred phone-width column instead of being stretched edge to edge.
 */
export const APP_MAX_WIDTH = 560;

/** Window size clamped to the app column — use instead of useWindowDimensions() for layout. */
export function useAppDimensions() {
  const win = useWindowDimensions();
  const width = Math.min(win.width, APP_MAX_WIDTH);
  return { width, height: win.height, isWide: win.width > APP_MAX_WIDTH };
}
