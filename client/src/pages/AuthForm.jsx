import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext.jsx';
import { errorMessage } from '../utils/api.js';

export default function AuthForm({ mode }) {
  const isRegister = mode === 'register';
  const { user, login, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [busy, setBusy] = useState(false);
  const from = location.state?.from || '/';

  if (user) return <Navigate to={user.role === 'admin' && from === '/' ? '/admin' : from} replace />;

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const u = isRegister ? await register(form.name, form.email, form.password) : await login(form.email, form.password);
      toast.success(`Welcome, ${u.name.split(' ')[0]}`);
      navigate(u.role === 'admin' && from === '/' ? '/admin' : from, { replace: true });
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  return (
    <div className="mx-auto max-w-md">
      <form onSubmit={submit} className="panel space-y-4">
        <h1 className="text-2xl font-extrabold">{isRegister ? 'Create your account' : 'Sign in'}</h1>
        {isRegister && (
          <div>
            <label className="label" htmlFor="name">Name</label>
            <input id="name" className="input" required autoComplete="name" value={form.name} onChange={set('name')} />
          </div>
        )}
        <div>
          <label className="label" htmlFor="email">Email</label>
          <input id="email" type="email" className="input" required autoComplete="email" value={form.email} onChange={set('email')} />
        </div>
        <div>
          <label className="label" htmlFor="password">Password</label>
          <input id="password" type="password" className="input" required minLength={6} autoComplete={isRegister ? 'new-password' : 'current-password'} value={form.password} onChange={set('password')} />
          {isRegister && <p className="mt-1 text-xs text-ink/60">At least 6 characters.</p>}
        </div>
        <button className="btn-primary w-full" disabled={busy}>{busy ? 'Please wait…' : isRegister ? 'Create account' : 'Sign in'}</button>
        <p className="text-center text-sm">
          {isRegister ? 'Already have an account?' : 'New to ShopSphere?'}{' '}
          <Link className="font-bold text-cobalt" to={isRegister ? '/login' : '/register'} state={location.state}>
            {isRegister ? 'Sign in' : 'Create an account'}
          </Link>
        </p>
      </form>
    </div>
  );
}
