import { useEffect, useState, useMemo } from 'react';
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

export default function HRDashboard() {
  const [jobs, setJobs] = useState([]);
  const [applicants, setApplicants] = useState([]);
  const [quota, setQuota] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      setLoading(true);

      let myJobs = [];
      try {
        const jRes = await axiosClient.get('/jobs/my-jobs');
        myJobs = Array.isArray(jRes.data) ? jRes.data : [];
        setJobs(myJobs);
      } catch (e) {
        console.warn('HR jobs load failed', e);
      }

      try {
        const pRes = await axiosClient.get('/employer/profile');
        setProfile(pRes.data || null);
      } catch (e) {}

      try {
        const qRes = await axiosClient.get('/marketplace/hr/quota');
        setQuota(qRes.data || null);
      } catch (e) {}

      try {
        const topJobs = myJobs.slice(0, 5);
        const results = await Promise.all(
          topJobs.map((j) =>
            axiosClient
              .get(`/applications/job/${j.id}`)
              .then((r) => (Array.isArray(r.data) ? r.data : []))
              .catch(() => [])
          )
        );
        setApplicants(results.flat());
      } catch (e) {}

      setLoading(false);
    };
    load();
  }, []);

  const shortlisted = applicants.filter((a) =>
    ['SHORTLISTED', 'INTERVIEW_SCHEDULED', 'SELECTED'].includes((a.status || '').toUpperCase())
  ).length;

  const activeJobs = useMemo(
    () => jobs.filter((j) => (j.status || '').toUpperCase() !== 'CLOSED').length,
    [jobs]
  );

  const recentApplicants = useMemo(
    () => [...applicants].sort((a, b) => (b.id || 0) - (a.id || 0)).slice(0, 5),
    [applicants]
  );

  const companyName = profile?.companyName || profile?.company?.name || 'Your Company';
  const hrName = profile?.designation || profile?.fullName || 'HR';

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="h-40 rounded-3xl bg-slate-100 animate-pulse mb-6" />
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-28 rounded-2xl bg-slate-100 animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-indigo-900 to-violet-900 text-white p-6 md:p-8 mb-8 shadow-lg">
        <div
          className="absolute inset-0 opacity-25 pointer-events-none"
          style={{
            backgroundImage: 'radial-gradient(circle at 80% 20%, rgba(139,92,246,0.6), transparent 40%)',
          }}
        />
        <div className="relative flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider bg-white/15 px-3 py-1 rounded-full">
              HR Dashboard
            </span>
            <h1 className="text-2xl md:text-3xl font-extrabold mt-3">Welcome, {hrName} 👋</h1>
            <p className="text-violet-200 text-sm mt-1">
              Managing hiring for <strong>{companyName}</strong>
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              to="/post-job"
              className="bg-white text-violet-700 hover:bg-violet-50 font-bold px-5 py-2.5 rounded-xl text-sm transition shadow-sm"
            >
              + Post a Job
            </Link>
            <Link
              to="/manage-applicants"
              className="bg-white/10 border border-white/25 hover:bg-white/20 text-white font-bold px-5 py-2.5 rounded-xl text-sm transition"
            >
              Manage Applicants
            </Link>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard icon="💼" label="Active Jobs" value={activeJobs} sub={`${jobs.length} total posted`} iconBg="bg-violet-100 text-violet-700" />
        <StatCard icon="📨" label="Total Applicants" value={applicants.length} sub={`${shortlisted} shortlisted`} iconBg="bg-indigo-100 text-indigo-700" />
        <StatCard icon="⭐" label="Shortlisted / Interview" value={shortlisted} sub="Ready for next stage" iconBg="bg-emerald-100 text-emerald-700" />
        <StatCard
          icon="🔎"
          label="Marketplace Views"
          value={quota ? Math.max((quota.totalViews || 50) - (quota.viewsUsed || 0), 0) : '—'}
          sub={quota ? `of ${quota.totalViews || 50} left` : 'No quota data'}
          iconBg="bg-amber-100 text-amber-700"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
          <h2 className="text-lg font-extrabold text-slate-900 mb-4">Quick Actions</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <QuickAction to="/post-job" icon="📝" label="Post Job" />
            <QuickAction to="/manage-applicants" icon="👥" label="Applicants" />
            <QuickAction to="/marketplace" icon="🗂️" label="Marketplace" />
            <QuickAction to="/company-profile" icon="🏢" label="Profile" />
          </div>
        </div>

        <div className="bg-gradient-to-br from-amber-500 to-orange-600 text-white rounded-2xl p-5 shadow-md relative overflow-hidden">
          <div
            className="absolute inset-0 opacity-20 pointer-events-none"
            style={{ backgroundImage: 'radial-gradient(circle at 80% 20%, #fff, transparent 40%)' }}
          />
          <div className="relative">
            <span className="text-[10px] font-bold uppercase bg-white/25 px-2 py-0.5 rounded-full">
              HR Premium
            </span>
            <h3 className="font-extrabold mt-2 text-lg">Unlock 500+ candidates</h3>
            <p className="text-xs text-amber-50 mt-1">
              Buy the ₹1,999 plan for 150 extra views, 500 downloads & 5 job posts.
            </p>
            <Link
              to="/marketplace"
              className="inline-block mt-3 bg-white text-amber-700 font-bold px-4 py-2 rounded-xl text-xs hover:bg-amber-50 transition"
            >
              Upgrade Plan →
            </Link>
          </div>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm mb-8">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900">Recent Applicants</h2>
            <p className="text-xs text-slate-500">Latest candidates across your jobs</p>
          </div>
          <Link to="/manage-applicants" className="text-xs font-bold text-violet-600 hover:underline">
            View all →
          </Link>
        </div>

        {recentApplicants.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-4xl mb-2">📭</p>
            <p className="text-sm font-semibold text-slate-700">No applicants yet</p>
            <p className="text-xs text-slate-500 mt-1">Post a job to start receiving applications.</p>
            <Link
              to="/post-job"
              className="inline-block mt-4 bg-violet-600 hover:bg-violet-700 text-white font-bold px-4 py-2 rounded-xl text-xs"
            >
              + Post a Job
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-slate-500 uppercase tracking-wider border-b border-slate-100">
                  <th className="py-2 pr-4">Candidate</th>
                  <th className="py-2 pr-4">Job</th>
                  <th className="py-2 pr-4">Status</th>
                  <th className="py-2">Action</th>
                </tr>
              </thead>
              <tbody>
                {recentApplicants.map((a) => (
                  <tr key={a.id} className="border-b border-slate-50 last:border-0">
                    <td className="py-3 pr-4">
                      <p className="font-bold text-slate-800">{a.fullName || 'Candidate'}</p>
                      <p className="text-xs text-slate-500">{a.email || ''}</p>
                    </td>
                    <td className="py-3 pr-4 text-xs text-slate-600">
                      {a.jobTitle || `Job #${a.jobId}`}
                    </td>
                    <td className="py-3 pr-4">
                      <span
                        className={`inline-block text-[10px] font-bold uppercase px-2.5 py-1 rounded-full border ${
                          STATUS_STYLES[(a.status || '').toUpperCase()] || STATUS_STYLES.APPLIED
                        }`}
                      >
                        {(a.status || 'APPLIED').replace('_', ' ')}
                      </span>
                    </td>
                    <td className="py-3">
                      <Link to="/manage-applicants" className="text-xs font-bold text-violet-600 hover:underline">
                        Manage →
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-extrabold text-slate-900">My Posted Jobs</h2>
          <Link to="/post-job" className="text-xs font-bold text-violet-600 hover:underline">
            + New Job
          </Link>
        </div>

        {jobs.length === 0 ? (
          <p className="text-sm text-slate-500">No jobs posted yet.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {jobs.slice(0, 6).map((j) => (
              <Link
                key={j.id}
                to="/manage-applicants"
                className="p-4 rounded-xl border border-slate-200 hover:border-violet-300 hover:bg-slate-50 transition flex items-start justify-between gap-3"
              >
                <div>
                  <p className="font-bold text-slate-800">{j.title}</p>
                  <p className="text-xs text-slate-500">
                    📍 {j.location || 'Remote'} · {j.jobType || 'Full-time'}
                  </p>
                </div>
                <span className="text-xs font-bold text-violet-600">Manage →</span>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function StatCard({ icon, label, value, sub, iconBg }) {
  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg ${iconBg} mb-2`}>
        {icon}
      </div>
      <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{label}</p>
      <p className="text-2xl font-extrabold text-slate-900 mt-0.5">{value}</p>
      <p className="text-[11px] text-slate-500 mt-1">{sub}</p>
    </div>
  );
}

function QuickAction({ to, icon, label }) {
  return (
    <Link
      to={to}
      className="flex flex-col items-center gap-1.5 bg-slate-50 hover:bg-violet-50 border border-slate-200 hover:border-violet-300 rounded-xl py-3 px-2 transition group"
    >
      <span className="text-xl group-hover:scale-110 transition">{icon}</span>
      <span className="text-[11px] font-bold text-slate-700 group-hover:text-violet-700">{label}</span>
    </Link>
  );
}