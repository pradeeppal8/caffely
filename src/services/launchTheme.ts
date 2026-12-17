import { NativeModules } from 'react-native';

const HEX = /^#[0-9a-fA-F]{6}$/;

/**
 * Remembers the splash colours on the phone (Android LaunchScreen.kt), so the next start — or a
 * reload — shows the splash in the current theme straight away instead of a blank screen.
 * Does nothing on builds without the native part.
 */
export function saveLaunchTheme(background: string, primary: string, text: string) {
  const mod = NativeModules.LaunchTheme as { save?: (b: string, p: string, t: string) => void } | undefined;
  if (mod?.save && HEX.test(background) && HEX.test(primary) && HEX.test(text)) {
    mod.save(background, primary, text);
  }
}
