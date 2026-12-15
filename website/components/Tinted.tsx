/**
 * An image recoloured with the theme accent (admin → Settings → Mobile App Color Palette).
 * A layer of var(--brand), cut to a shape (CSS mask — the image itself by default), sits on top:
 *  - default: `mix-blend-mode: color`, so shading and texture stay and only the colour changes;
 *  - `solid`: plain fill, for flat artwork such as a printed logo (exact theme colour).
 */
export default function Tinted({
  src,
  mask: maskSrc = src,
  solid = false,
  className = '',
  alt = '',
}: {
  src: string;
  mask?: string;
  solid?: boolean;
  className?: string;
  alt?: string;
}) {
  const mask = `url(${maskSrc}) center / 100% 100% no-repeat`;
  return (
    <span className={`tinted ${className}`} role={alt ? 'img' : undefined} aria-label={alt || undefined} aria-hidden={alt ? undefined : true}>
      <img src={src} alt="" />
      <span className={`tinted-layer${solid ? ' solid' : ''}`} style={{ WebkitMask: mask, mask }} />
    </span>
  );
}
