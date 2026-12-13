import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../utils/api.js';
import Spinner from '../components/Spinner.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import { money, shortDate } from '../utils/format.js';

export default function MyOrders() {
  const [orders, setOrders] = useState(null);

  useEffect(() => {
    api.get('/orders/mine').then(({ data }) => setOrders(data)).catch(() => setOrders([]));
  }, []);

  if (!orders) return <Spinner />;

  return (
    <div>
      <h1 className="mb-6 text-3xl font-extrabold">My orders</h1>
      {orders.length === 0 ? (
        <div className="panel py-14 text-center">
          <p className="font-display text-xl font-bold">No orders yet</p>
          <Link to="/" className="btn-primary mt-4">Start shopping</Link>
        </div>
      ) : (
        <ul className="space-y-3">
          {orders.map((o) => (
            <li key={o._id}>
              <Link to={`/orders/${o._id}`} className="panel flex flex-wrap items-center justify-between gap-3 hover:border-ink">
                <div>
                  <p className="font-bold">Order #{o._id.slice(-6).toUpperCase()}</p>
                  <p className="text-sm text-ink/60">{shortDate(o.createdAt)} · {o.items.reduce((s, i) => s + i.qty, 0)} items</p>
                </div>
                <div className="flex items-center gap-4">
                  <StatusBadge status={o.status} />
                  <span className="font-extrabold">{money(o.totalPrice)}</span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
