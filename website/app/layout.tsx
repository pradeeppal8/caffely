import type { Metadata, Viewport } from 'next';
import { Clicker_Script, Playfair_Display, Poppins } from 'next/font/google';
import './globals.css';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import ThemeColor from '@/components/ThemeColor';
import { CelebrationProvider } from '@/components/Celebration';
import CookieConsent from '@/components/CookieConsent';
import { AuthProvider, CartProvider, ToastProvider } from '@/lib/store';
import { THEME_BOOT_SCRIPT } from '@/lib/themeColor';

const poppins = Poppins({ subsets: ['latin'], weight: ['400', '500', '600', '700'], variable: '--font-sans' });
// Home page design (serif headings + handwritten "Coffee").
const playfair = Playfair_Display({ subsets: ['latin'], weight: ['400', '600', '700', '800'], variable: '--font-serif' });
const script = Clicker_Script({ subsets: ['latin'], weight: '400', variable: '--font-script' });

export const metadata: Metadata = {
  title: { default: 'Caffely — Good Coffee, Good Mood', template: '%s · Caffely' },
  description: 'Order coffee online, book a table and enjoy Caffely offers.',
  icons: { icon: '/images/logo.png' },
};

// No pinch / double-tap zoom on phones (app-like feel).
export const viewport: Viewport = {
  themeColor: '#0c3a2c',
  width: 'device-width',
  initialScale: 1,
  minimumScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${poppins.variable} ${playfair.variable} ${script.variable}`} suppressHydrationWarning>
      <head>
        {/* Apply the last known theme colour before first paint (no green flash). */}
        <script dangerouslySetInnerHTML={{ __html: THEME_BOOT_SCRIPT }} />
      </head>
      <body>
        <ThemeColor />
        <ToastProvider>
          <AuthProvider>
            <CartProvider>
              <CelebrationProvider>
              <Header />
              <main>{children}</main>
              <Footer />
              <CookieConsent />
              </CelebrationProvider>
            </CartProvider>
          </AuthProvider>
        </ToastProvider>
      </body>
    </html>
  );
}
