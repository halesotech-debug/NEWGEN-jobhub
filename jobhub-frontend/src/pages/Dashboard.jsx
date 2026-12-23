import { useEffect, useState, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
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

export default function Dashboard() {
  const navigate = useNavigate();

  const [profile, setProfile] = useState(null);
  const [applications, setApplications] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [savedCount, setSavedCount] = useState(0);
  const [unlockedVideos, setUnlockedVideos] = useState(0);
  const [totalRoadmapVideos, setTotalRoadmapVideos] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadAll = async () => {
      setLoading(true);

      try {
        const pRes = await axiosClient.get('/student/profile');
        setProfile(pRes.data || null);
      } catch (e) {
        console.warn('Profile load failed', e);
      }

      let apps = [];
      try {
        const aRes = await axiosClient.get('/applications/my-applications');
        apps = Array.isArray(aRes.data) ? aRes.data : [];
        setApplications(apps);
      } catch (e) {
        console.warn('Applications load failed', e);
      }

      try {
        const jRes = await axiosClient.get('/jobs?size=100');
        const list = jRes.data?.content || jRes.data || [];
        setJobs(Array.isArray(list) ? list : []);
      } catch (e) {
        console.warn('Jobs load failed', e);
      }

      try {
        const sRes = await axiosClient.get('/saved-jobs');
        setSavedCount(Array.isArray(sRes.data) ? sRes.data.length : 0);
      } catch (e) {
        try {
          const sRes2 = await axiosClient.get('/student/saved-jobs');
          setSavedCount(Array.isArray(sRes2.data) ? sRes2.data.length : 0);
        } catch (e2) {
          setSavedCount(0);
        }
      }

      // Roadmap progress across last 5 applications
      let total = 0;
      let unlocked = 0;
      try {
        const recentIds = apps.slice(0, 5).map((a) => a.jobId).filter(Boolean);
        const results = await Promise.all(
          recentIds.map((jid) =>
            axiosClient
              .get(`/learning/job/${jid}/videos?lang=EN`)
              .then((r) => r.data || [])
              .catch(() => [])
          )
        );
        results.forEach((list) => {
          total += list.length;
          unlocked += list.filter((v) => v.isFree || v.unlocked || v.price === 0).length;
        });
      } catch (e) {}
      setTotalRoadmapVideos(total);
      setUnlockedVideos(unlocked);

      setLoading(false);
    };
    loadAll();
  }, []);

  const profileCompletion = useMemo(() => {
    if (!profile) return 0;
    if (typeof profile.profileCompletion === 'number') return profile.profileCompletion;
    const fields = [
      profile.fullName || profile.name,
      profile.email,
      profile.phone || profile.mobile,
      profile.city,
      profile.education,
      profile.skills,
      profile.experience,
      profile.resumeUrl,
    ];
    const filled = fields.filter((f) => f && String(f).trim()).length;
    return Math.round((filled / fields.length) * 100);
  }, [profile]);

  const shortlistedCount = applications.filter((a) =>
    ['SHORTLISTED', 'INTERVIEW_SCHEDULED', 'SELECTED'].includes((a.status || '').toUpperCase())
  ).length;

  const recentApps = useMemo(() => {
    return [...applications]
      .sort((a, b) => (b.appliedAt || '').localeCompare(a.appliedAt || ''))
      .slice(0, 5);
  }, [applications]);

  const recommendedJobs = useMemo(() => {
    if (jobs.length === 0) return [];
    const skills = (profile?.skills || '')
      .toLowerCase()
      .split(/[,;]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    if (skills.length === 0) return jobs.slice(0, 4);
    const scored = jobs.map((j) => {
      const text = `${j.title || ''} ${j.requiredSkills || ''}`.toLowerCase();
      const score = skills.filter((sk) => text.includes(sk)).length;
      return { j, score };
    });
    scored.sort((a, b) => b.score - a.score || (b.j.id || 0) - (a.j.id || 0));
    return scored.slice(0, 4).map((x) => x.j);
  }, [jobs, profile]);

  const studentName = profile?.fullName || profile?.name || 'Student';
  const studentEmail = profile?.email || '';

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="h-40 rounded-2xl bg-slate-100 animate-pulse mb-6" />
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-28 rounded-2xl bg-slate-100 animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* HERO WELCOME */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-violet-600 via-indigo-700 to-slate-900 text-white p-6 md:p-8 mb-8 shadow-lg">
        <div
          className="absolute inset-0 opacity-25 pointer-events-none"
          style={{ backgroundImage: 'radial-gradient(circle at 80% 20%, rgba(139,92,246,0.6), transparent 40%)' }}
        />
        <div className="relative flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider bg-white/15 px-3 py-1 rounded-full">
              Student Dashboard
            </span>
            <h1 className="text-2xl md:text-3xl font-extrabold mt-3">
              Welcome back, {studentName.split(' ')[0]} 👋
            </h1>
            <p className="text-violet-100 text-sm mt-1">
              {studentEmail ? `Signed in as ${studentEmail}` : 'Track your applications, learning progress & more.'}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link to="/jobs" className="bg-white text-violet-700 hover:bg-violet-50 font-bold px-5 py-2.5 rounded-xl text-sm transition shadow-sm">
              🔍 Browse Jobs
            </Link>
            <Link to="/learning" className="bg-white/10 border border-white/25 hover:bg-white/20 text-white font-bold px-5 py-2.5 rounded-xl text-sm transition">
              📚 Learning Hub
            </Link>
          </div>
        </div>
      </div>

      {/* KPI STAT CARDS */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard icon="📊" label="Profile Completion" value={`${profileCompletion}%`} sub={profileCompletion >= 80 ? 'Great!' : 'Complete to boost visibility'} iconBg="bg-violet-100 text-violet-700" progress={profileCompletion} />
        <StatCard icon="📨" label="Applications" value={applications.length} sub={`${recentApps.length} recent`} iconBg="bg-indigo-100 text-indigo-700" />
        <StatCard icon="⭐" label="Shortlisted / Interview" value={shortlistedCount} sub="Keep going!" iconBg="bg-emerald-100 text-emerald-700" />
        <StatCard icon="🔖" label="Saved Jobs" value={savedCount} sub="Bookmarked roles" iconBg="bg-amber-100 text-amber-700" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {/* Profile Strength */}
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
          <div className="flex items-start justify-between mb-4">
            <div>
              <h2 className="text-lg font-extrabold text-slate-900">Profile Strength</h2>
              <p className="text-xs text-slate-500">A complete profile gets 3× more views from HR</p>
            </div>
            <Link to="/profile" className="text-xs font-bold text-violet-600 hover:underline">Edit Profile →</Link>
          </div>

          <div className="mb-5">
            <div className="flex justify-between items-center mb-1.5">
              <span className="text-xs font-bold text-slate-600">Completion</span>
              <span className="text-xs font-extrabold text-violet-600">{profileCompletion}%</span>
            </div>
            <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
              <div className="h-full bg-gradient-to-r from-violet-500 to-indigo-600 rounded-full transition-all" style={{ width: `${profileCompletion}%` }} />
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-2 mb-5">
            {[
              { ok: !!(profile?.fullName || profile?.name), label: 'Name' },
              { ok: !!profile?.phone || !!profile?.mobile, label: 'Phone' },
              { ok: !!profile?.city, label: 'City' },
              { ok: !!profile?.education, label: 'Education' },
              { ok: !!profile?.skills, label: 'Skills' },
              { ok: !!profile?.resumeUrl, label: 'Resume' },
            ].map((item) => (
              <div key={item.label} className={`flex items-center gap-2 text-xs font-semibold px-2.5 py-1.5 rounded-lg border ${item.ok ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-slate-50 text-slate-500 border-slate-200'}`}>
                <span>{item.ok ? '✓' : '○'}</span> {item.label}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <QuickAction to="/profile" icon="👤" label="Profile" />
            <QuickAction to="/jobs" icon="🔍" label="Jobs" />
            <QuickAction to="/my-applications" icon="📄" label="Applications" />
            <QuickAction to="/learning" icon="📚" label="Learning" />
          </div>
        </div>

        {/* Learning Progress + Premium */}
        <div className="space-y-4">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
            <h2 className="text-lg font-extrabold text-slate-900">Learning Progress</h2>
            <p className="text-xs text-slate-500 mb-4">From your recent job roadmaps</p>
            <div className="flex items-end justify-between mb-2">
              <span className="text-3xl font-extrabold text-violet-600">{unlockedVideos}</span>
              <span className="text-xs text-slate-500">/ {totalRoadmapVideos} videos unlocked</span>
            </div>
            <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden mb-4">
              <div className="h-full bg-gradient-to-r from-emerald-500 to-teal-500 rounded-full" style={{ width: totalRoadmapVideos ? `${Math.round((unlockedVideos / totalRoadmapVideos) * 100)}%` : '0%' }} />
            </div>
            <Link to="/learning" className="block text-center text-xs font-bold bg-slate-900 hover:bg-slate-800 text-white py-2.5 rounded-xl transition">
              Continue Learning →
            </Link>
          </div>

          <div className="relative overflow-hidden bg-gradient-to-br from-amber-500 to-orange-600 rounded-2xl p-5 text-white shadow-md">
            <div className="absolute inset-0 opacity-20 pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle at 80% 20%, #fff, transparent 40%)' }} />
            <div className="relative">
              <span className="text-[10px] font-bold uppercase bg-white/25 px-2 py-0.5 rounded-full">Premium</span>
              <h3 className="font-extrabold mt-2 text-lg">Unlock HR contacts</h3>
              <p className="text-xs text-amber-50 mt-1">Upgrade for ₹299 to see HR emails & phone numbers on every application.</p>
              <Link to="/premium" className="inline-block mt-3 bg-white text-amber-700 font-bold px-4 py-2 rounded-xl text-xs hover:bg-amber-50 transition">
                Upgrade Now →
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* RECENT APPLICATIONS */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm mb-8">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900">Recent Applications</h2>
            <p className="text-xs text-slate-500">Your latest 5 job applications</p>
          </div>
          <Link to="/my-applications" className="text-xs font-bold text-violet-600 hover:underline">View all →</Link>
        </div>

        {recentApps.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-4xl mb-2">📭</p>
            <p className="text-sm font-semibold text-slate-700">No applications yet</p>
            <p className="text-xs text-slate-500 mt-1">Start applying to jobs to see them here.</p>
            <Link to="/jobs" className="inline-block mt-4 bg-violet-600 hover:bg-violet-700 text-white font-bold px-4 py-2 rounded-xl text-xs">
              Browse Jobs →
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-slate-500 uppercase tracking-wider border-b border-slate-100">
                  <th className="py-2 pr-4">Job</th>
                  <th className="py-2 pr-4">Status</th>
                  <th className="py-2 pr-4">Applied</th>
                  <th className="py-2">Action</th>
                </tr>
              </thead>
              <tbody>
                {recentApps.map((a) => (
                  <tr key={a.id || a.applicationId} className="border-b border-slate-50 last:border-0">
                    <td className="py-3 pr-4">
                      <p className="font-bold text-slate-800">{a.jobTitle || `Job #${a.jobId}`}</p>
                      <p className="text-xs text-slate-500">{a.companyName || 'Company'} · {a.location || ''}</p>
                    </td>
                    <td className="py-3 pr-4">
                      <span className={`inline-block text-[10px] font-bold uppercase px-2.5 py-1 rounded-full border ${STATUS_STYLES[(a.status || '').toUpperCase()] || STATUS_STYLES.APPLIED}`}>
                        {(a.status || 'APPLIED').replace('_', ' ')}
                      </span>
                    </td>
                    <td className="py-3 pr-4 text-xs text-slate-500">
                      {a.appliedAt ? new Date(a.appliedAt).toLocaleDateString() : '—'}
                    </td>
                    <td className="py-3">
                      <button onClick={() => navigate(`/jobs/${a.jobId}`)} className="text-xs font-bold text-violet-600 hover:underline">
                        View Job →
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* RECOMMENDED JOBS */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900">Recommended for You</h2>
            <p className="text-xs text-slate-500">Based on your skills and profile</p>
          </div>
          <Link to="/jobs" className="text-xs font-bold text-violet-600 hover:underline">See all jobs →</Link>
        </div>

        {recommendedJobs.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center">
            <p className="text-3xl mb-2">🎯</p>
            <p className="text-sm font-semibold text-slate-700">No jobs available right now</p>
            <p className="text-xs text-slate-500 mt-1">Add skills to your profile for better recommendations.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {recommendedJobs.map((j) => (
              <Link key={j.id} to={`/jobs/${j.id}`} className="group bg-white border border-slate-200 rounded-2xl p-5 hover:border-violet-400 hover:shadow-md transition flex flex-col">
                <div className="flex items-start justify-between mb-3">
                  <div className="w-10 h-10 rounded-xl bg-violet-50 text-violet-700 font-extrabold flex items-center justify-center text-xs">
                    {(j.companyName || j.company?.name || j.title || 'JH').slice(0, 2).toUpperCase()}
                  </div>
                  {j.jobType && (
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">{j.jobType}</span>
                  )}
                </div>
                <h3 className="font-bold text-slate-900 group-hover:text-violet-600 transition line-clamp-1">{j.title}</h3>
                <p className="text-xs text-slate-500 mt-1">{j.companyName || j.company?.name || 'Company'}</p>
                <p className="text-xs text-slate-400 mt-0.5">{j.location || 'Location'}</p>
                <div className="mt-auto pt-3 border-t border-slate-100 flex items-center justify-between mt-3">
                  <span className="text-xs font-bold text-emerald-700">{j.salaryRange || '—'}</span>
                  <span className="text-xs font-bold text-violet-600 group-hover:translate-x-0.5 transition">View →</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function StatCard({ icon, label, value, sub, iconBg, progress }) {
  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg ${iconBg} mb-2`}>{icon}</div>
      <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{label}</p>
      <p className="text-2xl font-extrabold text-slate-900 mt-0.5">{value}</p>
      <p className="text-[11px] text-slate-500 mt-1">{sub}</p>
      {typeof progress === 'number' && (
        <div className="w-full h-1.5 bg-slate-100 rounded-full mt-2 overflow-hidden">
          <div className="h-full bg-violet-600 rounded-full" style={{ width: `${Math.min(progress, 100)}%` }} />
        </div>
      )}
    </div>
  );
}

function QuickAction({ to, icon, label }) {
  return (
    <Link to={to} className="flex flex-col items-center gap-1.5 bg-slate-50 hover:bg-violet-50 border border-slate-200 hover:border-violet-300 rounded-xl py-3 px-2 transition group">
      <span className="text-xl group-hover:scale-110 transition">{icon}</span>
      <span className="text-[11px] font-bold text-slate-700 group-hover:text-violet-700">{label}</span>
    </Link>
  );
}