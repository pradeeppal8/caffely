/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Hide the floating Next.js dev badge (it covered the mobile tab bar).
  devIndicators: false,
  // Product images come from the API host too (e.g. /images/cups/…), so keep plain <img>.
  images: { unoptimized: true },
};

export default nextConfig;
