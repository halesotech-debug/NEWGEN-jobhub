import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axiosClient from '../api/axiosClient';

const PRIORITY_STYLES = {
  CORE: 'bg-blue-100 text-blue-800',
  ADDITIONAL: 'bg-amber-100 text-amber-800',
  SPECIALIZATION: 'bg-purple-100 text-purple-800',
  GENERAL: 'bg-gray-100 text-gray-700',
};

export default function CourseVideos() {
  const { code } = useParams();
  const navigate = useNavigate();
  const [lang, setLang] = useState('EN');
  const [videos, setVideos] = useState([]);
  const [interview, setInterview] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    setError('');
    Promise.all([
      axiosClient.get(`/learning/tracks/${code}/videos?lang=${lang}`),
      axiosClient.get(`/learning/interview-videos?lang=${lang}`),
    ])
      .then(([vRes, iRes]) => {
        setVideos(vRes.data || []);
        setInterview(iRes.data || []);
      })
      .catch((err) => {
        console.error('Failed to load course videos', err);
        setError('Could not load videos for this track.');
      })
      .finally(() => setLoading(false));
  }, [code, lang]);

  const openVideo = (v, idx) => {
    navigate('/learning/player', {
      state: {
        url: v.url,
        topicName: v.topicName,
        topicCode: v.topicCode,
        priority: v.priority,
        isFree: v.isFree,
        price: v.price,
        fallbackUsed: v.fallbackUsed,
        lang,
        trackCode: code,
        idx,
      },
    });
  };

  const openInterview = (v) => {
    navigate('/learning/player', {
      state: {
        url: v.url,
        topicName: v.title,
        topicCode: 'INTERVIEW',
        priority: 'GENERAL',
        isFree: true,
        price: 0,
        fallbackUsed: v.fallbackUsed,
        lang,
        trackCode: code,
        idx: -1,
      },
    });
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-6">
      <button
        onClick={() => navigate('/learning')}
        className="text-blue-600 hover:underline mb-4 inline-block"
      >
        ← Back to Tracks
      </button>

      {/* Header + Language toggle */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Track {code}</h1>
          <p className="text-sm text-gray-500">Curated videos — ordered CORE → ADDITIONAL → SPECIALIZATION</p>
        </div>
        <div className="flex gap-1 bg-gray-100 rounded-lg p-1">
          <button
            onClick={() => setLang('EN')}
            className={`px-3 py-1.5 rounded-md text-sm font-medium ${
              lang === 'EN' ? 'bg-white shadow text-blue-700' : 'text-gray-600'
            }`}
          >
            English
          </button>
          <button
            onClick={() => setLang('TA')}
            className={`px-3 py-1.5 rounded-md text-sm font-medium ${
              lang === 'TA' ? 'bg-white shadow text-blue-700' : 'text-gray-600'
            }`}
          >
            தமிழ் (Tamil)
          </button>
        </div>
      </div>

      {loading && <div className="text-center py-12 text-gray-500">Loading videos…</div>}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-4">{error}</div>
      )}

      {!loading && !error && (
        <>
          {/* Video list */}
          <div className="space-y-3 mb-10">
            {videos.length === 0 && (
              <div className="text-center py-8 text-gray-500">No videos mapped to this track yet.</div>
            )}
            {videos.map((v, idx) => (
              <div
                key={v.trackVideoId}
                className="bg-white border border-gray-200 rounded-xl p-4 flex items-start justify-between gap-3 hover:shadow-sm"
              >
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-mono text-gray-500">#{v.orderIndex}</span>
                    <span className="text-xs font-mono text-gray-400">{v.topicCode}</span>
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                        PRIORITY_STYLES[v.priority] || PRIORITY_STYLES.GENERAL
                      }`}
                    >
                      {v.priority}
                    </span>
                  </div>
                  <h3 className="font-semibold text-gray-800">{v.topicName}</h3>
                  {v.fallbackUsed && (
                    <p className="text-xs text-gray-400 mt-1">
                      Tamil not available — playing English
                    </p>
                  )}
                </div>
                <div className="flex flex-col items-end gap-2">
                  {v.isFree ? (
                    <span className="text-xs px-2 py-1 rounded-md bg-green-100 text-green-800 font-semibold">
                      Free
                    </span>
                  ) : (
                    <span className="text-xs px-2 py-1 rounded-md bg-amber-100 text-amber-800 font-semibold">
                      ₹{v.price}
                    </span>
                  )}
                  <button
                    onClick={() => openVideo(v, idx)}
                    className="px-3 py-1.5 rounded-md bg-blue-600 text-white text-sm font-medium hover:bg-blue-700"
                  >
                    {v.isFree ? 'Watch' : 'Unlock'}
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Interview Prep section */}
          <div className="border-t border-gray-200 pt-6">
            <h2 className="text-lg font-bold text-gray-800 mb-3">🎤 Interview Preparation</h2>
            <div className="space-y-2">
              {interview.map((v) => (
                <div
                  key={v.id}
                  className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 flex items-center justify-between"
                >
                  <div>
                    <h3 className="font-semibold text-emerald-900">{v.title}</h3>
                    {v.fallbackUsed && (
                      <p className="text-xs text-emerald-700">Tamil not available — playing English</p>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs px-2 py-1 rounded-md bg-green-100 text-green-800 font-semibold">
                      Free
                    </span>
                    <button
                      onClick={() => openInterview(v)}
                      className="px-3 py-1.5 rounded-md bg-emerald-600 text-white text-sm font-medium hover:bg-emerald-700"
                    >
                      Watch
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}