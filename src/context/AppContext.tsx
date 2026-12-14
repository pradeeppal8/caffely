import React, { createContext, useContext, useMemo, useState } from 'react';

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

const AppContext = createContext<AppState | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [profile, setProfile] = useState<Profile>(defaultProfile);
  const [isGuest, setIsGuest] = useState(false);
  const [favoriteIds, setFavoriteIds] = useState<string[]>(DEFAULT_FAVORITES);
  const [inviteCode, setInviteCode] = useState<string | null>(null);

  const value = useMemo<AppState>(
    () => ({
      profile,
      inviteCode,
      setInviteCode,
      isGuest,
      favoriteIds,
      isFavorite: id => favoriteIds.includes(id),
      toggleFavorite: id =>
        setFavoriteIds(ids => (ids.includes(id) ? ids.filter(x => x !== id) : [...ids, id])),
      signIn: ({ email, mobile }) => {
        setIsGuest(false);
        setProfile(p => ({
          ...p,
          email: email ?? p.email,
          emailVerified: !!email || p.emailVerified,
          mobile: mobile ?? p.mobile,
        }));
      },
      continueAsGuest: () => setIsGuest(true),
      updateProfile: patch => setProfile(p => ({ ...p, ...patch })),
      signOut: () => {
        setIsGuest(false);
        setProfile(defaultProfile);
        setFavoriteIds(DEFAULT_FAVORITES);
      },
    }),
    [profile, isGuest, favoriteIds, inviteCode],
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
