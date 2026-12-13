import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';

export function Logo() {
  return (
    <span className="flex items-center gap-2 font-display text-xl font-extrabold">
      <svg width="26" height="26" viewBox="0 0 64 64" aria-hidden="true">
        <circle cx="32" cy="32" r="30" fill="#2F4BFF" />
        <circle cx="32" cy="32" r="14" fill="none" stroke="#FFB703" strokeWidth="6" />
      </svg>
      ShopSphere
    </span>
  );
}

export default function Navbar() {
  const { user, isAdmin, logout } = useAuth();
  const { count } = useCart();
  const navigate = useNavigate();
  const link = ({ isActive }) => `text-sm font-bold hover:text-cobalt ${isActive ? 'text-cobalt' : ''}`;

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-white/90 backdrop-blur">
      <nav className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3" aria-label="Main">
        <Link to="/" aria-label="ShopSphere home"><Logo /></Link>
        <div className="flex items-center gap-4 sm:gap-6">
          <NavLink to="/" end className={link}>Shop</NavLink>
          {user && !isAdmin && <NavLink to="/orders" className={link}>My orders</NavLink>}
          {isAdmin && <NavLink to="/admin" className={link}>Admin</NavLink>}
          <NavLink to="/cart" className={link} aria-label={`Cart, ${count} items`}>
            Cart
            {count > 0 && <span className="ml-1.5 rounded-full bg-signal px-2 py-0.5 text-xs font-extrabold text-ink">{count}</span>}
          </NavLink>
          {user ? (
            <button
              className="btn-ghost !px-4 !py-1.5"
              onClick={() => {
                logout();
                navigate('/');
              }}
            >
              Sign out
            </button>
          ) : (
            <Link to="/login" className="btn-primary !px-4 !py-1.5">Sign in</Link>
          )}
        </div>
      </nav>
    </header>
  );
}
