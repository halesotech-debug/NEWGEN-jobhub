import { useLocation, useNavigate } from 'react-router-dom';

function extractYouTubeId(url) {
  if (!url) return null;
  const patterns = [
    /youtu\.be\/([A-Za-z0-9_-]{11})/,
    /youtube\.com\/watch\?v=([A-Za-z0-9_-]{11})/,
    /youtube\.com\/embed\/([A-Za-z0-9_-]{11})/,
  ];
  for (const p of patterns) {
    const m = url.match(p);
    if (m) return m[1];
  }
  return null;
}

export default function VideoPlayer() {
  const location = useLocation();
  const navigate = useNavigate();
  const state = location.state || {};

  const {
    url,
    topicName = 'Video',
    topicCode = '',
    priority = '',
    fallbackUsed = false,
    lang = 'EN',
    trackCode = '',
  } = state;

  const videoId = extractYouTubeId(url);
  const embedUrl = videoId
    ? `https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0`
    : null;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <button
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-violet-600 mb-6"
      >
        ← Back
      </button>

      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
        <div className="mb-4">
          <div className="flex items-center gap-2 mb-2">
            {topicCode && <span className="text-xs font-mono text-slate-500">{topicCode}</span>}
            {priority && (
              <span className="text-xs px-2 py-0.5 rounded-full bg-violet-50 text-violet-700 border border-violet-200 font-bold">
                {priority}
              </span>
            )}
            {trackCode && <span className="text-xs text-slate-400">• {trackCode}</span>}
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900">{topicName}</h1>
          {fallbackUsed && (
            <p className="text-sm text-amber-700 mt-1">ℹ️ Tamil unavailable — playing English</p>
          )}
        </div>

        {embedUrl ? (
          <div className="aspect-video w-full mb-4 rounded-xl overflow-hidden bg-black shadow">
            <iframe
              src={embedUrl}
              title={topicName}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className="w-full h-full"
            />
          </div>
        ) : (
          <div className="aspect-video w-full mb-4 rounded-xl bg-slate-100 flex items-center justify-center text-slate-500">
            Video URL could not be parsed
          </div>
        )}

        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full">
            ✓ Free / Unlocked
          </span>
          <button
            onClick={() => navigate(-1)}
            className="px-5 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-sm font-bold"
          >
            Mark as Completed & Next
          </button>
        </div>
      </div>
    </div>
  );
}