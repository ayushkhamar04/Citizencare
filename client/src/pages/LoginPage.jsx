import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { Landmark, Mail, Lock, Eye, EyeOff, LogIn } from 'lucide-react';

const ROLE_HOME = { citizen: '/citizen', officer: '/officer', admin: '/admin' };

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const user = await login(form.email, form.password);
      toast.success(`Welcome back, ${user.name.split(' ')[0]}`);
      const redirectTo = location.state?.from?.pathname || ROLE_HOME[user.role] || '/';
      navigate(redirectTo, { replace: true });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid email or password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[calc(100vh-16rem)] max-w-md flex-col justify-center px-4 py-12">
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-gov-card">
        <div className="border-b border-navy-800 bg-navy-900 px-6 py-5 text-center text-white">
          <div className="mx-auto mb-2.5 flex h-11 w-11 items-center justify-center rounded-full border border-teal-400/40 bg-navy-800">
            <Landmark className="h-5 w-5 text-teal-300" />
          </div>
          <h1 className="font-display text-lg font-extrabold uppercase tracking-wider text-white">
            User Sign In
          </h1>
          <p className="mt-0.5 text-xs text-slate-300">
            Citizens, Municipal Officers &amp; Administrators
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-6">
          <div className="space-y-1.5">
            <label htmlFor="login-email" className="form-label">Email Address</label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="login-email"
                type="email"
                required
                autoComplete="email"
                placeholder="you@example.com"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="form-input pl-9"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="login-password" className="form-label">Password</label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                required
                autoComplete="current-password"
                placeholder="Enter your password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                className="form-input pl-9 pr-10"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-navy-900"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <button type="submit" disabled={loading} className="btn-primary w-full py-2.5 text-xs uppercase tracking-wide">
            <LogIn className="h-4 w-4" />
            <span>{loading ? 'Signing in...' : 'Sign In'}</span>
          </button>

          <p className="border-t border-slate-200 pt-4 text-center text-xs text-slate-600">
            New citizen?{' '}
            <Link to="/register" className="font-bold text-teal-700 underline hover:text-teal-800">
              Create an account
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}
