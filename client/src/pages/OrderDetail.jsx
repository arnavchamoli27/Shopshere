import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import toast from 'react-hot-toast';
import api, { errorMessage } from '../utils/api.js';
import Spinner from '../components/Spinner.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import { money, shortDate } from '../utils/format.js';

export default function OrderDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const [order, setOrder] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get(`/orders/${id}`).then(({ data }) => setOrder(data)).catch((e) => setError(errorMessage(e)));
  }, [id]);

  const cancel = async () => {
    if (!window.confirm('Cancel this order?')) return;
    try {
      const { data } = await api.put(`/orders/${id}/cancel`);
      setOrder({ ...order, ...data });
      toast.success('Order cancelled');
    } catch (e) {
      toast.error(errorMessage(e));
    }
  };

  if (error) return <p className="panel text-center">{error}</p>;
  if (!order) return <Spinner />;
  const a = order.shippingAddress;

  return (
    <div>
      <Link to="/orders" className="mb-4 inline-block text-sm font-bold text-cobalt">← My orders</Link>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-extrabold">Order #{order._id.slice(-6).toUpperCase()}</h1>
          <p className="text-sm text-ink/60">Placed {shortDate(order.createdAt)}</p>
        </div>
        <StatusBadge status={order.status} />
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <ul className="panel divide-y divide-line !p-0">
          {order.items.map((i) => (
            <li key={i.product} className="flex items-center gap-4 p-4">
              <img src={i.image} alt="" className="h-16 w-16 rounded-xl object-cover" />
              <div className="flex-1">
                <Link to={`/product/${i.product}`} className="font-bold hover:text-cobalt">{i.name}</Link>
                <p className="text-sm text-ink/60">{money(i.price)} × {i.qty}</p>
              </div>
              <span className="font-extrabold">{money(i.price * i.qty)}</span>
            </li>
          ))}
        </ul>
        <aside className="space-y-4">
          <div className="panel space-y-1 text-sm">
            <h2 className="mb-1 text-base font-bold">Shipping to</h2>
            <p>{a.fullName}</p><p>{a.address}</p><p>{a.city}, {a.postalCode}</p><p>{a.country}</p><p>{a.phone}</p>
          </div>
          <div className="panel space-y-1 text-sm">
            <div className="flex justify-between"><span>Items</span><span>{money(order.itemsPrice)}</span></div>
            <div className="flex justify-between"><span>Shipping</span><span>{order.shippingPrice ? money(order.shippingPrice) : 'Free'}</span></div>
            <div className="flex justify-between text-lg font-extrabold"><span>Total</span><span>{money(order.totalPrice)}</span></div>
            <p className="pt-1 text-ink/60">{order.paymentMethod}</p>
          </div>
          {order.status === 'Pending' && order.user?._id === user?._id && <button className="btn-danger w-full" onClick={cancel}>Cancel order</button>}
        </aside>
      </div>
    </div>
  );
}
