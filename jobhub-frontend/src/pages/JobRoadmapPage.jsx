import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axiosClient from '../api/axiosClient';

const PRIORITY_STYLES = {
  CORE: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  ADDITIONAL: 'bg-amber-50 text-amber-700 border-amber-200',
  SPECIALIZATION: 'bg-purple-50 text-purple-700 border-purple-200',
  GENERAL: 'bg-slate-100 text-slate-700 border-slate-200',
};

export default function JobRoadmapPage() {
  const { jobId } = useParams();
  const navigate = useNavigate();
  const [lang, setLang] = useState('EN');
  const [videos, setVideos] = useState([]);
  const [interview, setInterview] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      axiosClient.get(`/learning/job/${jobId}/videos?lang=${lang}`).then((r) => r.data || []).catch(() => []),
      axiosClient.get(`/learning/interview-videos?lang=${lang}`).then((r) => r.data || []).catch(() => []),
    ])
      .then(([v, i]) => {
        setVideos(Array.isArray(v) ? v : []);
        setInterview(Array.isArray(i) ? i : []);
      })
      .finally(() => setLoading(false));
  }, [jobId, lang]);

  const openPlayer = (v, idx) => {
    navigate('/learning/player', {
      state: {
        url: v.url,
        topicName: v.topicName,
        topicCode: v.topicCode,
        priority: v.priority,
        isFree: true,
        price: 0,
        fallbackUsed: v.fallbackUsed,
        lang,
        trackCode: `JOB-${jobId}`,
        idx,
      },
    });
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <button
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-violet-600 mb-6"
      >
        ← Back
      </button>

      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-violet-600">Job Roadmap</span>
          <h1 className="text-2xl font-extrabold text-slate-900 mt-1">🎓 Learning Plan for this Job</h1>
          <p className="text-xs text-slate-500 mt-1">
            Ordered CORE → ADDITIONAL → SPECIALIZATION · First video free
          </p>
        </div>
        <div className="inline-flex bg-slate-100 p-1 rounded-xl border border-slate-200">
          <button
            onClick={() => setLang('EN')}
            className={`px-4 py-1.5 rounded-lg text-xs font-bold ${
              lang === 'EN' ? 'bg-white text-violet-700 shadow-sm' : 'text-slate-600'
            }`}
          >
            English
          </button>
          <button
            onClick={() => setLang('TA')}
            className={`px-4 py-1.5 rounded-lg text-xs font-bold ${
              lang === 'TA' ? 'bg-white text-violet-700 shadow-sm' : 'text-slate-600'
            }`}
          >
            தமிழ் (Tamil)
          </button>
        </div>
      </div>

      {loading && (
        <div className="space-y-3">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-20 rounded-2xl bg-slate-100 animate-pulse" />
          ))}
        </div>
      )}

      {!loading && videos.length === 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-6 text-center">
          <p className="text-3xl mb-2">📭</p>
          <p className="font-bold text-amber-900">No videos mapped to this job yet</p>
          <p className="text-xs text-amber-700 mt-1">
            Admin may need to add skill URLs during job approval.
          </p>
        </div>
      )}

      {!loading && videos.length > 0 && (
        <div className="space-y-3 mb-8">
          {videos.map((v, idx) => {
            const unlocked = v.isFree || v.unlocked || v.price === 0;
            return (
              <div
                key={v.trackVideoId || idx}
                className="bg-white border border-slate-200 rounded-2xl p-4 flex items-center justify-between gap-4 shadow-sm hover:shadow-md transition"
              >
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-violet-50 text-violet-700 font-extrabold flex items-center justify-center text-sm">
                    {idx + 1}
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <span className="text-[11px] font-mono text-slate-400">{v.topicCode}</span>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                          PRIORITY_STYLES[v.priority] || PRIORITY_STYLES.GENERAL
                        }`}
                      >
                        {v.priority}
                      </span>
                    </div>
                    <h3 className="font-bold text-slate-800">{v.topicName}</h3>
                    {v.fallbackUsed && (
                      <p className="text-[11px] text-amber-600 mt-0.5">
                        Tamil not available — playing English
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span
                    className={`text-xs font-bold px-2.5 py-1 rounded-lg border ${
                      unlocked
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : 'bg-amber-50 text-amber-800 border-amber-200'
                    }`}
                  >
                    {unlocked ? 'Free / Unlocked' : `₹${v.price}`}
                  </span>
                  <button
                    onClick={() => openPlayer(v, idx)}
                    className="px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-xs font-bold transition"
                  >
                    {unlocked ? '▶ Watch' : 'Unlock & Watch'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {!loading && interview.length > 0 && (
        <div className="bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-200 rounded-2xl p-6">
          <h2 className="text-lg font-extrabold text-emerald-950 mb-1">🎤 Interview Preparation</h2>
          <p className="text-xs text-emerald-700 mb-4">Always free for learners</p>
          <div className="space-y-2">
            {interview.map((v) => (
              <div
                key={v.id}
                className="bg-white border border-emerald-200 rounded-xl p-4 flex items-center justify-between"
              >
                <h3 className="font-bold text-slate-800">{v.title}</h3>
                <button
                  onClick={() =>
                    navigate('/learning/player', {
                      state: {
                        ...v,
                        topicName: v.title,
                        topicCode: 'INTERVIEW',
                        priority: 'GENERAL',
                        isFree: true,
                        price: 0,
                        lang,
                        trackCode: `JOB-${jobId}`,
                        idx: -1,
                      },
                    })
                  }
                  className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold"
                >
                  ▶ Watch Free
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}