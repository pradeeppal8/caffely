import { useState } from 'react';
import { Star } from 'lucide-react';

/**
 * 1–5 star picker for a product's website rating. Click a star to set it; click the same star
 * again to go back to "Auto" (the average of the product's reviews).
 */
export default function StarPicker({
  value,
  onChange,
  disabled,
  label,
}: {
  value: number | null | undefined;
  onChange: (stars: number | null) => void;
  disabled?: boolean;
  label: string;
}) {
  const [hover, setHover] = useState(0);
  const shown = hover || Math.round(value ?? 0);
  return (
    <div className="star-picker" role="radiogroup" aria-label={`${label} rating`} onMouseLeave={() => setHover(0)}>
      {[1, 2, 3, 4, 5].map(n => (
        <button
          key={n}
          type="button"
          role="radio"
          aria-checked={Math.round(value ?? 0) === n}
          aria-label={`${n} star${n > 1 ? 's' : ''}`}
          disabled={disabled}
          className={n <= shown ? 'on' : ''}
          onMouseEnter={() => setHover(n)}
          onClick={() => onChange(Math.round(value ?? 0) === n ? null : n)}>
          <Star size={17} fill={n <= shown ? 'currentColor' : 'none'} />
        </button>
      ))}
      <span className="star-note">{value ? `${value}/5` : 'Auto'}</span>
    </div>
  );
}
