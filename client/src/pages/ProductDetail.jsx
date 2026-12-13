import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../utils/api.js';
import { useCart } from '../context/CartContext.jsx';
import { money } from '../utils/format.js';
import Spinner from '../components/Spinner.jsx';

export default function ProductDetail() {
  const { id } = useParams();
  const { add } = useCart();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [qty, setQty] = useState(1);
  const [error, setError] = useState('');

  useEffect(() => {
    setProduct(null);
    api.get(`/products/${id}`).then(({ data }) => setProduct(data)).catch(() => setError('This product could not be found.'));
  }, [id]);

  if (error) return <p className="panel text-center">{error} <Link className="font-bold text-cobalt" to="/">Back to shop</Link></p>;
  if (!product) return <Spinner />;

  const out = product.stock === 0;

  return (
    <div>
      <Link to="/" className="mb-4 inline-block text-sm font-bold text-cobalt">← Back to shop</Link>
      <div className="grid gap-8 md:grid-cols-2">
        <img src={product.image} alt={product.name} className="aspect-square w-full rounded-3xl border border-line bg-white object-cover" />
        <div>
          <p className="text-sm font-medium text-ink/55">{product.category}</p>
          <h1 className="mt-1 text-3xl font-extrabold">{product.name}</h1>
          <p className="mt-3 text-3xl font-extrabold">{money(product.price)}</p>
          <p className="mt-4 max-w-prose leading-relaxed text-ink/80">{product.description}</p>
          <p className={`mt-4 text-sm font-bold ${out ? 'text-bad' : product.stock <= 5 ? 'text-[#7a5600]' : 'text-ok'}`}>
            {out ? 'Sold out' : product.stock <= 5 ? `Only ${product.stock} left` : 'In stock'}
          </p>
          {!out && (
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <label className="sr-only" htmlFor="qty">Quantity</label>
              <select id="qty" className="input !w-24" value={qty} onChange={(e) => setQty(Number(e.target.value))}>
                {Array.from({ length: Math.min(product.stock, 10) }, (_, i) => i + 1).map((n) => <option key={n}>{n}</option>)}
              </select>
              <button className="btn-primary" onClick={() => { add(product, qty); toast.success('Added to cart'); }}>Add to cart</button>
              <button className="btn-dark" onClick={() => { add(product, qty); navigate('/cart'); }}>Buy now</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
