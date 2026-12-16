/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Hide the floating Next.js dev badge (it covered the mobile tab bar).
  devIndicators: false,
  // Product images come from the API host too (e.g. /images/cups/…), so keep plain <img>.
  images: { unoptimized: true },
  // Lets a production build be checked without touching the running dev server's .next folder.
  distDir: process.env.NEXT_DIST_DIR || '.next',
  // Admin panel (admin/ → `npm run build:web` → public/admin) is a single-page app:
  // any /admin/... address that isn't a real file loads its index.html.
  // /api/... → the Caffely API on Vercel (project "caffely-api"), so the website and /admin call
  // their own domain (no CORS). Locally the website talks to localhost:5000 directly (lib/api.ts).
  async rewrites() {
    const apiTarget = process.env.API_PROXY_TARGET || 'https://caffely-api.vercel.app';
    return {
      afterFiles: [{ source: '/api/:path*', destination: `${apiTarget}/api/:path*` }],
      fallback: [
        { source: '/admin', destination: '/admin/index.html' },
        { source: '/admin/:path*', destination: '/admin/index.html' },
      ],
    };
  },
};

export default nextConfig;
