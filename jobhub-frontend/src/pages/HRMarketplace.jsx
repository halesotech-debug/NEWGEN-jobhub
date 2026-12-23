import { useEffect, useState } from 'react';
import axiosClient from '../api/axiosClient';

const CATEGORY_STYLES = {
  IT: 'bg-violet-50 text-violet-700 border-violet-200',
  'Non-IT': 'bg-emerald-50 text-emerald-700 border-emerald-200',
};

export default function HRMarketplace() {
  const [quota, setQuota] = useState(null);
  const [candidates, setCandidates] = useState([]);
  const [saved, setSaved] = useState([]);
  const [uploadBatches, setUploadBatches] = useState([]);
  const [downloadHistory, setDownloadHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [location, setLocation] = useState('');
  const [activeTab, setActiveTab] = useState('search'); // search | saved | batches
  const [message, setMessage] = useState('');

  const flash = (msg) => {
    setMessage(msg);
    setTimeout(() => setMessage(''), 3000);
  };

  const loadAll = async () => {
    setLoading(true);
    setError('');
    try {
      const [qRes, cRes, sRes, bRes, dRes] = await Promise.all([
        axiosClient.get('/marketplace/hr/quota').catch(() => ({ data: null })),
        axiosClient.get('/marketplace/hr/candidates').catch(() => ({ data: [] })),
        axiosClient.get('/marketplace/hr/saved-candidates').catch(() => ({ data: [] })),
        axiosClient.get('/marketplace/hr/batches').catch(() => ({ data: [] })),
        axiosClient.get('/marketplace/hr/download-history').catch(() => ({ data: [] })),
      ]);
      setQuota(qRes.data || null);
      setCandidates(Array.isArray(cRes.data) ? cRes.data : []);
      setSaved(Array.isArray(sRes.data) ? sRes.data : []);
      setUploadBatches(Array.isArray(bRes.data) ? bRes.data : []);
      setDownloadHistory(Array.isArray(dRes.data) ? dRes.data : []);
    } catch (e) {
      console.error('Marketplace load failed', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleSearch = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (query.trim()) params.set('skill', query.trim());
      if (location.trim()) params.set('location', location.trim());
      const res = await axiosClient.get(`/marketplace/hr/candidates?${params.toString()}`);
      setCandidates(Array.isArray(res.data) ? res.data : []);
    } catch (e) {
      console.error('Search failed', e);
    } finally {
      setLoading(false);
    }
  };

  const handleViewCandidate = async (c) => {
    try {
      await axiosClient.post(`/marketplace/hr/candidates/${c.id}/view`);
      const qRes = await axiosClient.get('/marketplace/hr/quota').catch(() => ({ data: quota }));
      setQuota(qRes.data || quota);
      flash(`Viewed ${c.fullName || c.name}`);
    } catch (e) {
      setError('Quota exhausted — please upgrade your plan.');
    }
  };

  const handleSave = async (c) => {
    try {
      await axiosClient.post(`/marketplace/hr/saved-candidates/${c.id}`);
      const sRes = await axiosClient.get('/marketplace/hr/saved-candidates').catch(() => ({ data: [] }));
      setSaved(Array.isArray(sRes.data) ? sRes.data : []);
      flash('Candidate saved!');
    } catch (e) {
      console.error('Save candidate failed', e);
    }
  };

  const handleDownloadBatch = async (batch) => {
    try {
      const res = await axiosClient.get(`/marketplace/hr/batches/${batch.id}/download`, {
        responseType: 'blob',
      });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `batch_${batch.id}.xlsx`);
      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);
      window.URL.revokeObjectURL(url);
      const dRes = await axiosClient.get('/marketplace/hr/download-history').catch(() => ({ data: [] }));
      setDownloadHistory(Array.isArray(dRes.data) ? dRes.data : []);
      flash('Downloaded batch Excel!');
    } catch (e) {
      setError('Download failed — check quota or plan.');
    }
  };

  const handleDownloadSavedExcel = async () => {
    try {
      const res = await axiosClient.get('/marketplace/hr/export-saved', { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'saved-candidates.xlsx');
      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);
      window.URL.revokeObjectURL(url);
      flash('Saved candidates exported!');
    } catch (e) {
      setError('Export failed.');
    }
  };

  const viewsLeft = quota ? Math.max((quota.totalViews ?? 50) - (quota.viewsUsed ?? 0), 0) : '—';
  const downloadsLeft = quota ? Math.max((quota.totalDownloads ?? 200) - (quota.downloadsUsed ?? 0), 0) : '—';
  const totalViews = quota?.totalViews ?? 50;
  const totalDownloads = quota?.totalDownloads ?? 200;

  const viewsPct = quota ? Math.min(((quota.viewsUsed ?? 0) / totalViews) * 100, 100) : 0;
  const downloadsPct = quota ? Math.min(((quota.downloadsUsed ?? 0) / totalDownloads) * 100, 100) : 0;
  const exhausted = quota && viewsLeft === 0 && downloadsLeft === 0;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-violet-600">HR Portal</span>
          <h1 className="text-3xl font-extrabold text-slate-900 mt-1">Candidate Marketplace</h1>
          <p className="text-sm text-slate-500 mt-1">
            Search verified candidates, save shortlists, and export to Excel.
          </p>
        </div>
        <button
          onClick={() => flash('Upgrade plan flow will open Razorpay.')}
          className="bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-white font-bold px-5 py-2.5 rounded-xl text-sm transition shadow-sm"
        >
          💳 Buy ₹1,999 Plan
        </button>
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

      {/* Quota cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between mb-1">
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Views Left</p>
            <span className="text-lg">👁️</span>
          </div>
          <p className="text-3xl font-extrabold text-violet-600">{viewsLeft}</p>
          <p className="text-xs text-slate-500 mt-0.5">of {totalViews} total</p>
          <div className="w-full h-1.5 bg-slate-100 rounded-full mt-2 overflow-hidden">
            <div className="h-full bg-violet-600 rounded-full" style={{ width: `${viewsPct}%` }} />
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between mb-1">
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Downloads Left</p>
            <span className="text-lg">⬇️</span>
          </div>
          <p className="text-3xl font-extrabold text-emerald-600">{downloadsLeft}</p>
          <p className="text-xs text-slate-500 mt-0.5">of {totalDownloads} total</p>
          <div className="w-full h-1.5 bg-slate-100 rounded-full mt-2 overflow-hidden">
            <div className="h-full bg-emerald-600 rounded-full" style={{ width: `${downloadsPct}%` }} />
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between mb-1">
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Saved Candidates</p>
            <span className="text-lg">🔖</span>
          </div>
          <p className="text-3xl font-extrabold text-amber-600">{saved.length}</p>
          <p className="text-xs text-slate-500 mt-0.5">Export to Excel anytime</p>
        </div>
      </div>

      {exhausted && (
        <div className="mb-6 bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 rounded-2xl p-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="font-extrabold text-amber-900">Quota exhausted!</p>
            <p className="text-xs text-amber-700 mt-1">
              Buy the ₹1,999 HR Premium Plan for 500 downloads, 150 views, 5 job posts, valid for 3 months.
            </p>
          </div>
          <button
            onClick={() => flash('Buy plan flow coming soon.')}
            className="bg-amber-600 hover:bg-amber-700 text-white font-bold px-5 py-2.5 rounded-xl text-xs"
          >
            Buy Plan →
          </button>
        </div>
      )}

      {/* Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div className="inline-flex bg-slate-100 p-1 rounded-xl border border-slate-200">
          {[
            { k: 'search', label: '🔍 Search' },
            { k: 'saved', label: `🔖 Saved (${saved.length})` },
            { k: 'batches', label: `📦 Batches (${uploadBatches.length})` },
          ].map((t) => (
            <button
              key={t.k}
              onClick={() => setActiveTab(t.k)}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition ${
                activeTab === t.k ? 'bg-white text-violet-700 shadow-sm' : 'text-slate-600'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
        <button
          onClick={handleDownloadSavedExcel}
          className="text-xs font-bold bg-slate-900 hover:bg-slate-800 text-white px-4 py-2 rounded-xl"
        >
          ⬇ Export Saved to Excel
        </button>
      </div>

      {/* SEARCH TAB */}
      {activeTab === 'search' && (
        <>
          <div className="bg-white border border-slate-200 rounded-2xl p-4 mb-6 flex flex-col md:flex-row gap-2">
            <div className="flex items-center flex-1 px-3 gap-2 border border-slate-200 rounded-xl">
              <span className="text-slate-400">🔍</span>
              <input
                type="text"
                placeholder="Search by skill (e.g. React, Python)"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="w-full py-2.5 text-sm focus:outline-none"
              />
            </div>
            <div className="flex items-center px-3 gap-2 border border-slate-200 rounded-xl">
              <span className="text-slate-400">📍</span>
              <input
                type="text"
                placeholder="Location"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full md:w-40 py-2.5 text-sm focus:outline-none"
              />
            </div>
            <button
              onClick={handleSearch}
              className="bg-violet-600 hover:bg-violet-700 text-white font-bold px-6 py-2.5 rounded-xl text-sm"
            >
              Search
            </button>
          </div>

          {loading && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div key={n} className="h-40 rounded-2xl bg-slate-100 animate-pulse" />
              ))}
            </div>
          )}

          {!loading && candidates.length === 0 && (
            <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center">
              <p className="text-4xl mb-2">🔎</p>
              <p className="font-bold text-slate-800">No candidates found</p>
              <p className="text-xs text-slate-500 mt-1">Try a different skill or location.</p>
            </div>
          )}

          {!loading && candidates.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {candidates.map((c) => (
                <div
                  key={c.id}
                  className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm hover:shadow-md transition"
                >
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <div className="w-11 h-11 rounded-xl bg-violet-50 text-violet-700 font-extrabold flex items-center justify-center">
                      {(c.fullName || c.name || 'C').slice(0, 2).toUpperCase()}
                    </div>
                    {c.location && (
                      <span className="text-[10px] font-bold bg-slate-100 text-slate-700 px-2 py-0.5 rounded-full">
                        📍 {c.location}
                      </span>
                    )}
                  </div>
                  <h3 className="font-bold text-slate-900">{c.fullName || c.name}</h3>
                  {c.email && <p className="text-xs text-slate-500 mt-0.5">{c.email}</p>}
                  {c.skills && (
                    <div className="flex flex-wrap gap-1 mt-3">
                      {c.skills
                        .split(/[,;]+/)
                        .filter(Boolean)
                        .slice(0, 4)
                        .map((sk, i) => (
                          <span
                            key={i}
                            className="text-[10px] font-semibold bg-violet-50 text-violet-700 px-2 py-0.5 rounded-md"
                          >
                            {sk.trim()}
                          </span>
                        ))}
                    </div>
                  )}
                  <div className="mt-4 pt-3 border-t border-slate-100 flex gap-2">
                    <button
                      onClick={() => handleViewCandidate(c)}
                      className="flex-1 text-xs font-bold bg-slate-900 hover:bg-slate-800 text-white py-2 rounded-lg"
                    >
                      View Details
                    </button>
                    <button
                      onClick={() => handleSave(c)}
                      className="text-xs font-bold bg-violet-50 hover:bg-violet-100 text-violet-700 px-3 py-2 rounded-lg"
                    >
                      🔖 Save
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {/* SAVED TAB */}
      {activeTab === 'saved' && (
        <>
          {saved.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center">
              <p className="text-4xl mb-2">🔖</p>
              <p className="font-bold text-slate-800">No saved candidates yet</p>
              <p className="text-xs text-slate-500 mt-1">Bookmark candidates from search to save them here.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {saved.map((c) => (
                <div
                  key={c.id}
                  className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm"
                >
                  <h3 className="font-bold text-slate-900">{c.fullName || c.name}</h3>
                  {c.email && <p className="text-xs text-slate-500 mt-0.5">{c.email}</p>}
                  {c.skills && (
                    <p className="text-xs text-slate-500 mt-2 line-clamp-2">{c.skills}</p>
                  )}
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {/* BATCHES TAB */}
      {activeTab === 'batches' && (
        <>
          {uploadBatches.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center">
              <p className="text-4xl mb-2">📦</p>
              <p className="font-bold text-slate-800">No upload batches available</p>
              <p className="text-xs text-slate-500 mt-1">
                Admin bulk uploads will appear here for you to browse & download.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {uploadBatches.map((b) => (
                <div
                  key={b.id}
                  className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex flex-wrap justify-between items-center gap-3"
                >
                  <div>
                    <h3 className="font-bold text-slate-900">{b.title || `Batch #${b.id}`}</h3>
                    <p className="text-xs text-slate-500">{b.description || 'Bulk candidate upload'}</p>
                    <p className="text-[11px] text-slate-400 mt-1">
                      {b.uploadedAt ? new Date(b.uploadedAt).toLocaleDateString() : ''}
                      {typeof b.candidateCount === 'number' && ` · ${b.candidateCount} candidates`}
                    </p>
                  </div>
                  <button
                    onClick={() => handleDownloadBatch(b)}
                    className="bg-violet-600 hover:bg-violet-700 text-white font-bold px-4 py-2 rounded-xl text-xs"
                  >
                    ⬇ Download Excel
                  </button>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}