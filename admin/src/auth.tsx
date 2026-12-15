import { createContext, useContext, useEffect, useState } from 'react';
import { api, AdminUser } from './api';
import { setUnauthorizedHandler, TOKEN_KEY } from './api/client';

/**
 * Admin sign-in through the API (POST /api/auth/login). The password is checked on the
 * server; the browser only keeps the returned token (+ the user for the top bar).
 */
const USER_KEY = 'caffely-admin-user';

type AuthState = {
  user: AdminUser | null;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => void;
};

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AdminUser | null>(() => {
    const raw = localStorage.getItem(USER_KEY);
    return raw && localStorage.getItem(TOKEN_KEY) ? (JSON.parse(raw) as AdminUser) : null;
  });

  const signOut = () => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    setUser(null);
  };

  const signIn = async (email: string, password: string) => {
    const { token, user: u } = await api.login(email, password);
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, JSON.stringify(u));
    setUser(u);
  };

  // Any 401 from the API (expired / invalid token) signs out → RequireAuth shows the login page.
  useEffect(() => {
    setUnauthorizedHandler(signOut);
    return () => setUnauthorizedHandler(null);
  }, []);

  return <AuthContext.Provider value={{ user, signIn, signOut }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
