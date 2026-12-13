import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../utils/api.js';
import Spinner from '../../components/Spinner.jsx';
import StatusBadge from '../../components/StatusBadge.jsx';
import { money, shortDate } from '../../utils/format.js';

export default function Dashboard() {
  const [s, setS] = useState(null);
  useEffect(() => { api.get('/admin/stats').then(({ data }) => setS(data)); }, []);
  if (!s) return <Spinner />;

  const cards = [
    ['Revenue', money(s.revenue)],
    ['Orders', s.totalOrders],
    ['Products', s.totalProducts],
    ['Customers', s.totalUsers],
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {cards.map(([label, value]) => (
          <div key={label} className="panel">
            <p className="text-sm text-ink/60">{label}</p>
            <p className="font-display text-2xl font-extrabold">{value}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="panel">
          <h2 className="mb-3 text-lg font-bold">Low stock</h2>
          {s.lowStock.length === 0 ? <p className="text-sm text-ink/60">Every product has more than {s.lowStockThreshold} in stock.</p> : (
            <ul className="divide-y divide-line">
              {s.lowStock.map((p) => (
                <li key={p._id} className="flex items-center justify-between py-2 text-sm">
                  <span>{p.name}</span>
                  <span className={`font-bold ${p.stock === 0 ? 'text-bad' : 'text-[#7a5600]'}`}>{p.stock === 0 ? 'Sold out' : `${p.stock} left`}</span>
                </li>
              ))}
            </ul>
          )}
          <Link to="/admin/products" className="mt-3 inline-block text-sm font-bold text-cobalt">Manage inventory</Link>
        </section>

        <section className="panel">
          <h2 className="mb-3 text-lg font-bold">Recent orders</h2>
          {s.recentOrders.length === 0 ? <p className="text-sm text-ink/60">No orders yet.</p> : (
            <ul className="divide-y divide-line">
              {s.recentOrders.map((o) => (
                <li key={o._id} className="flex items-center justify-between gap-2 py-2 text-sm">
                  <span>#{o._id.slice(-6).toUpperCase()} · {o.user?.name || 'Deleted user'} · {shortDate(o.createdAt)}</span>
                  <span className="flex items-center gap-3"><StatusBadge status={o.status} /><b>{money(o.totalPrice)}</b></span>
                </li>
              ))}
            </ul>
          )}
          <Link to="/admin/orders" className="mt-3 inline-block text-sm font-bold text-cobalt">All orders</Link>
        </section>
      </div>
    </div>
  );
}
