import { NavLink, Outlet } from 'react-router-dom';

export default function AdminLayout() {
  const tab = ({ isActive }) => `rounded-full px-4 py-1.5 text-sm font-bold ${isActive ? 'bg-ink text-white' : 'bg-white border border-line hover:border-ink'}`;
  return (
    <div>
      <h1 className="mb-4 text-3xl font-extrabold">Admin</h1>
      <div className="mb-6 flex gap-2" role="navigation" aria-label="Admin sections">
        <NavLink to="/admin" end className={tab}>Dashboard</NavLink>
        <NavLink to="/admin/products" className={tab}>Products & inventory</NavLink>
        <NavLink to="/admin/orders" className={tab}>Orders</NavLink>
      </div>
      <Outlet />
    </div>
  );
}
