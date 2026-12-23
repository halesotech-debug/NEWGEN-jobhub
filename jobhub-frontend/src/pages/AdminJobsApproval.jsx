import { useEffect, useState } from 'react';
import axiosClient from '../api/axiosClient';

export default function AdminJobsApproval() {
  const [jobs, setJobs] = useState([]);
  const [selected, setSelected] = useState(null);
  const [skills, setSkills] = useState([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const loadJobs = () => {
    setLoading(true);
    axiosClient
      .get('/admin/jobs/pending')
      .then((r) => setJobs(Array.isArray(r.data) ? r.data : []))
      .catch((e) => {
        console.error(e);
        setError('Failed to load pending jobs.');
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadJobs();
  }, []);

  const openModal = async (job) => {
    setSelected(job);
    try {
      const res = await axiosClient.get(`/admin/jobs/${job.id}/skills`);
      setSkills(
        (res.data || []).map((s) => ({
          skillName: s.skillName,
          hasEnglishUrl: s.hasEnglishUrl,
          hasTamilUrl: s.hasTamilUrl,
          matchedFromExcel: s.matchedFromExcel,
          matchedTopicCode: s.matchedTopicCode,
          matchedTopicName: s.matchedTopicName,
          englishUrl: '',
          tamilUrl: '',
        }))
      );
    } catch (e) {
      console.error(e);
      setSkills([]);
    }
  };

  const approve = async () => {
    if (!selected) return;
    setBusy(true);
    try {
      const provided = skills
        .filter((s) => s.englishUrl.trim() || s.tamilUrl.trim())
        .map((s) => ({
          skillName: s.skillName,
          englishUrl: s.englishUrl.trim(),
          tamilUrl: s.tamilUrl.trim(),
        }));
      await axiosClient.post(`/admin/jobs/${selected.id}/approve`, {
        approved: true,
        skillUrls: provided,
      });
      setJobs(jobs.filter((j) => j.id !== selected.id));
      setSelected(null);
    } catch (e) {
      console.error(e);
      alert('Approval failed — check console');
    } finally {
      setBusy(false);
    }
  };

  const reject = async () => {
    if (!selected) return;
    const reason = prompt('Reason for rejection (optional)');
    setBusy(true);
    try {
      await axiosClient.post(`/admin/jobs/${selected.id}/approve`, {
        approved: false,
        rejectionReason: reason || '',
      });
      setJobs(jobs.filter((j) => j.id !== selected.id));
      setSelected(null);
    } catch (e) {
      console.error(e);
    } finally {
      setBusy(false);
    }
  };

  const matchedCount = skills.filter((s) => s.matchedFromExcel && (s.hasEnglishUrl || s.hasTamilUrl)).length;
  const missingCount = skills.length - matchedCount;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <span className="text-xs font-bold uppercase tracking-wider text-violet-600">Admin Portal</span>
        <h1 className="text-3xl font-extrabold text-slate-900 mt-1">Job Approvals</h1>
        <p className="text-sm text-slate-500 mt-1">
          Review pending jobs, add missing skill URLs for the Learning Hub, then approve.
        </p>
      </div>

      {error && (
        <div className="mb-6 bg-red-50 border border-red-200 text-red-700 rounded-xl p-4 text-sm">
          {error}
        </div>
      )}

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-20 rounded-2xl bg-slate-100 animate-pulse" />
          ))}
        </div>
      ) : jobs.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center">
          <p className="text-4xl mb-2">🎉</p>
          <p className="font-bold text-slate-800">All caught up</p>
          <p className="text-xs text-slate-500 mt-1">No pending jobs to approve.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {jobs.map((j) => (
            <div
              key={j.id}
              className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex flex-wrap justify-between items-center gap-3"
            >
              <div>
                <h3 className="font-extrabold text-slate-900">{j.title}</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  {j.companyName || 'Company'} · {j.location || 'Remote'}
                </p>
                <p className="text-xs text-slate-400 mt-1 line-clamp-1">{j.requiredSkills}</p>
              </div>
              <button
                onClick={() => openModal(j)}
                className="bg-violet-600 hover:bg-violet-700 text-white font-bold px-4 py-2 rounded-xl text-xs"
              >
                Review & Approve
              </button>
            </div>
          ))}
        </div>
      )}

      {selected && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-3xl w-full p-6 max-h-[85vh] overflow-y-auto shadow-2xl">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h2 className="text-xl font-extrabold text-slate-900">Approve: {selected.title}</h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Excel matched <strong>{matchedCount}</strong> · Missing URLs <strong>{missingCount}</strong>
                </p>
              </div>
              <button
                onClick={() => setSelected(null)}
                className="text-slate-400 hover:text-slate-700 text-2xl leading-none"
              >
                ×
              </button>
            </div>

            {skills.filter((s) => s.matchedFromExcel && (s.hasEnglishUrl || s.hasTamilUrl)).length > 0 && (
              <div className="mb-6">
                <h3 className="text-sm font-extrabold text-emerald-700 mb-2">
                  ✅ Matched from Excel (no action needed)
                </h3>
                <div className="space-y-2">
                  {skills
                    .filter((s) => s.matchedFromExcel && (s.hasEnglishUrl || s.hasTamilUrl))
                    .map((s, i) => (
                      <div key={i} className="bg-emerald-50 border border-emerald-200 rounded-xl p-3 text-sm">
                        <span className="font-bold text-slate-800">{s.skillName}</span>
                        {s.matchedTopicCode && (
                          <span className="text-xs text-slate-500 ml-2">
                            → {s.matchedTopicCode} {s.matchedTopicName}
                          </span>
                        )}
                        <span className="text-xs ml-2 text-emerald-700">
                          {s.hasEnglishUrl && s.hasTamilUrl
                            ? 'EN + TA'
                            : s.hasEnglishUrl
                            ? 'EN only'
                            : 'TA only'}
                        </span>
                      </div>
                    ))}
                </div>
              </div>
            )}

            {skills.filter((s) => !(s.matchedFromExcel && (s.hasEnglishUrl || s.hasTamilUrl))).length > 0 && (
              <div className="mb-6">
                <h3 className="text-sm font-extrabold text-amber-700 mb-2">
                  ⚠️ Missing from Excel — add YouTube URL(s)
                </h3>
                <div className="space-y-3">
                  {skills
                    .filter((s) => !(s.matchedFromExcel && (s.hasEnglishUrl || s.hasTamilUrl)))
                    .map((s, i) => {
                      const idx = skills.indexOf(s);
                      return (
                        <div key={i} className="border border-amber-200 bg-amber-50 rounded-xl p-3">
                          <p className="font-bold text-sm text-slate-800 mb-2">{s.skillName}</p>
                          <input
                            type="text"
                            placeholder="English YouTube URL (https://youtu.be/…)"
                            value={s.englishUrl}
                            onChange={(e) => {
                              const copy = [...skills];
                              copy[idx].englishUrl = e.target.value;
                              setSkills(copy);
                            }}
                            className="w-full mb-2 px-3 py-2 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500"
                          />
                          <input
                            type="text"
                            placeholder="Tamil YouTube URL (optional)"
                            value={s.tamilUrl}
                            onChange={(e) => {
                              const copy = [...skills];
                              copy[idx].tamilUrl = e.target.value;
                              setSkills(copy);
                            }}
                            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500"
                          />
                        </div>
                      );
                    })}
                </div>
              </div>
            )}

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                onClick={() => setSelected(null)}
                className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 text-sm font-bold"
                disabled={busy}
              >
                Cancel
              </button>
              <button
                onClick={reject}
                className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-bold"
                disabled={busy}
              >
                Reject
              </button>
              <button
                onClick={approve}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold"
                disabled={busy}
              >
                {busy ? 'Saving…' : 'Approve'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}