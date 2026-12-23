import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import axiosClient from '../api/axiosClient';

export default function VerifyOtp() {
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState(location.state?.email || '');
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!email) {
      const stored = localStorage.getItem('pendingEmail');
      if (stored) setEmail(stored);
    }
  }, [email]);

  const handleVerify = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setMessage('');
    try {
      const res = await axiosClient.post('/auth/verify-otp', { email, otp });
      const token = res.data?.token || res.data?.accessToken;
      if (token) {
        localStorage.setItem('token', token);
        localStorage.setItem('role', (res.data?.role || 'HR').toUpperCase());
        localStorage.setItem('email', email);
        navigate('/manage-applicants');
      } else {
        setMessage('Verified! Redirecting to login…');
        setTimeout(() => navigate('/login'), 1200);
      }
    } catch (err) {
      console.error('OTP verify failed', err);
      setError(err.response?.data?.message || err.response?.data || 'Invalid OTP. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (!email) {
      setError('Enter your email first');
      return;
    }
    setResending(true);
    setError('');
    setMessage('');
    try {
      await axiosClient.post('/auth/send-otp', { email });
      setMessage('OTP sent successfully. Check your email or the backend console.');
    } catch (err) {
      console.error('Resend OTP failed', err);
      setError('Could not resend OTP. Please try again.');
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-6">
      <div className="w-full max-w-md bg-white border border-slate-200 rounded-3xl shadow-lg p-8">
        <div className="text-center mb-6">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-violet-100 text-violet-700 flex items-center justify-center text-2xl mb-4">
            ✉️
          </div>
          <h2 className="text-2xl font-extrabold text-slate-900">Verify your email</h2>
          <p className="text-sm text-slate-500 mt-1">
            We sent a 6-digit OTP to your email. Enter it below to continue.
          </p>
        </div>

        {message && (
          <div className="mb-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm">
            {message}
          </div>
        )}
        {error && (
          <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleVerify} className="space-y-4">
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-1.5">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full px-4 py-3 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500"
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-slate-700 mb-1.5">OTP Code</label>
            <input
              type="text"
              required
              maxLength={6}
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
              placeholder="123456"
              className="w-full px-4 py-3 text-center text-xl tracking-[0.5em] font-extrabold border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-violet-600 hover:bg-violet-700 text-white font-bold py-3 rounded-xl text-sm transition shadow-md disabled:opacity-60"
          >
            {loading ? 'Verifying…' : 'Verify OTP →'}
          </button>
        </form>

        <div className="mt-5 text-center">
          <button
            type="button"
            onClick={handleResend}
            disabled={resending}
            className="text-xs font-bold text-violet-600 hover:underline disabled:opacity-50"
          >
            {resending ? 'Sending…' : 'Didn’t receive the OTP? Resend'}
          </button>
        </div>

        <p className="mt-6 text-sm text-slate-600 text-center">
          Back to{' '}
          <Link to="/login" className="font-bold text-violet-600 hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}