import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axiosClient from '../api/axiosClient';

export default function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await axiosClient.post('/auth/login', { email, password });
      const data = res.data;
      const token = data.token || data.accessToken || data.jwt;
      const role = (data.role || data.user?.role || '').toUpperCase();

      if (token) localStorage.setItem('token', token);
      if (role) localStorage.setItem('role', role);
      if (email) localStorage.setItem('email', email);

      // Route by role
    if (role === 'ADMIN') navigate('/admin');
    else if (role === 'HR') navigate('/hr-dashboard');
    else navigate('/dashboard');
    } catch (err) {
      console.error('Login failed', err);
      const msg = err.response?.data?.message || err.response?.data || 'Invalid credentials. Please try again.';
      setError(typeof msg === 'string' ? msg : JSON.stringify(msg));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-slate-50">
      {/* LEFT: Brand / Marketing */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden bg-gradient-to-br from-slate-950 via-slate-900 to-violet-950 text-white p-12 flex-col justify-between">
        <div
          className="absolute inset-0 opacity-40 pointer-events-none"
          style={{
            backgroundImage:
              'radial-gradient(circle at 20% 20%, rgba(139,92,246,0.55), transparent 45%), radial-gradient(circle at 80% 80%, rgba(59,130,246,0.35), transparent 45%)',
          }}
        />
        <div className="relative">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center font-extrabold text-sm">
              JH
            </div>
            <span className="text-xl font-extrabold">
              Job<span className="text-violet-400">Hub</span>
            </span>
          </Link>

          <div className="mt-16">
            <span className="text-xs font-bold uppercase tracking-wider bg-white/10 border border-white/20 px-3 py-1 rounded-full">
              NEWGEN JOBHUB
            </span>
            <h1 className="mt-6 text-4xl font-extrabold leading-tight">
              Find the right job.
              <span className="block bg-gradient-to-r from-violet-300 to-indigo-200 bg-clip-text text-transparent">
                Get shortlisted faster.
              </span>
            </h1>
            <p className="mt-4 text-slate-300 text-sm max-w-md">
              Sign in to track applications, follow your curated learning roadmap, and connect with top recruiters.
            </p>
          </div>
        </div>

        <div className="relative space-y-3">
          {[
            '120+ curated role tracks',
            'English & Tamil learning videos',
            'AI-matched career roadmaps',
            'Direct HR connections',
          ].map((f) => (
            <div key={f} className="flex items-center gap-2 text-sm text-slate-300">
              <span className="w-5 h-5 rounded-full bg-violet-500/30 border border-violet-400/40 flex items-center justify-center text-[10px] font-bold">✓</span>
              {f}
            </div>
          ))}
        </div>
      </div>

      {/* RIGHT: Login form */}
      <div className="flex-1 flex items-center justify-center p-6 md:p-12">
        <div className="w-full max-w-md">
          {/* Mobile brand */}
          <Link to="/" className="lg:hidden flex items-center justify-center gap-2 mb-8">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-600 to-indigo-700 flex items-center justify-center text-white font-extrabold text-sm">
              JH
            </div>
            <span className="text-xl font-extrabold text-slate-900">
              Job<span className="text-violet-600">Hub</span>
            </span>
          </Link>

          <h2 className="text-3xl font-extrabold text-slate-900">Welcome back 👋</h2>
          <p className="text-sm text-slate-500 mt-1">
            Sign in to your account to continue
          </p>

          {error && (
            <div className="mt-5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm font-medium">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-7 space-y-5">
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1.5">Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full px-4 py-3 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500 bg-white"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-sm font-bold text-slate-700">Password</label>
                <Link to="/forgot-password" className="text-xs font-semibold text-violet-600 hover:underline">
                  Forgot?
                </Link>
              </div>
              <div className="relative">
                <input
                  type={showPw ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-4 py-3 pr-16 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500 bg-white"
                />
                <button
                  type="button"
                  onClick={() => setShowPw(!showPw)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-500 hover:text-slate-800"
                >
                  {showPw ? 'Hide' : 'Show'}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-violet-600 hover:bg-violet-700 text-white font-bold py-3 rounded-xl text-sm transition shadow-md disabled:opacity-60"
            >
              {loading ? 'Signing in…' : 'Sign In →'}
            </button>
          </form>

          <p className="mt-6 text-sm text-slate-600 text-center">
            Don't have an account?{' '}
            <Link to="/register" className="font-bold text-violet-600 hover:underline">
              Create one free
            </Link>
          </p>

          {/* Quick test hint */}
          <div className="mt-6 p-3.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-500">
            <p className="font-bold text-slate-700 mb-1">Demo accounts</p>
            <p>👤 Student: student@jobhub.com / password123</p>
            <p>🏢 HR: info@halesotech.com / password123</p>
            <p>🛡 Admin: admin@jobhub.com / password123</p>
          </div>
        </div>
      </div>
    </div>
  );
}