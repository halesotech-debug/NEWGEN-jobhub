import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axiosClient from '../api/axiosClient';

const CATEGORY_COLORS = {
  'Web Development': 'bg-blue-100 text-blue-800',
  'Software Development': 'bg-indigo-100 text-indigo-800',
  'Data Analytics': 'bg-cyan-100 text-cyan-800',
  'Data Engineering': 'bg-teal-100 text-teal-800',
  'Artificial Intelligence': 'bg-purple-100 text-purple-800',
  'Cloud & DevOps': 'bg-orange-100 text-orange-800',
  'Cybersecurity': 'bg-red-100 text-red-800',
  'Software Testing': 'bg-yellow-100 text-yellow-800',
  'Mobile Development': 'bg-pink-100 text-pink-800',
  'Other Technology': 'bg-gray-100 text-gray-800',
  'Non-IT': 'bg-emerald-100 text-emerald-800',
};

export default function LearningHub() {
  const navigate = useNavigate();
  const [tab, setTab] = useState('IT');
  const [tracks, setTracks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    setError('');
    axiosClient
      .get(`/learning/tracks?type=${tab}`)
      .then((res) => setTracks(res.data || []))
      .catch((err) => {
        console.error('Failed to load tracks', err);
        setError('Could not load tracks. Please try again.');
      })
      .finally(() => setLoading(false));
  }, [tab]);

  const filtered = tracks.filter(
    (t) =>
      t.name.toLowerCase().includes(search.toLowerCase()) ||
      t.trackCode.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-800">📚 Learning Hub</h1>
        <p className="text-gray-600 mt-1">
          Curated learning tracks from your Excel data — IT and Non-IT roles, English & Tamil videos.
        </p>
      </div>

      {/* Tabs + search */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div className="flex gap-2">
          <button
            onClick={() => setTab('IT')}
            className={`px-4 py-2 rounded-lg font-medium transition ${
              tab === 'IT' ? 'bg-blue-600 text-white shadow' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            💻 IT Roles ({tab === 'IT' ? tracks.length : '—'})
          </button>
          <button
            onClick={() => setTab('NON_IT')}
            className={`px-4 py-2 rounded-lg font-medium transition ${
              tab === 'NON_IT' ? 'bg-emerald-600 text-white shadow' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            🏢 Non-IT Roles ({tab === 'NON_IT' ? tracks.length : '—'})
          </button>
        </div>
        <input
          type="text"
          placeholder="Search by role name or code…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="border border-gray-300 rounded-lg px-3 py-2 w-full sm:w-72 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      {/* States */}
      {loading && (
        <div className="text-center py-12 text-gray-500">Loading tracks…</div>
      )}
      {!loading && error && (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-4">{error}</div>
      )}
      {!loading && !error && filtered.length === 0 && (
        <div className="text-center py-12 text-gray-500">No tracks match your search.</div>
      )}

      {/* Grid */}
      {!loading && !error && filtered.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((t) => {
            const catColor = CATEGORY_COLORS[t.category] || 'bg-gray-100 text-gray-800';
            return (
              <button
                key={t.id}
                onClick={() => navigate(`/learning/track/${t.trackCode}`)}
                className="text-left bg-white border border-gray-200 rounded-xl p-4 shadow-sm hover:shadow-md hover:border-blue-400 transition"
              >
                <div className="flex items-start justify-between mb-2">
                  <span className="text-xs font-mono font-bold text-gray-500">{t.trackCode}</span>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${catColor}`}>
                    {t.category || 'General'}
                  </span>
                </div>
                <h3 className="text-lg font-semibold text-gray-800 mb-2">{t.name}</h3>
                <div className="flex items-center gap-3 text-sm text-gray-500">
                  <span>🎬 {t.videoCount} videos</span>
                  <span>🧠 {t.skillCount} skills</span>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}