import { useEffect, useState } from 'react';
import axiosClient from '../api/axiosClient';

export default function HRProfile() {
  const [form, setForm] = useState({
    companyName: '',
    website: '',
    address: '',
    designation: '',
    phone: '',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    axiosClient
      .get('/employer/profile')
      .then((res) => {
        const d = res.data || {};
        setForm({
          companyName: d.companyName || d.company?.name || '',
          website: d.website || d.company?.website || '',
          address: d.address || d.company?.address || '',
          designation: d.designation || '',
          phone: d.phone || d.mobile || '',
        });
      })
      .catch((e) => {
        console.warn('Profile load failed', e);
      })
      .finally(() => setLoading(false));
  }, []);

  const update = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage('');
    setError('');
    try {
      await axiosClient.put('/employer/profile', form);
      setMessage('Company profile saved successfully!');
      setTimeout(() => setMessage(''), 3000);
    } catch (err) {
      console.error('Save failed', err);
      setError(err.response?.data?.message || 'Could not save profile.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-8">
        <div className="h-64 rounded-3xl bg-slate-100 animate-pulse" />
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <span className="text-xs font-bold uppercase tracking-wider text-violet-600">HR Portal</span>
        <h1 className="text-3xl font-extrabold text-slate-900 mt-1">Company Profile</h1>
        <p className="text-sm text-slate-500 mt-1">
          Your company details appear on every job you post.
        </p>
      </div>

      {message && (
        <div className="mb-6 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-xl p-4 text-sm font-semibold">
          {message}
        </div>
      )}
      {error && (
        <div className="mb-6 bg-red-50 border border-red-200 text-red-700 rounded-xl p-4 text-sm font-semibold">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white border border-slate-200 rounded-3xl p-6 md:p-8 shadow-sm space-y-5">
        <div className="flex items-center gap-4 pb-5 border-b border-slate-100">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-violet-600 to-indigo-700 text-white font-extrabold text-2xl flex items-center justify-center shadow-md">
            {(form.companyName || 'H').slice(0, 1).toUpperCase()}
          </div>
          <div>
            <h2 className="text-lg font-extrabold text-slate-900">
              {form.companyName || 'Your Company'}
            </h2>
            <p className="text-xs text-slate-500">
              {form.designation || 'HR Professional'}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2">
            <label className="block text-xs font-bold text-slate-700 mb-1.5">Company Name *</label>
            <input
              type="text"
              required
              placeholder="Haleso Tech"
              value={form.companyName}
              onChange={(e) => update('companyName', e.target.value)}
              className="w-full px-4 py-3 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">Website</label>
            <input
              type="url"
              placeholder="https://company.com"
              value={form.website}
              onChange={(e) => update('website', e.target.value)}
              className="w-full px-4 py-3 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">Your Designation</label>
            <input
              type="text"
              placeholder="HR Manager"
              value={form.designation}
              onChange={(e) => update('designation', e.target.value)}
              className="w-full px-4 py-3 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">Phone</label>
            <input
              type="tel"
              placeholder="+91 98765 43210"
              value={form.phone}
              onChange={(e) => update('phone', e.target.value)}
              className="w-full px-4 py-3 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">Office Address</label>
            <input
              type="text"
              placeholder="Chennai, Tamil Nadu"
              value={form.address}
              onChange={(e) => update('address', e.target.value)}
              className="w-full px-4 py-3 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500"
            />
          </div>
        </div>

        <div className="pt-3">
          <button
            type="submit"
            disabled={saving}
            className="bg-violet-600 hover:bg-violet-700 text-white font-bold px-6 py-3 rounded-xl text-sm transition shadow-md disabled:opacity-60"
          >
            {saving ? 'Saving…' : 'Save Profile'}
          </button>
        </div>
      </form>
    </div>
  );
}