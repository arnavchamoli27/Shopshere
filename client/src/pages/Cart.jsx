import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { money } from '../utils/format.js';

export default function Cart() {
  const { items, subtotal, setQty, remove } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const shipping = subtotal === 0 || subtotal >= 100 ? 0 : 9.99;

  if (items.length === 0) {
    return (
      <div className="panel py-16 text-center">
        <h1 className="text-2xl font-bold">Your cart is empty</h1>
        <p className="mt-1 text-ink/60">Add something you like and it will show up here.</p>
        <Link to="/" className="btn-primary mt-5">Browse products</Link>
      </div>
    );
  }

  return (
    <div>
      <h1 className="mb-6 text-3xl font-extrabold">Your cart</h1>
      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <ul className="space-y-3">
          {items.map(({ product, qty }) => (
            <li key={product._id} className="panel flex gap-4">
              <img src={product.image} alt="" className="h-24 w-24 rounded-xl object-cover" />
              <div className="flex flex-1 flex-col">
                <Link to={`/product/${product._id}`} className="font-display font-bold hover:text-cobalt">{product.name}</Link>
                <span className="text-sm text-ink/60">{money(product.price)} each</span>
                <div className="mt-auto flex items-center justify-between pt-2">
                  <div className="flex items-center gap-2">
                    <button className="btn-ghost !px-3 !py-1" onClick={() => setQty(product._id, qty - 1)} disabled={qty <= 1} aria-label="Decrease quantity">−</button>
                    <span className="w-6 text-center font-bold" aria-live="polite">{qty}</span>
                    <button className="btn-ghost !px-3 !py-1" onClick={() => setQty(product._id, qty + 1)} disabled={qty >= product.stock} aria-label="Increase quantity">+</button>
                  </div>
                  <button className="text-sm font-bold text-bad" onClick={() => remove(product._id)}>Remove</button>
                </div>
              </div>
              <span className="font-extrabold">{money(product.price * qty)}</span>
            </li>
          ))}
        </ul>

        <aside className="panel h-fit space-y-3">
          <h2 className="text-lg font-bold">Order summary</h2>
          <Row label="Subtotal" value={money(subtotal)} />
          <Row label="Shipping" value={shipping === 0 ? 'Free' : money(shipping)} />
          {shipping > 0 && <p className="text-xs text-ink/60">Add {money(100 - subtotal)} more for free shipping.</p>}
          <div className="border-t border-line pt-3"><Row label="Total" value={money(subtotal + shipping)} bold /></div>
          <button className="btn-primary w-full" onClick={() => navigate(user ? '/checkout' : '/login', { state: { from: '/checkout' } })}>
            {user ? 'Continue to checkout' : 'Sign in to check out'}
          </button>
        </aside>
      </div>
    </div>
  );
}

function Row({ label, value, bold }) {
  return (
    <div className={`flex justify-between ${bold ? 'text-lg font-extrabold' : 'text-sm'}`}>
      <span>{label}</span>
      <span>{value}</span>
    </div>
  );
}
