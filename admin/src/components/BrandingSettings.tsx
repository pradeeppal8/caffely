import { useEffect, useRef, useState } from 'react';
import { ImageOff, Trash2, Upload } from 'lucide-react';
import { api, Branding, BrandingUpdate, LogoStyle } from '../api';
import { errorMessage } from '../api/client';
import { useApi } from '../api/useApi';
import { toast } from './ui';

/**
 * Settings → Branding: header logo, logo style, footer logo and favicon for the website.
 * Changes are kept as a draft until "Save"; "Cancel" goes back to what is saved.
 */
type Field = 'headerLogo' | 'footerLogo' | 'favicon';

const ROWS: { field: Field; label: string; size: string; small?: boolean }[] = [
  { field: 'headerLogo', label: 'Header Logo', size: '300 x 61' },
  { field: 'footerLogo', label: 'Footer Logo', size: '300 x 61' },
  { field: 'favicon', label: 'Favicon', size: '26 x 25', small: true },
];

const STYLES: { value: LogoStyle; label: string }[] = [
  { value: 'image', label: 'Logo image only' },
  { value: 'image-name', label: 'Logo image + Caffely name' },
  { value: 'default', label: 'Default Caffely logo (ignore uploads)' },
];

const TYPES = 'image/png,image/jpeg,image/webp,image/gif,image/x-icon,image/vnd.microsoft.icon';
const MAX_BYTES = 1024 * 1024;

const readAsDataUrl = (file: File) =>
  new Promise<string>((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result));
    r.onerror = () => reject(new Error('Could not read the file'));
    r.readAsDataURL(file);
  });

export default function BrandingSettings() {
  const { data, loading, error, reload, setData } = useApi(() => api.settings(), []);
  const saved: Branding | undefined = data?.branding;
  const [draft, setDraft] = useState<BrandingUpdate>({});
  const [saving, setSaving] = useState(false);
  const inputs = useRef<Record<Field, HTMLInputElement | null>>({ headerLogo: null, footerLogo: null, favicon: null });

  useEffect(() => setDraft({}), [saved]);

  const dirty = Object.keys(draft).length > 0;
  const style = draft.logoStyle ?? saved?.logoStyle ?? 'image';
  /** What to show for a field: a newly picked image, nothing (deleted), or the saved one. */
  const preview = (f: Field) => (draft[f] !== undefined ? draft[f] : api.logoUrl(saved?.[f] ?? null));

  const pick = async (f: Field, label: string, file?: File) => {
    if (!file) {
      return;
    }
    if (!TYPES.split(',').includes(file.type)) {
      toast(`${label}: choose a PNG, JPG, WEBP, GIF or ICO image`, 'error');
      return;
    }
    if (file.size > MAX_BYTES) {
      toast(`${label}: the image must be 1 MB or smaller`, 'error');
      return;
    }
    try {
      const url = await readAsDataUrl(file);
      setDraft(d => ({ ...d, [f]: url }));
    } catch (e) {
      toast(errorMessage(e), 'error');
    }
  };

  const save = async () => {
    if (!dirty || !data) {
      return;
    }
    setSaving(true);
    try {
      const branding = await api.saveBranding(draft);
      setData({ ...data, branding });
      toast('Branding saved successfully!');
    } catch (e) {
      toast(errorMessage(e), 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="card branding">
      <div className="card-pad" style={{ paddingBottom: 0 }}>
        <div className="card-head">
          <h3>Branding</h3>
        </div>
        {loading && !data ? (
          <p className="muted"><span className="spinner" /> Loading…</p>
        ) : error ? (
          <p style={{ color: 'var(--bad)' }}>
            {error} <button className="btn ghost" onClick={reload}>Retry</button>
          </p>
        ) : (
          <>
            {ROWS.map((row, i) => {
              const src = preview(row.field);
              return (
                <div key={row.field}>
                  <div className="brand-row">
                    <div className="brand-label">{row.label}</div>
                    <div className="brand-value">
                      {src ? (
                        <>
                          <div className={`logo-preview ${row.small ? 'small' : ''}`}>
                            <img src={src} alt={`${row.label} preview`} />
                          </div>
                          <button
                            type="button"
                            className="link-btn"
                            onClick={() => setDraft(d => ({ ...d, [row.field]: null }))}>
                            <Trash2 size={15} /> Delete
                          </button>
                        </>
                      ) : (
                        <div className={`logo-preview empty ${row.small ? 'small' : ''}`}>
                          <ImageOff size={row.small ? 16 : 22} />
                          {row.small ? null : (
                            <span>
                              {row.field === 'footerLogo' && preview('headerLogo') ? 'Same as header logo' : 'Default Caffely logo'}
                            </span>
                          )}
                        </div>
                      )}
                      <input
                        ref={el => {
                          inputs.current[row.field] = el;
                        }}
                        type="file"
                        accept={TYPES}
                        hidden
                        onChange={e => {
                          pick(row.field, row.label, e.target.files?.[0]);
                          e.target.value = '';
                        }}
                      />
                      <button type="button" className="btn" onClick={() => inputs.current[row.field]?.click()}>
                        <Upload size={16} /> Choose File
                      </button>
                      <p className="brand-note">
                        <b>Note:</b> <i>Image Size to be uploaded is <b>{row.size}</b></i>
                      </p>
                    </div>
                  </div>
                  {i === 0 ? (
                    <div className="brand-row">
                      <div className="brand-label">Logo Style</div>
                      <div className="brand-value">
                        <select
                          className="brand-select"
                          value={style}
                          onChange={e => setDraft(d => ({ ...d, logoStyle: e.target.value as LogoStyle }))}>
                          {STYLES.map(s => (
                            <option key={s.value} value={s.value}>{s.label}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                  ) : null}
                </div>
              );
            })}
          </>
        )}
      </div>
      <div className="brand-actions">
        <button type="button" className="link-btn muted-link" onClick={() => setDraft({})} disabled={!dirty || saving}>
          Cancel
        </button>
        <button type="button" className="btn" onClick={save} disabled={!dirty || saving}>
          {saving ? <><span className="spinner" />Saving…</> : 'Save'}
        </button>
      </div>
    </div>
  );
}
