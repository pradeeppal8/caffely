import { useEffect } from 'react';
import { Alert, Linking } from 'react-native';
import { useApp } from '../context/AppContext';
import { APP_NAME } from '../context/ThemeContext';
import { parseReferral } from '../services/deepLinks';
import { navigationRef } from './navigationRef';
import type { RootStackParamList } from './types';

/** Screens of the signed-out flow, where an invite link should land on Sign Up. */
const AUTH_ROUTES = new Set<keyof RootStackParamList>([
  'Onboarding',
  'AuthWelcome',
  'PasswordSignIn',
  'SignUp',
  'ForgotPassword',
  'OtpVerification',
  'CreateNewPassword',
]);

/**
 * Opens the app from a scanned referral QR (caffely://referral/CODE or <server>/r/CODE).
 * Cold start: Splash reads `inviteCode` and routes to Sign Up.
 * App already open: jump to Sign Up, or tell a signed-in user the code was saved.
 */
export default function ReferralLinkHandler() {
  const { setInviteCode } = useApp();

  useEffect(() => {
    const handle = (url: string | null, coldStart: boolean) => {
      const code = parseReferral(url);
      if (!code) {
        return;
      }
      setInviteCode(code);
      if (coldStart || !navigationRef.isReady()) {
        return;
      }
      const current = navigationRef.getCurrentRoute()?.name as keyof RootStackParamList | undefined;
      if (!current || current === 'Splash') {
        return; // Splash will pick the code up
      }
      if (AUTH_ROUTES.has(current)) {
        navigationRef.navigate('SignUp', { referral: code });
      } else {
        Alert.alert(
          'Referral code',
          `Your friend's code ${code} is saved. It applies when a new ${APP_NAME} account signs up.`,
        );
      }
    };

    Linking.getInitialURL()
      .then(url => handle(url, true))
      .catch(() => {});
    const sub = Linking.addEventListener('url', e => handle(e.url, false));
    return () => sub.remove();
  }, [setInviteCode]);

  return null;
}
