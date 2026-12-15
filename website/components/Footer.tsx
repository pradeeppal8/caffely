'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import LogoMark from './LogoMark';

function Social() {
  // Icons drawn inline (brand icons aren't in this icon set).
  const icon = (d: string) => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden><path d={d} /></svg>
  );
  return (
    <div className="footer-social">
      <a href="https://facebook.com" aria-label="Facebook" target="_blank" rel="noreferrer">{icon('M14 8h3V4h-3c-2.8 0-4 1.7-4 4.3V10H7v4h3v8h4v-8h3l1-4h-4V8.5c0-.3.2-.5.5-.5z')}</a>
      <a href="https://instagram.com" aria-label="Instagram" target="_blank" rel="noreferrer">{icon('M12 7.3A4.7 4.7 0 1 0 12 16.7 4.7 4.7 0 0 0 12 7.3zm0 7.7a3 3 0 1 1 0-6 3 3 0 0 1 0 6zm5-8.9a1.1 1.1 0 1 0 0 2.2 1.1 1.1 0 0 0 0-2.2zM12 3c-2.4 0-2.7 0-3.7.1C5.6 3.2 3.2 5.6 3.1 8.3 3 9.3 3 9.6 3 12s0 2.7.1 3.7c.1 2.7 2.5 5.1 5.2 5.2 1 .1 1.3.1 3.7.1s2.7 0 3.7-.1c2.7-.1 5.1-2.5 5.2-5.2.1-1 .1-1.3.1-3.7s0-2.7-.1-3.7c-.1-2.7-2.5-5.1-5.2-5.2C14.7 3 14.4 3 12 3z')}</a>
      <a href="https://youtube.com" aria-label="YouTube" target="_blank" rel="noreferrer">{icon('M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4A2.5 2.5 0 0 0 2.4 7.2 26 26 0 0 0 2 12a26 26 0 0 0 .4 4.8 2.5 2.5 0 0 0 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8A26 26 0 0 0 22 12a26 26 0 0 0-.4-4.8zM10 15V9l5.2 3L10 15z')}</a>
      <a href="https://x.com" aria-label="X (Twitter)" target="_blank" rel="noreferrer">{icon('M17.5 3h3.3l-7.2 8.2L22 21h-6.6l-5.2-6.8L4.3 21H1l7.7-8.8L.8 3h6.8l4.7 6.2L17.5 3zm-1.2 16.2h1.8L6.6 4.7H4.7l11.6 14.5z')}</a>
    </div>
  );
}

export default function Footer() {
  const path = usePathname();
  const home = path === '/';

  if (home) {
    // Home page design: brown footer with coffee beans.
    return (
      <footer className="footer bean">
        <div className="container">
          <div className="cols">
            <div>
              <Link href="/" className="logo" style={{ marginBottom: 14 }}>
                <LogoMark />
                Caffely
              </Link>
              <p style={{ lineHeight: 1.8, maxWidth: 320, fontSize: 'var(--fs-sm)' }}>
                Good coffee, good mood. Caffely brews specialty coffee every day — order online, book a table or drop by for
                your favourite cup.
              </p>
              <Social />
            </div>
            <div>
              <h4>About</h4>
              <Link href="/menu">Menu</Link>
              <Link href="/offers">Features</Link>
              <Link href="/gallery">News &amp; Blogs</Link>
              <Link href="/contact">Help &amp; Supports</Link>
            </div>
            <div>
              <h4>Company</h4>
              <Link href="/about">How we work</Link>
              <Link href="/contact">Terms of service</Link>
              <Link href="/offers">Pricing</Link>
              <Link href="/contact">FAQ</Link>
            </div>
            <div>
              <h4>Contact Us</h4>
              <Link href="/contact">123 Coffee Street, New York, NY 10001</Link>
              <a href="tel:+919876543210">+91 98765 43210</a>
              <a href="mailto:hello@caffely.com">hello@caffely.com</a>
              <Link href="/">www.caffely.com</Link>
            </div>
          </div>
          <div className="copy">© {new Date().getFullYear()} Caffely. All rights reserved.</div>
        </div>
      </footer>
    );
  }

  return (
    <footer className="footer">
      <div className="container">
        <div className="cols">
          <div>
            <Link href="/" className="logo" style={{ marginBottom: 12 }}>
              <LogoMark />
              Caffely
            </Link>
            <p style={{ lineHeight: 1.7, maxWidth: 300 }}>Good coffee, good mood. Freshly brewed every day and delivered to your door.</p>
          </div>
          <div>
            <h4>Explore</h4>
            <Link href="/menu">Menu</Link>
            <Link href="/offers">Offers</Link>
            <Link href="/gallery">Gallery</Link>
            <Link href="/reviews">Reviews</Link>
          </div>
          <div>
            <h4>Order</h4>
            <Link href="/products">All Products</Link>
            <Link href="/cart">Cart</Link>
            <Link href="/orders">My Orders</Link>
            <Link href="/book">Book a Table</Link>
          </div>
          <div>
            <h4>Contact</h4>
            <a href="tel:+919876543210">+91 98765 43210</a>
            <a href="mailto:hello@caffely.com">hello@caffely.com</a>
            <Link href="/contact">123 Coffee Street, New York</Link>
          </div>
        </div>
        <div className="copy">© {new Date().getFullYear()} Caffely. All rights reserved.</div>
      </div>
    </footer>
  );
}
