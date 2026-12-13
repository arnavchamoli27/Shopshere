import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import api, { errorMessage } from '../utils/api.js';
import { useCart } from '../context/CartContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { money } from '../utils/format.js';

const FIELDS = [
  ['fullName', 'Full name', 'name'],
  ['phone', 'Phone', 'tel'],
  ['address', 'Street address', 'street-address'],
  ['city', 'City', 'address-level2'],
  ['postalCode', 'Postal code', 'postal-code'],
  ['country', 'Country', 'country-name'],
];

export default function Checkout() {
  const { items, subtotal, clear } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ fullName: user?.name || '', phone: '', address: '', city: '', postalCode: '', country: '' });
  const [payment, setPayment] = useState('Cash on Delivery');
  const [busy, setBusy] = useState(false);
  const shipping = subtotal >= 100 ? 0 : 9.99;

  if (items.length === 0) return <Navigate to="/cart" replace />;

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const { data } = await api.post('/orders', {
        items: items.map((i) => ({ product: i.product._id, qty: i.qty })),
        shippingAddress: form,
        paymentMethod: payment,
      });
      clear();
      toast.success('Order placed');
      navigate(`/orders/${data._id}`, { replace: true });
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <h1 className="mb-6 text-3xl font-extrabold">Checkout</h1>
      <form onSubmit={submit} className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="space-y-6">
          <fieldset className="panel grid gap-4 sm:grid-cols-2">
            <legend className="sr-only">Shipping address</legend>
            <h2 className="text-lg font-bold sm:col-span-2">Shipping address</h2>
            {FIELDS.map(([key, label, auto]) => (
              <div key={key} className={key === 'address' ? 'sm:col-span-2' : ''}>
                <label className="label" htmlFor={key}>{label}</label>
                <input id={key} className="input" required autoComplete={auto} value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} />
              </div>
            ))}
          </fieldset>

          <fieldset className="panel">
            <legend className="sr-only">Payment method</legend>
            <h2 className="mb-3 text-lg font-bold">Payment</h2>
            {['Cash on Delivery', 'Card (simulated)'].map((m) => (
              <label key={m} className="mb-2 flex cursor-pointer items-center gap-3 rounded-xl border border-line p-3 has-[:checked]:border-cobalt">
                <input type="radio" name="payment" checked={payment === m} onChange={() => setPayment(m)} />
                <span className="font-bold">{m}</span>
              </label>
            ))}
            <p className="text-xs text-ink/60">This is a demo store: no real payment is taken.</p>
          </fieldset>
        </div>

        <aside className="panel h-fit space-y-3">
          <h2 className="text-lg font-bold">Your order</h2>
          {items.map(({ product, qty }) => (
            <div key={product._id} className="flex justify-between text-sm"><span>{product.name} × {qty}</span><span>{money(product.price * qty)}</span></div>
          ))}
          <div className="flex justify-between border-t border-line pt-3 text-sm"><span>Shipping</span><span>{shipping ? money(shipping) : 'Free'}</span></div>
          <div className="flex justify-between text-lg font-extrabold"><span>Total</span><span>{money(subtotal + shipping)}</span></div>
          <button className="btn-primary w-full" disabled={busy}>{busy ? 'Placing order…' : 'Place order'}</button>
        </aside>
      </form>
    </div>
  );
}
