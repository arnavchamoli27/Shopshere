import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api, { errorMessage } from '../../utils/api.js';
import Spinner from '../../components/Spinner.jsx';
import StatusBadge from '../../components/StatusBadge.jsx';
import { money, shortDate } from '../../utils/format.js';

const STATUSES = ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];

export default function AdminOrders() {
  const [orders, setOrders] = useState(null);
  const [filter, setFilter] = useState('');
  const [open, setOpen] = useState(null);

  useEffect(() => {
    setOrders(null);
    api.get('/orders', { params: { status: filter } }).then(({ data }) => setOrders(data));
  }, [filter]);

  const changeStatus = async (order, status) => {
    if (status === 'Cancelled' && !window.confirm('Cancel this order and return its items to stock?')) return;
    try {
      const { data } = await api.put(`/orders/${order._id}/status`, { status });
      setOrders((list) => list.map((o) => (o._id === order._id ? data : o)));
      toast.success(`Marked ${status.toLowerCase()}`);
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  return (
    <div>
      <div className="mb-4 flex flex-wrap gap-2" role="group" aria-label="Filter by status">
        {['', ...STATUSES].map((s) => (
          <button key={s || 'all'} onClick={() => setFilter(s)} aria-pressed={filter === s}
            className={`rounded-full border px-4 py-1.5 text-sm font-bold ${filter === s ? 'border-cobalt bg-cobalt text-white' : 'border-line bg-white hover:border-ink'}`}>
            {s || 'All'}
          </button>
        ))}
      </div>

      {!orders ? <Spinner /> : orders.length === 0 ? <p className="panel py-10 text-center text-ink/60">No orders match this filter.</p> : (
        <ul className="space-y-3">
          {orders.map((o) => (
            <li key={o._id} className="panel">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-bold">#{o._id.slice(-6).toUpperCase()} · {o.user?.name || 'Deleted user'}</p>
                  <p className="text-sm text-ink/60">{shortDate(o.createdAt)} · {o.user?.email}</p>
                </div>
                <div className="flex items-center gap-3">
                  <StatusBadge status={o.status} />
                  <b>{money(o.totalPrice)}</b>
                  <label className="sr-only" htmlFor={`s-${o._id}`}>Status</label>
                  <select id={`s-${o._id}`} className="input !w-36 !py-1.5" value={o.status} disabled={o.status === 'Cancelled'} onChange={(e) => changeStatus(o, e.target.value)}>
                    {STATUSES.map((s) => <option key={s}>{s}</option>)}
                  </select>
                  <button className="btn-ghost !py-1.5" onClick={() => setOpen(open === o._id ? null : o._id)} aria-expanded={open === o._id}>Details</button>
                </div>
              </div>
              {open === o._id && (
                <div className="mt-4 grid gap-4 border-t border-line pt-4 text-sm md:grid-cols-2">
                  <ul className="space-y-1">{o.items.map((i) => <li key={i.product} className="flex justify-between"><span>{i.name} × {i.qty}</span><span>{money(i.price * i.qty)}</span></li>)}</ul>
                  <div>
                    <p className="font-bold">{o.shippingAddress.fullName} · {o.shippingAddress.phone}</p>
                    <p>{o.shippingAddress.address}, {o.shippingAddress.city} {o.shippingAddress.postalCode}, {o.shippingAddress.country}</p>
                    <p className="mt-1 text-ink/60">{o.paymentMethod}</p>
                  </div>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
