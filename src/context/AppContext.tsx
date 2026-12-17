import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import AsyncStorage from '../services/storage';

export type Profile = {
  nickname: string;
  firstName: string;
  lastName: string;
  email: string;
  emailVerified: boolean;
  mobile: string;
  address: string;
  /** Date of birth as MM/DD/YYYY (set on the Complete Profile screen). */
  dob?: string;
  /** Local file URI of the profile photo picked on the Complete Profile screen. */
  avatarUri?: string;
  gender?: string;
};

type AppState = {
  profile: Profile;
  isGuest: boolean;
  /** True after sign in / sign up — kept on the phone, so the app reopens on Home. */
  signedIn: boolean;
  /** The saved session has been read (Splash waits for this before deciding where to go). */
  ready: boolean;
  signIn: (contact: { email?: string; mobile?: string }) => void;
  continueAsGuest: () => void;
  updateProfile: (p: Partial<Profile>) => void;
  signOut: () => void;
  /** Menu item ids the user hearted (Favorite Coffee screen). */
  favoriteIds: string[];
  isFavorite: (id: string) => boolean;
  toggleFavorite: (id: string) => void;
  /** Referral code from a scanned QR / opened invite link, pre-filled on Sign Up. */
  inviteCode: string | null;
  setInviteCode: (code: string | null) => void;
};

/** Demo favourites so the Favorite Coffee screen isn't empty on first run. */
const DEFAULT_FAVORITES = ['m1', 'm2', 'm12', 'm11', 'm4', 'm3'];

const defaultProfile: Profile = {
  // Demo user from the Caffely design (shown when someone signs in without completing a profile).
  nickname: 'Andrew',
  firstName: 'Andrew',
  lastName: 'Ainsley',
  email: 'andrew.ainsley@yourdomain.com',
  emailVerified: true,
  mobile: '+1 111 467 378 399',
  address: '701 7th Ave, New York, NY 10036, USA',
};

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1).toLowerCase();

/**
 * Name worked out from the login: shyam.kumar@gmail.com → "Shyam Kumar", a phone number →
 * "Caffely User". Used until the user fills in their own name (Complete / Edit Profile).
 */
export function nameFromLogin(email: string, mobile = ''): { firstName: string; lastName: string } {
  const local = email.split('@')[0] ?? '';
  const parts = local.split(/[._\-+0-9]+/).filter(Boolean);
  if (parts.length) {
    return { firstName: cap(parts[0]), lastName: parts.slice(1).map(cap).join(' ') };
  }
  return mobile ? { firstName: 'Caffely', lastName: 'User' } : { firstName: 'Coffee', lastName: 'Lover' };
}

/** Replaces the demo name (Andrew Ainsley) with one from the user's own email / number. */
function withOwnName(p: Profile): Profile {
  const isDemoName = p.firstName === defaultProfile.firstName && p.lastName === defaultProfile.lastName;
  if (!isDemoName || p.email.toLowerCase() === defaultProfile.email) {
    return p;
  }
  const n = nameFromLogin(p.email, p.mobile);
  return { ...p, ...n, nickname: n.firstName };
}

/** Where the signed-in session is kept on the phone. */
export const SESSION_KEY = 'caffely-session';
type Session = { signedIn: boolean; profile: Profile; favoriteIds: string[] };

const AppContext = createContext<AppState | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [profile, setProfile] = useState<Profile>(defaultProfile);
  const [isGuest, setIsGuest] = useState(false);
  const [signedIn, setSignedIn] = useState(false);
  const [ready, setReady] = useState(false);
  const [favoriteIds, setFavoriteIds] = useState<string[]>(DEFAULT_FAVORITES);
  const [inviteCode, setInviteCode] = useState<string | null>(null);
  const loaded = useRef(false);

  // Restore the last session (if any) when the app starts.
  useEffect(() => {
    AsyncStorage.getItem(SESSION_KEY)
      .then(raw => {
        const s = raw ? (JSON.parse(raw) as Partial<Session>) : null;
        if (s?.signedIn) {
          setSignedIn(true);
          setProfile(withOwnName({ ...defaultProfile, ...s.profile }));
          if (Array.isArray(s.favoriteIds)) {
            setFavoriteIds(s.favoriteIds);
          }
        }
      })
      .catch(() => {})
      .finally(() => {
        loaded.current = true;
        setReady(true);
      });
  }, []);

  // Keep the saved session up to date (profile edits, favourites); remove it on sign out.
  useEffect(() => {
    if (!loaded.current) {
      return;
    }
    const save = signedIn
      ? AsyncStorage.setItem(SESSION_KEY, JSON.stringify({ signedIn, profile, favoriteIds } satisfies Session))
      : AsyncStorage.removeItem(SESSION_KEY);
    save.catch(() => {});
  }, [signedIn, profile, favoriteIds]);

  const value = useMemo<AppState>(
    () => ({
      profile,
      inviteCode,
      setInviteCode,
      isGuest,
      signedIn,
      ready,
      favoriteIds,
      isFavorite: id => favoriteIds.includes(id),
      toggleFavorite: id =>
        setFavoriteIds(ids => (ids.includes(id) ? ids.filter(x => x !== id) : [...ids, id])),
      signIn: ({ email, mobile }) => {
        setIsGuest(false);
        setSignedIn(true);
        setProfile(p => {
          const sameAccount = email
            ? p.email.toLowerCase() === email.trim().toLowerCase()
            : mobile
              ? p.mobile === mobile
              : true;
          if (sameAccount) {
            // Same person again: keep their profile (name, photo… they may have edited).
            return withOwnName({ ...p, emailVerified: !!email || p.emailVerified });
          }
          // A different account: start from a clean profile named after this email / number.
          return withOwnName({
            ...defaultProfile,
            avatarUri: undefined,
            dob: undefined,
            gender: undefined,
            email: email?.trim() ?? '',
            emailVerified: !!email,
            mobile: mobile ?? '',
          });
        });
      },
      continueAsGuest: () => setIsGuest(true),
      updateProfile: patch => setProfile(p => ({ ...p, ...patch })),
      signOut: () => {
        setIsGuest(false);
        setSignedIn(false);
        setProfile(defaultProfile);
        setFavoriteIds(DEFAULT_FAVORITES);
      },
    }),
    [profile, isGuest, signedIn, ready, favoriteIds, inviteCode],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used inside AppProvider');
  }
  return ctx;
}
