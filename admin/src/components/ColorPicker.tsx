import { useEffect, useRef, useState } from 'react';
import { Check } from 'lucide-react';
import { normalizeHex, readableOn } from '../color';

/** Palette shown in the picker (4 × 4), the app's default green first. */
export const SWATCHES = [
  '#00B265', '#16A085', '#2ECC71', '#30261C',
  '#1E1E1E', '#2980B9', '#C8906D', '#8E44AD',
  '#34495E', '#145C3E', '#542C3C', '#9D6777',
  '#BC7B6F', '#C592A8', '#05B084', '#5D9F96',
  '#B7A771', '#153933', '#362806', '#562F54'
];

/**
 * Website themes: one per "Website Background Color" swatch. The website applies the matching
 * text / heading / icon / photo-overlay colours (same list in website/lib/webThemes.ts).
 */
export const THEME_COLORS = [
  {
    // Coffee brown (dark brown bars / buttons, beige sections)
    background: '#30261C',
    text: '#FFFFFF',
    secondaryText: '#E2D9C8',
    heading: '#FFFFFF',
    icon: '#E2D9C8',
    imageOverlay: 'rgba(30, 22, 14, 0.45)',
    surface: '#E2D9C8',
  },
  {
    background: '#5C3028',
    text: '#FFFFFF',
    secondaryText: '#E8D5CF',
    heading: '#FFF4EE',
    icon: '#DEA785',
    imageOverlay: 'rgba(45, 20, 15, 0.45)',
  },
  {
    background: '#8F6779',
    text: '#FFFFFF',
    secondaryText: '#F0E2E9',
    heading: '#FFF5FA',
    icon: '#F5C9D9',
    imageOverlay: 'rgba(50, 25, 40, 0.40)',
  },
  {
    background: '#5A322A',
    text: '#FFFFFF',
    secondaryText: '#EAD6CF',
    heading: '#FFF4EE',
    icon: '#DEA785',
    imageOverlay: 'rgba(40, 18, 12, 0.45)',
  },
  {
    background: '#094542',
    text: '#FFFFFF',
    secondaryText: '#C8E5DF',
    heading: '#E9FFFA',
    icon: '#65D6C0',
    imageOverlay: 'rgba(0, 30, 28, 0.45)',
  },
  {
    background: '#DEA785',
    text: '#352018',
    secondaryText: '#684A3A',
    heading: '#29170F',
    icon: '#5C3028',
    imageOverlay: 'rgba(80, 40, 20, 0.20)',
  },
  {
    background: '#6F2451',
    text: '#FFFFFF',
    secondaryText: '#F0D5E5',
    heading: '#FFF0F8',
    icon: '#F3A8D0',
    imageOverlay: 'rgba(40, 5, 25, 0.45)',
  },
  {
    background: '#05250B',
    text: '#FFFFFF',
    secondaryText: '#C9D9CA',
    heading: '#E9FFE9',
    icon: '#79D68A',
    imageOverlay: 'rgba(0, 15, 0, 0.50)',
  },
  {
    background: '#562F54',
    text: '#FFFFFF',
    secondaryText: '#E4D3E5',
    heading: '#FFF2FF',
    icon: '#D8A7DD',
    imageOverlay: 'rgba(25, 5, 30, 0.45)',
  },
  {
    background: '#015A84',
    text: '#FFFFFF',
    secondaryText: '#D1E9F5',
    heading: '#F0FAFF',
    icon: '#80D5F5',
    imageOverlay: 'rgba(0, 25, 55, 0.40)',
  },
  {
    background: '#28694B',
    text: '#FFFFFF',
    secondaryText: '#D5EBDD',
    heading: '#F0FFF5',
    icon: '#9AE6B4',
    imageOverlay: 'rgba(5, 35, 20, 0.40)',
  },
  {
    background: '#9D6777',
    text: '#FFFFFF',
    secondaryText: '#F2E0E5',
    heading: '#FFF5F7',
    icon: '#FFD0DD',
    imageOverlay: 'rgba(50, 20, 30, 0.40)',
  },
  {
    background: '#542C3C',
    text: '#FFFFFF',
    secondaryText: '#E9D5DE',
    heading: '#FFF1F6',
    icon: '#E9A9C0',
    imageOverlay: 'rgba(30, 5, 15, 0.45)',
  },
  {
    background: '#B7A771',
    text: '#292417',
    secondaryText: '#51482D',
    heading: '#211C0E',
    icon: '#5C4A1E',
    imageOverlay: 'rgba(40, 30, 10, 0.20)',
  },
  {
    background: '#1E1E1E',
    text: '#FFFFFF',
    secondaryText: '#C8C8C8',
    heading: '#FFFFFF',
    icon: '#B7A771',
    imageOverlay: 'rgba(0, 0, 0, 0.55)',
  },
  {
    background: '#153933',
    text: '#FFFFFF',
    secondaryText: '#C9DDD8',
    heading: '#EFFFF9',
    icon: '#8EDBC6',
    imageOverlay: 'rgba(0, 20, 15, 0.45)',
  },
  {
    background: '#362806',
    text: '#FFFFFF',
    secondaryText: '#E5D9B8',
    heading: '#FFF8E5',
    icon: '#E6C76F',
    imageOverlay: 'rgba(20, 12, 0, 0.45)',
  },
  {
    background: '#0FA08F',
    text: '#FFFFFF',
    secondaryText: '#D2F5EF',
    heading: '#F0FFFC',
    icon: '#B2FFF0',
    imageOverlay: 'rgba(0, 40, 35, 0.40)',
  },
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
