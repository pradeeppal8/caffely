import axios, { AxiosError } from 'axios';

export const TOKEN_KEY = 'caffely-admin-token';

/** Axios instance for the Caffely API (base URL from VITE_API_BASE_URL in admin/.env). */
export const http = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api',
  timeout: 15000,
});

// Send the login token with every request.
http.interceptors.request.use(cfg => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) cfg.headers.Authorization = `Bearer ${token}`;
  return cfg;
});

/** Called on 401 so the app can sign out and show the login page. */
let onUnauthorized: (() => void) | null = null;
export function setUnauthorizedHandler(fn: (() => void) | null) {
  onUnauthorized = fn;
}

http.interceptors.response.use(
  res => res,
  (err: AxiosError) => {
    const isLogin = err.config?.url?.includes('/auth/login');
    if (err.response?.status === 401 && !isLogin) onUnauthorized?.();
    return Promise.reject(err);
  },
);

/** Human-readable message for a failed request. */
export function errorMessage(err: unknown): string {
  if (axios.isAxiosError(err)) {
    const msg = (err.response?.data as { message?: string } | undefined)?.message;
    if (msg) return msg;
    if (!err.response) return 'Cannot reach the server. Is the backend running?';
    return `Request failed (${err.response.status})`;
  }
  return err instanceof Error ? err.message : 'Something went wrong';
}
