import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axiosClient from '../api/axiosClient';

export default function Register() {
  const navigate = useNavigate();

  const [role, setRole] = useState('STUDENT');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const payload = {
        fullName,
        name: fullName,
        email,
        password,
        role,
      };
      if (role === 'HR') {
        payload.companyName = companyName;
      }
      const res = await axiosClient.post('/auth/register', payload);

      // HR requires OTP verification
      if (role === 'HR') {
        // go to OTP screen
        navigate('/verify-otp', { state: { email } });
        return;
      }

      // Student usually can login right away OR go to login
      const token = res.data?.token || res.data?.accessToken;
      if (token) {
        localStorage.setItem('token', token);
        localStorage.setItem('role', (res.data?.role || role).toUpperCase());
        localStorage.setItem('email', email);
        navigate('/dashboard');
      } else {
        navigate('/login');
      }
    } catch (err) {
      console.error('Registration failed', err);
      const msg =
        err.response?.data?.message ||
        err.response?.data ||
        'Registration failed. Please check your details and try again.';
      setError(typeof msg === 'string' ? msg : JSON.stringify(msg));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-slate-50">
      {/* LEFT: Marketing */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden bg-gradient-to-br from-slate-950 via-slate-900 to-violet-950 text-white p-12 flex-col justify-between">
        <div
          className="absolute inset-0 opacity-40 pointer-events-none"
          style={{
            backgroundImage:
              'radial-gradient(circle at 25% 25%, rgba(139,92,246,0.5), transparent 45%), radial-gradient(circle at 80% 85%, rgba(59,130,246,0.35), transparent 45%)',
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
              Join Free Today
            </span>
            <h1 className="mt-6 text-4xl font-extrabold leading-tight">
              Your career journey
              <span className="block bg-gradient-to-r from-violet-300 to-indigo-200 bg-clip-text text-transparent">
                starts here.
              </span>
            </h1>
            <p className="mt-4 text-slate-300 text-sm max-w-md">
              Create a free account as a student or employer and get instant access to jobs, learning roadmaps, and hiring tools.
            </p>
          </div>
        </div>

        <div className="relative grid grid-cols-2 gap-3">
          {[
            { k: '120+', v: 'Role Tracks' },
            { k: '144+', v: 'Skill Videos' },
            { k: 'EN/TA', v: 'Bilingual' },
            { k: '100%', v: 'Free for Students' },
          ].map((s) => (
            <div key={s.v} className="bg-white/10 border border-white/15 rounded-xl p-3 backdrop-blur">
              <p className="text-lg font-extrabold text-violet-300">{s.k}</p>
              <p className="text-[11px] text-slate-300">{s.v}</p>
            </div>
          ))}
        </div>
      </div>

      {/* RIGHT: Register form */}
      <div className="flex-1 flex items-center justify-center p-6 md:p-12">
        <div className="w-full max-w-md">
          <Link to="/" className="lg:hidden flex items-center justify-center gap-2 mb-8">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-600 to-indigo-700 flex items-center justify-center text-white font-extrabold text-sm">
              JH
            </div>
            <span className="text-xl font-extrabold text-slate-900">
              Job<span className="text-violet-600">Hub</span>
            </span>
          </Link>

          <h2 className="text-3xl font-extrabold text-slate-900">Create your account</h2>
          <p className="text-sm text-slate-500 mt-1">Free forever for students</p>

          {error && (
            <div className="mt-5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm font-medium">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-7 space-y-4">
            {/* Role selector */}
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">I am a</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setRole('STUDENT')}
                  className={`p-3 rounded-xl border text-sm font-bold transition text-left ${
                    role === 'STUDENT'
                      ? 'bg-violet-50 border-violet-400 text-violet-700'
                      : 'bg-white border-slate-200 text-slate-700 hover:border-violet-300'
                  }`}
                >
                  👤 Student
                  <p className="text-[10px] font-normal text-slate-500 mt-0.5">Find jobs & learn</p>
                </button>
                <button
                  type="button"
                  onClick={() => setRole('HR')}
                  className={`p-3 rounded-xl border text-sm font-bold transition text-left ${
                    role === 'HR'
                      ? 'bg-violet-50 border-violet-400 text-violet-700'
                      : 'bg-white border-slate-200 text-slate-700 hover:border-violet-300'
                  }`}
                >
                  🏢 Employer / HR
                  <p className="text-[10px] font-normal text-slate-500 mt-0.5">Post jobs & hire</p>
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1.5">Full Name</label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Arjun Mehta"
                className="w-full px-4 py-3 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500 bg-white"
              />
            </div>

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

            {role === 'HR' && (
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1.5">Company Name</label>
                <input
                  type="text"
                  required
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder="Haleso Tech"
                  className="w-full px-4 py-3 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500 bg-white"
                />
              </div>
            )}

            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1.5">Password</label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 6 characters"
                className="w-full px-4 py-3 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500 bg-white"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-violet-600 hover:bg-violet-700 text-white font-bold py-3 rounded-xl text-sm transition shadow-md disabled:opacity-60"
            >
              {loading ? 'Creating account…' : role === 'HR' ? 'Continue to Verify OTP →' : 'Create Free Account →'}
            </button>
          </form>

          <p className="mt-6 text-sm text-slate-600 text-center">
            Already have an account?{' '}
            <Link to="/login" className="font-bold text-violet-600 hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}