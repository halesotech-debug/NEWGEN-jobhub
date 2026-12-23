import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axiosClient from '../api/axiosClient';

const STATUS_STYLES = {
  APPLIED: 'bg-slate-100 text-slate-700 border-slate-200',
  UNDER_REVIEW: 'bg-blue-50 text-blue-700 border-blue-200',
  SHORTLISTED: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  INTERVIEW_SCHEDULED: 'bg-purple-50 text-purple-700 border-purple-200',
  SELECTED: 'bg-emerald-100 text-emerald-800 border-emerald-300',
  REJECTED: 'bg-red-50 text-red-700 border-red-200',
  WITHDRAWN: 'bg-amber-50 text-amber-700 border-amber-200',
};

export default function MyApplications() {
  const [apps, setApps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [search, setSearch] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const load = () => {
    setLoading(true);
    axiosClient
      .get('/applications/my-applications')
      .then((res) => setApps(Array.isArray(res.data) ? res.data : []))
      .catch((e) => {
        console.error(e);
        setError('Could not load your applications.');
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const withdraw = async (appId) => {
    if (!window.confirm('Withdraw this application?')) return;
    try {
      await axiosClient.put(`/applications/${appId}/withdraw`);
      setMessage('Application withdrawn');
      load();
      setTimeout(() => setMessage(''), 3000);
    } catch (e) {
      console.error(e);
      setError('Failed to withdraw.');
    }
  };

  const filtered = apps.filter((a) => {
    if (statusFilter !== 'ALL' && (a.status || '').toUpperCase() !== statusFilter) return false;
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      return (
        (a.jobTitle || '').toLowerCase().includes(q) ||
        (a.companyName || '').toLowerCase().includes(q)
      );
    }
    return true;
  });

  const stats = {
    total: apps.length,
    shortlisted: apps.filter((a) =>
      ['SHORTLISTED', 'INTERVIEW_SCHEDULED', 'SELECTED'].includes((a.status || '').toUpperCase())
    ).length,
    rejected: apps.filter((a) => (a.status || '').toUpperCase() === 'REJECTED').length,
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <span className="text-xs font-bold uppercase tracking-wider text-violet-600">Student Portal</span>
        <h1 className="text-3xl font-extrabold text-slate-900 mt-1">My Applications</h1>
        <p className="text-sm text-slate-500 mt-1">
          Track status, timeline, and HR contact (for premium members).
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

      {/* KPI */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <Kpi label="Total" value={stats.total} color="bg-violet-100 text-violet-700" icon="📨" />
        <Kpi label="Shortlisted / Interview" value={stats.shortlisted} color="bg-emerald-100 text-emerald-700" icon="⭐" />
        <Kpi label="Rejected" value={stats.rejected} color="bg-red-100 text-red-700" icon="✕" />
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div className="relative">
          <input
            type="text"
            placeholder="Search job or company…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-8 pr-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500 w-64"
          />
          <span className="absolute left-2.5 top-2 text-slate-400 text-xs">🔍</span>
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="text-xs border border-slate-200 rounded-xl px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-violet-500"
        >
          <option value="ALL">All Status</option>
          <option value="APPLIED">Applied</option>
          <option value="UNDER_REVIEW">Under Review</option>
          <option value="SHORTLISTED">Shortlisted</option>
          <option value="INTERVIEW_SCHEDULED">Interview Scheduled</option>
          <option value="SELECTED">Selected</option>
          <option value="REJECTED">Rejected</option>
          <option value="WITHDRAWN">Withdrawn</option>
        </select>
      </div>

      {loading && (
        <div className="space-y-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-32 rounded-2xl bg-slate-100 animate-pulse" />
          ))}
        </div>
      )}

      {!loading && filtered.length === 0 && (
        <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center">
          <p className="text-4xl mb-2">📭</p>
          <p className="font-bold text-slate-800">No applications found</p>
          <p className="text-xs text-slate-500 mt-1">Browse jobs and apply to see them here.</p>
          <Link
            to="/jobs"
            className="inline-block mt-4 bg-violet-600 hover:bg-violet-700 text-white font-bold px-5 py-2.5 rounded-xl text-sm"
          >
            Browse Jobs →
          </Link>
        </div>
      )}

      {!loading && filtered.length > 0 && (
        <div className="space-y-4">
          {filtered.map((a) => {
            const canWithdraw = ['APPLIED', 'UNDER_REVIEW', 'SHORTLISTED'].includes(
              (a.status || '').toUpperCase()
            );
            return (
              <div
                key={a.id || a.applicationId}
                className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm hover:shadow-md transition"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <h3 className="font-extrabold text-slate-900 text-lg">
                        {a.jobTitle || `Job #${a.jobId}`}
                      </h3>
                      <span
                        className={`text-[10px] font-bold uppercase px-2.5 py-1 rounded-full border ${
                          STATUS_STYLES[(a.status || '').toUpperCase()] || STATUS_STYLES.APPLIED
                        }`}
                      >
                        {(a.status || 'APPLIED').replace('_', ' ')}
                      </span>
                    </div>
                    <p className="text-sm text-slate-600">
                      {a.companyName || 'Company'} · {a.location || 'Location'}
                    </p>
                    <p className="text-xs text-slate-500 mt-1">
                      Applied on {a.appliedAt ? new Date(a.appliedAt).toLocaleDateString() : '—'}
                    </p>

                    {/* HR Contact if premium */}
                    {a.showContact && a.hrEmail && (
                      <div className="mt-3 p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs">
                        <p className="font-bold text-amber-800 mb-1">HR Contact (Premium Unlocked)</p>
                        <p>📧 {a.hrEmail}</p>
                        {a.hrPhone && <p>📞 {a.hrPhone}</p>}
                      </div>
                    )}

                    {/* Timeline */}
                    {a.statusHistory && a.statusHistory.length > 0 && (
                      <div className="mt-4">
                        <p className="text-xs font-bold text-slate-600 mb-2">Timeline</p>
                        <div className="space-y-1.5">
                          {a.statusHistory.map((h, i) => (
                            <div key={i} className="flex items-center gap-2 text-xs">
                              <span className="w-2 h-2 rounded-full bg-violet-500" />
                              <span className="font-bold text-slate-700">{(h.status || '').replace('_', ' ')}</span>
                              <span className="text-slate-500">
                                {h.changedAt ? new Date(h.changedAt).toLocaleString() : ''}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-col gap-2">
                    <Link
                      to={`/jobs/${a.jobId}`}
                      className="text-xs font-bold text-violet-600 hover:underline"
                    >
                      View Job →
                    </Link>
                    {canWithdraw && (
                      <button
                        onClick={() => withdraw(a.id || a.applicationId)}
                        className="text-xs font-bold text-red-600 hover:underline"
                      >
                        Withdraw
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function Kpi({ label, value, color, icon }) {
  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
      <div className={`w-9 h-9 rounded-lg flex items-center justify-center text-sm ${color} mb-2`}>
        {icon}
      </div>
      <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">{label}</p>
      <p className="text-2xl font-extrabold text-slate-900 mt-0.5">{value}</p>
    </div>
  );
}