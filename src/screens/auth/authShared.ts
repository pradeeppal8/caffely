import { useCallback, useEffect, useRef, useState } from 'react';
import { Keyboard } from 'react-native';

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export const MIN_PASSWORD = 6;
/** How long a success dialog stays up before redirecting to the home screen. */
export const SUCCESS_REDIRECT_MS = 2200;
export const OTP_LENGTH = 4;
export const OTP_RESEND_SECONDS = 60;

/** "andrew.ainsley@yourdomain.com" -> "and********ley@yourdomain.com" */
export function maskEmail(email: string) {
  const [local, domain] = email.split('@');
  if (!domain || local.length <= 4) {
    return email;
  }
  const keep = Math.min(3, Math.floor(local.length / 3));
  return `${local.slice(0, keep)}${'*'.repeat(8)}${local.slice(-keep)}@${domain}`;
}

/**
 * Shows the success dialog, then runs `onDone` after SUCCESS_REDIRECT_MS.
 * The timer is cleared if the screen unmounts first.
 */
export function useSuccessRedirect() {
  const [success, setSuccess] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (timer.current) {
        clearTimeout(timer.current);
      }
    },
    [],
  );

  const start = useCallback((onDone: () => void) => {
    Keyboard.dismiss();
    setSuccess(true);
    timer.current = setTimeout(onDone, SUCCESS_REDIRECT_MS);
  }, []);

  return { success, start };
}
