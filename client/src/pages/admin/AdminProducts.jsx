import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api, { errorMessage } from '../../utils/api.js';
import Spinner from '../../components/Spinner.jsx';
import { money } from '../../utils/format.js';

const EMPTY = { name: '', description: '', price: '', category: '', image: '', stock: '' };

export default function AdminProducts() {
  const [products, setProducts] = useState(null);
  const [editing, setEditing] = useState(null); // null = closed, {} = new, {_id} = edit
  const [form, setForm] = useState(EMPTY);
  const [busy, setBusy] = useState(false);

  const load = () => api.get('/products', { params: { limit: 100 } }).then(({ data }) => setProducts(data.products));
  useEffect(() => { load(); }, []);

  const open = (p) => {
    setEditing(p || {});
    setForm(p ? { name: p.name, description: p.description, price: p.price, category: p.category, image: p.image, stock: p.stock } : EMPTY);
  };

  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    const body = { ...form, price: Number(form.price), stock: Number(form.stock) };
    try {
      if (editing._id) await api.put(`/products/${editing._id}`, body);
      else await api.post('/products', body);
      toast.success(editing._id ? 'Product saved' : 'Product added');
      setEditing(null);
      load();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const setStock = async (p, stock) => {
    if (stock < 0 || Number.isNaN(stock)) return;
    try {
      await api.put(`/products/${p._id}`, { stock });
      setProducts((list) => list.map((x) => (x._id === p._id ? { ...x, stock } : x)));
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  const remove = async (p) => {
    if (!window.confirm(`Delete “${p.name}”? This cannot be undone.`)) return;
    try {
      await api.delete(`/products/${p._id}`);
      toast.success('Product deleted');
      load();
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  if (!products) return <Spinner />;
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <p className="text-sm text-ink/60">{products.length} products</p>
        <button className="btn-primary" onClick={() => open(null)}>Add product</button>
      </div>

      <div className="panel overflow-x-auto !p-0">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="border-b border-line bg-mist">
            <tr><th className="p-3">Product</th><th className="p-3">Category</th><th className="p-3">Price</th><th className="p-3">Stock</th><th className="p-3"><span className="sr-only">Actions</span></th></tr>
          </thead>
          <tbody className="divide-y divide-line">
            {products.map((p) => (
              <tr key={p._id}>
                <td className="p-3">
                  <div className="flex items-center gap-3"><img src={p.image} alt="" className="h-10 w-10 rounded-lg object-cover" /><span className="font-bold">{p.name}</span></div>
                </td>
                <td className="p-3">{p.category}</td>
                <td className="p-3">{money(p.price)}</td>
                <td className="p-3">
                  <div className="flex items-center gap-1">
                    <button className="btn-ghost !px-2.5 !py-0.5" onClick={() => setStock(p, p.stock - 1)} aria-label={`Decrease stock of ${p.name}`}>−</button>
                    <span className={`w-10 text-center font-bold ${p.stock <= 5 ? 'text-bad' : ''}`}>{p.stock}</span>
                    <button className="btn-ghost !px-2.5 !py-0.5" onClick={() => setStock(p, p.stock + 1)} aria-label={`Increase stock of ${p.name}`}>+</button>
                  </div>
                </td>
                <td className="space-x-2 p-3 text-right">
                  <button className="btn-ghost !py-1" onClick={() => open(p)}>Edit</button>
                  <button className="btn-danger !py-1" onClick={() => remove(p)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {editing && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-ink/60 p-4" role="dialog" aria-modal="true" aria-label={editing._id ? 'Edit product' : 'Add product'}>
          <form onSubmit={save} className="max-h-full w-full max-w-lg space-y-3 overflow-y-auto rounded-2xl bg-white p-6">
            <h2 className="text-xl font-extrabold">{editing._id ? 'Edit product' : 'Add product'}</h2>
            <div><label className="label" htmlFor="p-name">Name</label><input id="p-name" className="input" required value={form.name} onChange={set('name')} /></div>
            <div><label className="label" htmlFor="p-desc">Description</label><textarea id="p-desc" className="input" rows={3} required value={form.description} onChange={set('description')} /></div>
            <div className="grid grid-cols-3 gap-3">
              <div><label className="label" htmlFor="p-price">Price ($)</label><input id="p-price" type="number" min="0" step="0.01" className="input" required value={form.price} onChange={set('price')} /></div>
              <div><label className="label" htmlFor="p-stock">Stock</label><input id="p-stock" type="number" min="0" step="1" className="input" required value={form.stock} onChange={set('stock')} /></div>
              <div><label className="label" htmlFor="p-cat">Category</label><input id="p-cat" className="input" required list="cats" value={form.category} onChange={set('category')} /></div>
            </div>
            <datalist id="cats">{[...new Set(products.map((p) => p.category))].map((c) => <option key={c} value={c} />)}</datalist>
            <div><label className="label" htmlFor="p-img">Image URL</label><input id="p-img" type="url" className="input" placeholder="https://…" value={form.image} onChange={set('image')} /></div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" className="btn-ghost" onClick={() => setEditing(null)}>Cancel</button>
              <button className="btn-primary" disabled={busy}>{busy ? 'Saving…' : 'Save product'}</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
