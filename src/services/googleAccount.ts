import { NativeModules, Platform } from 'react-native';

/**
 * Opens the phone's "Choose an account" dialog (Google accounts on the device) and resolves with
 * the chosen email, or null if the user closed it. Android only (GoogleAccountModule.kt).
 */
export async function pickGoogleAccount(): Promise<string | null> {
  const mod = NativeModules.GoogleAccount as { pickAccount?: () => Promise<string> } | undefined;
  if (Platform.OS !== 'android' || !mod?.pickAccount) {
    throw new Error('Google sign-in is available on Android only.');
  }
  try {
    return await mod.pickAccount();
  } catch (e) {
    if ((e as { code?: string }).code === 'cancelled') {
      return null;
    }
    throw e;
  }
}
