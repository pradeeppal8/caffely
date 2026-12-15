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
  async rewrites() {
    return {
      fallback: [
        { source: '/admin', destination: '/admin/index.html' },
        { source: '/admin/:path*', destination: '/admin/index.html' },
      ],
    };
  },
};

export default nextConfig;
