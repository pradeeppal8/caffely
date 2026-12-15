import { useEffect, useRef, useState } from 'react';
import { Check } from 'lucide-react';
import { normalizeHex, readableOn } from '../color';

/** Palette shown in the picker (4 × 4), the app's default green first. */
export const SWATCHES = [
  '#00B265', '#16A085', '#2ECC71', '#27AE60',
  '#3498DB', '#2980B9', '#C8906D', '#8E44AD',
  '#34495E', '#145C3E', '#542C3C', '#9D6777',
  '#BC7B6F', '#C592A8', '#05B084', '#5D9F96',
];

/**
 * Swatch button that opens a palette + hex field. Nothing changes until "Ok" is pressed;
 * Escape or clicking outside cancels.
 */
export default function ColorPicker({
  value,
  onChange,
  disabled,
  label = 'Theme colour',
  swatches = SWATCHES,
}: {
  value: string;
  onChange: (hex: string) => void;
  disabled?: boolean;
  label?: string;
  /** Colours offered in the grid (any colour can still be typed or picked). */
  swatches?: string[];
}) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(value);
  const [text, setText] = useState(value);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    setDraft(value);
    setText(value);
    const onDoc = (e: MouseEvent) => ref.current && !ref.current.contains(e.target as Node) && setOpen(false);
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', onDoc);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDoc);
      document.removeEventListener('keydown', onKey);
    };
  }, [open, value]);

  const typed = normalizeHex(text);
  const confirm = () => {
    if (!typed) return;
    setOpen(false);
    if (typed !== value) onChange(typed);
  };

  return (
    <div className="color-picker" ref={ref}>
      <button
        type="button"
        className="color-swatch big"
        style={{ background: value }}
        onClick={() => setOpen(o => !o)}
        disabled={disabled}
        aria-label={`${label}: ${value}. Change`}
        aria-expanded={open}
      />
      {open ? (
        <div className="color-popover" role="dialog" aria-label={label}>
          <div className="color-grid">
            {swatches.map(c => (
              <button
                key={c}
                type="button"
                className={`color-swatch ${draft === c ? 'on' : ''}`}
                style={{ background: c, color: readableOn(c) }}
                onClick={() => {
                  setDraft(c);
                  setText(c);
                }}
                aria-label={c}
                aria-pressed={draft === c}>
                {draft === c ? <Check size={20} strokeWidth={3} /> : null}
              </button>
            ))}
          </div>
          <div className="color-row">
            <span className="color-preview" style={{ background: typed ?? 'transparent' }} />
            <input
              value={text}
              onChange={e => {
                setText(e.target.value);
                const hex = normalizeHex(e.target.value);
                if (hex) setDraft(hex);
              }}
              onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), confirm())}
              maxLength={7}
              spellCheck={false}
              aria-label="Hex colour"
              aria-invalid={!typed}
            />
            {/* Native picker for any custom colour */}
            <input
              type="color"
              className="color-native"
              value={typed ?? value}
              onChange={e => {
                const hex = e.target.value.toUpperCase();
                setText(hex);
                setDraft(hex);
              }}
              aria-label="Pick any colour"
            />
            <button type="button" className="btn" onClick={confirm} disabled={!typed}>
              Ok
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
