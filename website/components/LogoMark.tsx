/**
 * The Caffely cup logo painted in the theme accent (admin → Settings → Mobile App Color Palette):
 * a var(--brand) fill cut to the logo's shape with a CSS mask, so it follows the colour live.
 */
export default function LogoMark({ size, className = '' }: { size?: number; className?: string }) {
  return <span className={`logo-mark ${className}`} style={size ? { width: size } : undefined} aria-hidden />;
}
