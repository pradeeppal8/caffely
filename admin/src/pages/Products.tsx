import { asset } from '../asset';
import { useMemo, useState } from 'react';
import { Plus, Search } from 'lucide-react';
import { api, Product } from '../api';
import { errorMessage } from '../api/client';
import { useApi } from '../api/useApi';
import { inr } from '../format';
import { LoadState, PageHead, Switch, toast } from '../components/ui';
import StarPicker from '../components/StarPicker';

const DEFAULT_CATEGORIES = ['Coffee', 'Latte', 'Espresso', 'Specials', 'Iced', 'Tea'];

export default function Products() {
  // ~a dozen products: load once, filter in the browser (instant search).
  const { data, loading, error, reload, setData } = useApi(() => api.products({}), []);
  const items = data?.items ?? [];
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('All');
  const [adding, setAdding] = useState(false);
  const [saving, setSaving] = useState(false);
  const categories = useMemo(
    () => [...new Set([...items.map(p => p.category), ...DEFAULT_CATEGORIES])],
    [items],
  );
  const [draft, setDraft] = useState<{ name: string; category: string; price: string; rating: number | null }>({
    name: '',
    category: DEFAULT_CATEGORIES[0],
    price: '',
    rating: null,
  });

  const rows = useMemo(
    () => items.filter(p => (cat === 'All' || p.category === cat) && p.name.toLowerCase().includes(q.trim().toLowerCase())),
    [items, q, cat],
  );

  const replace = (p: Product) => setData(d => (d ? { ...d, items: d.items.map(x => (x.id === p.id ? p : x)) } : d));

  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    const price = Number(draft.price);
    if (!draft.name.trim() || !(price > 0)) {
      toast('Enter a product name and price', 'error');
      return;
    }
    setSaving(true);
    try {
      const p = await api.createProduct({ name: draft.name.trim(), category: draft.category, price, rating: draft.rating });
      setData(d => (d ? { ...d, items: [...d.items, p], total: d.total + 1 } : d));
      setDraft({ name: '', category: draft.category, price: '', rating: null });
      setAdding(false);
      toast('Product saved successfully!');
    } catch (err) {
      toast(errorMessage(err), 'error');
    } finally {
      setSaving(false);
    }
  };

  const setActive = async (p: Product, active: boolean) => {
    replace({ ...p, active });
    try {
      replace(await api.updateProduct(p.id, { active }));
      toast(`${p.name} ${active ? 'enabled' : 'disabled'} successfully!`);
    } catch (err) {
      replace(p);
      toast(errorMessage(err), 'error');
    }
  };

  /** Website stars for a product (null = from its reviews). */
  const setRating = async (p: Product, rating: number | null) => {
    replace({ ...p, rating });
    try {
      replace(await api.updateProduct(p.id, { rating }));
      toast(rating ? `${p.name}: ${rating} star${rating > 1 ? 's' : ''} saved!` : `${p.name}: rating set back to Auto`);
    } catch (err) {
      replace(p);
      toast(errorMessage(err), 'error');
    }
  };

  return (
    <>
      <PageHead
        title="Products"
        sub={data ? `${items.length} products · ${items.filter(p => p.active).length} active` : ' '}
        actions={<button className="btn" onClick={() => setAdding(a => !a)}><Plus size={16} /> Add Product</button>}
      />

      {adding ? (
        <form className="card card-pad form" onSubmit={add}>
          <label className="field">Product name<input value={draft.name} onChange={e => setDraft({ ...draft, name: e.target.value })} autoFocus maxLength={80} /></label>
          <label className="field">Category
            <select value={draft.category} onChange={e => setDraft({ ...draft, category: e.target.value })}>
              {categories.map(c => <option key={c}>{c}</option>)}
            </select>
          </label>
          <label className="field">Price (₹)<input inputMode="numeric" value={draft.price} onChange={e => setDraft({ ...draft, price: e.target.value.replace(/[^\d]/g, '') })} /></label>
          <div className="field">
            Rating (website stars)
            <StarPicker value={draft.rating} label="New product" onChange={rating => setDraft({ ...draft, rating })} />
          </div>
          <div style={{ display: 'flex', gap: 10, alignItems: 'flex-end' }}>
            <button className="btn" type="submit" disabled={saving}>{saving ? 'Saving…' : 'Save product'}</button>
            <button className="btn ghost" type="button" onClick={() => setAdding(false)}>Cancel</button>
          </div>
        </form>
      ) : null}

      <div className="card card-pad">
        <div className="toolbar">
          <div className="search">
            <Search size={18} className="muted" />
            <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search products" aria-label="Search products" />
          </div>
          <div className="tabs">
            {['All', ...categories.filter(c => items.some(p => p.category === c))].map(c => (
              <button key={c} className={cat === c ? 'on' : ''} onClick={() => setCat(c)}>{c}</button>
            ))}
          </div>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Product</th><th>Category</th><th>Price</th><th>Rating</th><th>Stock</th><th>Sold</th><th>Active</th></tr>
            </thead>
            <tbody>
              {rows.map(p => (
                <tr key={p.id}>
                  <td>
                    <div className="cell-product">
                      <div className="thumb"><img src={asset(p.image)} alt="" /></div>
                      <div><b>{p.name}</b><div className="muted" style={{ fontSize: 12 }}>{p.code}</div></div>
                    </div>
                  </td>
                  <td>{p.category}</td>
                  <td><b>{inr(p.price)}</b></td>
                  <td><StarPicker value={p.rating} label={p.name} onChange={r => setRating(p, r)} /></td>
                  <td>{p.stock < 30 ? <span className="badge warn">{p.stock} left</span> : p.stock}</td>
                  <td className="muted">{p.sold.toLocaleString('en-IN')}</td>
                  <td><Switch on={p.active} label={`${p.name} active`} onChange={v => setActive(p, v)} /></td>
                </tr>
              ))}
            </tbody>
          </table>
          <LoadState loading={loading && !data} error={error} onRetry={reload} empty={!!data && rows.length === 0 && 'No products found.'} />
        </div>
      </div>
    </>
  );
}
