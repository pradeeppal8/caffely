/**
 * URL of a file in admin/public (e.g. "/images/logo.png"). Adds the app's base path, so it also
 * works when the panel is served under /admin on the website (npm run build:web).
 * Absolute URLs (http…, data:) are returned unchanged.
 */
export function asset(path: string | undefined | null): string {
  if (!path) return '';
  if (!path.startsWith('/') || path.startsWith('//')) return path;
  return import.meta.env.BASE_URL.replace(/\/$/, '') + path;
}
