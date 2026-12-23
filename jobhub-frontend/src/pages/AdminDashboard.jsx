import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axiosClient from '../api/axiosClient';

export default function AdminDashboard() {
  const [users, setUsers] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [candidates, setCandidates] = useState([]);
  const [uploadHistory, setUploadHistory] = useState([]);
  const [message, setMessage] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [storedFileName, setStoredFileName] = useState(null);

  const [viewCandidate, setViewCandidate] = useState(null);
  const [editCandidate, setEditCandidate] = useState(null);
  const [showViewModal, setShowViewModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);

  useEffect(() => {
    fetchUsers();
    fetchJobs();
    fetchUploadHistory();
    fetchCandidates();
  }, []);

  const flash = (msg) => {
    setMessage(msg);
    setErrorMsg('');
    setTimeout(() => setMessage(''), 4000);
  };
  const flashErr = (msg) => {
    setErrorMsg(msg);
    setMessage('');
    setTimeout(() => setErrorMsg(''), 4000);
  };

  const fetchUsers = async () => {
    try {
      const res = await axiosClient.get('/admin/users');
      setUsers(res.data || []);
    } catch (e) {
      console.error(e);
    }
  };

  const fetchJobs = async () => {
    try {
      const res = await axiosClient.get('/admin/all-jobs');
      setJobs(res.data || []);
    } catch (e) {
      console.error(e);
    }
  };

  const fetchCandidates = async () => {
    try {
      const res = await axiosClient.get('/marketplace/admin/candidates');
      setCandidates(res.data || []);
    } catch (e) {
      console.error(e);
    }
  };

  const fetchUploadHistory = async () => {
    try {
      const res = await axiosClient.get('/marketplace/admin/upload-history');
      setUploadHistory(res.data || []);
    } catch (e) {
      console.error(e);
    }
  };

  const toggleUserStatus = async (userId) => {
    try {
      await axiosClient.put(`/admin/users/toggle-status?userId=${userId}`);
      fetchUsers();
    } catch (e) {
      console.error(e);
    }
  };

  const approveJob = async (jobId) => {
    try {
      await axiosClient.put(`/admin/approve-job/${jobId}`);
      flash('Job approved successfully!');
      fetchJobs();
    } catch (e) {
      console.error(e);
    }
  };

  const handleFilePreview = async () => {
    if (!file) return flashErr('Please select a file first.');
    setUploading(true);
    const formData = new FormData();
    formData.append('file', file);
    try {
      const res = await axiosClient.post('/marketplace/admin/preview-upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setPreview(res.data);
      setStoredFileName(res.data.storedFileName);
    } catch (e) {
      flashErr('Preview failed.');
    } finally {
      setUploading(false);
    }
  };

  const handleConfirmImport = async () => {
    if (!preview || !preview.preview) return;
    if (!title.trim()) return flashErr('Please enter a title for this upload.');
    setUploading(true);
    try {
      const res = await axiosClient.post('/marketplace/admin/confirm-import', {
        title,
        description,
        storedFileName,
        rows: preview.preview,
      });
      flash(`Import complete! ${res.data.successCount} candidates added, ${res.data.errorCount} errors.`);
      setPreview(null);
      setFile(null);
      setTitle('');
      setDescription('');
      setStoredFileName(null);
      fetchUploadHistory();
      fetchCandidates();
    } catch (e) {
      flashErr('Import failed.');
    } finally {
      setUploading(false);
    }
  };

  const cancelPreview = () => {
    setPreview(null);
    setFile(null);
    setTitle('');
    setDescription('');
    setStoredFileName(null);
  };

  const handleResetQuota = async () => {
    if (!window.confirm('Reset HR quota to 50 views and 200 downloads?')) return;
    try {
      const res = await axiosClient.post('/marketplace/admin/reset-quota');
      flash(typeof res.data === 'string' ? res.data : 'HR quota reset successfully!');
    } catch (e) {
      flashErr('Reset failed.');
    }
  };

  const handleExportViewed = async () => {
    try {
      const response = await axiosClient.get('/marketplace/admin/viewed-candidates/export', {
        responseType: 'blob',
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'viewed-candidates.xlsx');
      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (e) {
      flashErr('Export failed. Make sure you are logged in as Admin.');
    }
  };

  const handleDownloadHistory = async (h) => {
    try {
      const response = await axiosClient.get(`/marketplace/admin/uploads/${h.id}/download`, {
        responseType: 'blob',
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `upload_${h.id}.xlsx`);
      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (e) {
      flashErr('Failed to download Excel.');
    }
  };

  const handleViewCandidate = async (id) => {
    try {
      const res = await axiosClient.get(`/marketplace/admin/candidates/${id}`);
      setViewCandidate(res.data);
      setShowViewModal(true);
    } catch (e) {
      console.error(e);
    }
  };

  const handleEditCandidate = async (id) => {
    try {
      const res = await axiosClient.get(`/marketplace/admin/candidates/${id}`);
      setEditCandidate(res.data);
      setShowEditModal(true);
    } catch (e) {
      console.error(e);
    }
  };

  const handleUpdateCandidate = async () => {
    if (!editCandidate) return;
    try {
      await axiosClient.put(`/marketplace/admin/candidates/${editCandidate.id}`, editCandidate);
      flash('Candidate updated successfully!');
      setShowEditModal(false);
      setEditCandidate(null);
      fetchCandidates();
    } catch (e) {
      flashErr('Update failed.');
    }
  };

  const handleDeleteCandidate = async (id) => {
    if (!window.confirm('Are you sure you want to delete this candidate?')) return;
    try {
      await axiosClient.delete(`/marketplace/admin/candidates/${id}`);
      flash('Candidate deleted successfully!');
      fetchCandidates();
    } catch (e) {
      flashErr('Delete failed.');
    }
  };

  const pendingJobs = jobs.filter((j) => !j.isApproved);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* HEADER */}
      <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-violet-600">Admin Portal</span>
          <h1 className="text-3xl font-extrabold text-slate-900 mt-1">Admin Control Center</h1>
          <p className="text-sm text-slate-500 mt-1">
            Manage users, approve jobs, upload candidates, and control platform settings.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            to="/admin/jobs/approval"
            className="bg-violet-600 hover:bg-violet-700 text-white font-bold px-5 py-2.5 rounded-xl text-sm transition shadow-sm"
          >
            ✓ Job Approvals
          </Link>
          <Link
            to="/admin/settings"
            className="bg-slate-900 hover:bg-slate-800 text-white font-bold px-5 py-2.5 rounded-xl text-sm transition"
          >
            ⚙ Platform Settings
          </Link>
        </div>
      </div>

      {message && (
        <div className="mb-6 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-xl p-4 text-sm font-semibold">
          {message}
        </div>
      )}
      {errorMsg && (
        <div className="mb-6 bg-red-50 border border-red-200 text-red-700 rounded-xl p-4 text-sm font-semibold">
          {errorMsg}
        </div>
      )}

      {/* KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard icon="👥" label="Users" value={users.length} sub="Students + HR" iconBg="bg-violet-100 text-violet-700" />
        <StatCard icon="💼" label="Total Jobs" value={jobs.length} sub={`${pendingJobs.length} pending`} iconBg="bg-indigo-100 text-indigo-700" />
        <StatCard icon="🗂️" label="Candidates" value={candidates.length} sub="In database" iconBg="bg-emerald-100 text-emerald-700" />
        <StatCard icon="📥" label="Uploads" value={uploadHistory.length} sub="Bulk imports" iconBg="bg-amber-100 text-amber-700" />
      </div>

      {/* User Mgmt + Job Moderation */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-extrabold text-slate-900">User Management</h2>
            <span className="text-xs font-bold bg-slate-100 text-slate-700 px-2 py-0.5 rounded-full">
              {users.length} users
            </span>
          </div>
          <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
            {users.length === 0 && <p className="text-sm text-slate-500">No users found.</p>}
            {users.map((u) => (
              <div
                key={u.id}
                className="flex items-center justify-between p-3 border border-slate-200 rounded-xl hover:bg-slate-50 transition"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-violet-50 text-violet-700 font-bold text-xs flex items-center justify-center">
                    {(u.fullName || u.email || 'U').slice(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <p className="font-bold text-sm text-slate-800">{u.fullName || 'Unnamed'}</p>
                    <p className="text-xs text-slate-500">
                      {u.email} · <span className="font-semibold">{u.role}</span>
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => toggleUserStatus(u.id)}
                  className={`px-3 py-1.5 text-xs font-bold rounded-lg transition ${
                    u.enabled
                      ? 'bg-red-50 hover:bg-red-100 text-red-700 border border-red-200'
                      : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200'
                  }`}
                >
                  {u.enabled ? 'Suspend' : 'Activate'}
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-extrabold text-slate-900">Job Moderation</h2>
            <span className="text-xs font-bold bg-amber-50 text-amber-700 border border-amber-200 px-2 py-0.5 rounded-full">
              {pendingJobs.length} pending
            </span>
          </div>
          <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
            {jobs.length === 0 && <p className="text-sm text-slate-500">No jobs found.</p>}
            {jobs.map((j) => (
              <div
                key={j.id}
                className="flex items-center justify-between p-3 border border-slate-200 rounded-xl hover:bg-slate-50 transition"
              >
                <div>
                  <p className="font-bold text-sm text-slate-800">{j.title}</p>
                  <p className="text-xs text-slate-500">{j.location || 'Remote'}</p>
                </div>
                {j.isApproved ? (
                  <span className="text-[10px] font-bold uppercase text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full">
                    Approved
                  </span>
                ) : (
                  <button
                    onClick={() => approveJob(j.id)}
                    className="px-3 py-1.5 text-xs font-bold bg-violet-600 hover:bg-violet-700 text-white rounded-lg"
                  >
                    Approve
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Candidate DB Management */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm mb-8">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900">Candidate Database Management</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Bulk upload via Excel / CSV with preview, validation, and import history.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={handleResetQuota}
              className="bg-amber-500 hover:bg-amber-600 text-white px-4 py-2 rounded-xl text-xs font-bold transition"
            >
              🔄 Reset HR Quota
            </button>
            <button
              onClick={handleExportViewed}
              className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-xl text-xs font-bold transition"
            >
              📊 Export Viewed Candidates
            </button>
          </div>
        </div>

        {/* File upload */}
        <div className="flex flex-col md:flex-row gap-3 mb-4">
          <input
            type="file"
            accept=".xlsx,.csv"
            onChange={(e) => {
              setFile(e.target.files?.[0] || null);
              setPreview(null);
            }}
            className="block w-full text-sm text-slate-600 file:mr-4 file:py-2.5 file:px-4 file:rounded-xl file:border-0 file:bg-violet-50 file:text-violet-700 file:font-bold hover:file:bg-violet-100 border border-slate-200 rounded-xl"
          />
          <button
            onClick={handleFilePreview}
            disabled={!file || uploading}
            className="bg-violet-600 hover:bg-violet-700 text-white font-bold px-6 py-2.5 rounded-xl text-sm whitespace-nowrap disabled:opacity-50 transition"
          >
            {uploading ? 'Processing…' : 'Preview Upload'}
          </button>
        </div>

        {/* Preview section */}
        {preview && (
          <div className="mt-6 border-t border-slate-100 pt-6">
            <h3 className="text-base font-extrabold text-slate-900 mb-3">
              Preview ({preview.totalRows} rows)
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Upload Title *</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Java Developers Batch 1"
                  className="w-full px-3 py-2.5 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Description</label>
                <input
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="e.g. 50 experienced Java developers"
                  className="w-full px-3 py-2.5 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500"
                />
              </div>
            </div>

            <div className="flex gap-4 mb-3">
              <span className="text-sm font-bold text-emerald-600">✅ Valid: {preview.successCount}</span>
              <span className="text-sm font-bold text-red-600">❌ Errors: {preview.errorCount}</span>
            </div>

            <div className="max-h-64 overflow-y-auto border border-slate-200 rounded-xl">
              <table className="w-full text-sm">
                <thead className="bg-slate-100 sticky top-0">
                  <tr>
                    <th className="p-2.5 text-left text-xs uppercase text-slate-600">Row</th>
                    <th className="p-2.5 text-left text-xs uppercase text-slate-600">Name</th>
                    <th className="p-2.5 text-left text-xs uppercase text-slate-600">Email</th>
                    <th className="p-2.5 text-left text-xs uppercase text-slate-600">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {preview.preview.map((row, idx) => (
                    <tr key={idx} className={`border-t border-slate-100 ${row.valid ? 'bg-white' : 'bg-red-50'}`}>
                      <td className="p-2.5 text-xs">{row.rowNumber}</td>
                      <td className="p-2.5 text-xs font-semibold">{row.fullName}</td>
                      <td className="p-2.5 text-xs">{row.email || '—'}</td>
                      <td className="p-2.5 text-xs">
                        {row.valid ? (
                          <span className="text-emerald-600 font-bold">✅ Valid</span>
                        ) : (
                          <span className="text-red-600 font-bold">❌ {row.error}</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex gap-3 mt-4">
              <button
                onClick={handleConfirmImport}
                disabled={uploading || preview.successCount === 0 || !title.trim()}
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-6 py-2.5 rounded-xl text-sm disabled:opacity-50 transition"
              >
                {uploading ? 'Importing…' : `Confirm Import (${preview.successCount} valid)`}
              </button>
              <button
                onClick={cancelPreview}
                className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold px-6 py-2.5 rounded-xl text-sm transition"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* Import History */}
        {uploadHistory.length > 0 && (
          <div className="mt-8 border-t border-slate-100 pt-6">
            <h3 className="text-base font-extrabold text-slate-900 mb-3">Import History</h3>
            <div className="space-y-2">
              {uploadHistory.map((h) => (
                <div
                  key={h.id}
                  className="flex flex-wrap justify-between items-center gap-2 border border-slate-200 p-3 rounded-xl text-sm hover:bg-slate-50 transition"
                >
                  <div>
                    <p className="font-bold text-slate-800">{h.title || 'Untitled Upload'}</p>
                    <p className="text-xs text-slate-500">{h.description || 'No description'}</p>
                    <p className="text-[11px] text-slate-400">
                      {h.uploadedAt ? new Date(h.uploadedAt).toLocaleString() : ''}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-bold text-emerald-600">✅ {h.successCount}</span>
                    <span className="text-xs font-bold text-red-600">❌ {h.errorCount}</span>
                    {h.fileUrl && (
                      <button
                        onClick={() => handleDownloadHistory(h)}
                        className="text-xs font-bold bg-violet-600 hover:bg-violet-700 text-white px-3 py-1.5 rounded-lg transition"
                      >
                        📥 Download Excel
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Candidates table */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-extrabold text-slate-900">
            All Candidates <span className="text-violet-600">({candidates.length})</span>
          </h3>
        </div>

        <div className="max-h-96 overflow-y-auto border border-slate-200 rounded-xl">
          <table className="w-full text-sm">
            <thead className="bg-slate-100 sticky top-0">
              <tr>
                <th className="p-2.5 text-left text-xs uppercase text-slate-600">Name</th>
                <th className="p-2.5 text-left text-xs uppercase text-slate-600">Email</th>
                <th className="p-2.5 text-left text-xs uppercase text-slate-600">Mobile</th>
                <th className="p-2.5 text-left text-xs uppercase text-slate-600">Location</th>
                <th className="p-2.5 text-center text-xs uppercase text-slate-600">Actions</th>
              </tr>
            </thead>
            <tbody>
              {candidates.length === 0 && (
                <tr>
                  <td colSpan={5} className="p-6 text-center text-sm text-slate-500">
                    No candidates in database yet.
                  </td>
                </tr>
              )}
              {candidates.map((c) => (
                <tr key={c.id} className="border-t border-slate-100 hover:bg-slate-50">
                  <td className="p-2.5 font-semibold text-slate-800">{c.fullName}</td>
                  <td className="p-2.5 text-slate-600">{c.email || '—'}</td>
                  <td className="p-2.5 text-slate-600">{c.mobile || '—'}</td>
                  <td className="p-2.5 text-slate-600">{c.location || '—'}</td>
                  <td className="p-2.5 text-center">
                    <div className="inline-flex gap-1.5">
                      <button
                        onClick={() => handleViewCandidate(c.id)}
                        className="text-[11px] font-bold bg-violet-50 text-violet-700 hover:bg-violet-100 px-2.5 py-1 rounded-lg"
                      >
                        View
                      </button>
                      <button
                        onClick={() => handleEditCandidate(c.id)}
                        className="text-[11px] font-bold bg-amber-50 text-amber-700 hover:bg-amber-100 px-2.5 py-1 rounded-lg"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDeleteCandidate(c.id)}
                        className="text-[11px] font-bold bg-red-50 text-red-700 hover:bg-red-100 px-2.5 py-1 rounded-lg"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* View Candidate Modal */}
      {showViewModal && viewCandidate && (
        <div className="fixed inset-0 bg-black/50 flex justify-center items-center z-50 p-4">
          <div className="bg-white p-6 rounded-2xl shadow-xl w-full max-w-md">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-extrabold text-slate-900">{viewCandidate.fullName}</h3>
              <button
                onClick={() => setShowViewModal(false)}
                className="text-slate-400 hover:text-slate-700 text-2xl leading-none"
              >
                ×
              </button>
            </div>
            <div className="space-y-2 text-sm text-slate-700">
              <p><strong>Email:</strong> {viewCandidate.email || '—'}</p>
              <p><strong>Mobile:</strong> {viewCandidate.mobile || '—'}</p>
              <p><strong>Skills:</strong> {viewCandidate.skills || '—'}</p>
              <p><strong>Location:</strong> {viewCandidate.location || '—'}</p>
              <p><strong>Qualification:</strong> {viewCandidate.qualification || '—'}</p>
              <p><strong>College:</strong> {viewCandidate.college || '—'}</p>
              <p><strong>Graduation:</strong> {viewCandidate.graduationYear || '—'}</p>
              <p><strong>Experience:</strong> {viewCandidate.experience || '—'}</p>
            </div>
            <button
              onClick={() => setShowViewModal(false)}
              className="mt-5 w-full bg-slate-900 hover:bg-slate-800 text-white py-2.5 rounded-xl font-bold text-sm"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* Edit Candidate Modal */}
      {showEditModal && editCandidate && (
        <div className="fixed inset-0 bg-black/50 flex justify-center items-center z-50 p-4">
          <div className="bg-white p-6 rounded-2xl shadow-xl w-full max-w-md max-h-[85vh] overflow-y-auto">
            <h3 className="text-lg font-extrabold text-slate-900 mb-4">Edit Candidate</h3>
            <div className="space-y-2">
              {[
                ['fullName', 'Full Name'],
                ['email', 'Email'],
                ['mobile', 'Mobile'],
                ['skills', 'Skills'],
                ['location', 'Location'],
                ['qualification', 'Qualification'],
                ['college', 'College'],
                ['graduationYear', 'Graduation Year'],
                ['experience', 'Experience'],
              ].map(([field, label]) => (
                <div key={field}>
                  <label className="block text-xs font-bold text-slate-600 mb-1">{label}</label>
                  <input
                    type="text"
                    value={editCandidate[field] || ''}
                    onChange={(e) => setEditCandidate({ ...editCandidate, [field]: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500"
                  />
                </div>
              ))}
            </div>
            <div className="flex gap-2 mt-5">
              <button
                onClick={handleUpdateCandidate}
                className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white py-2.5 rounded-xl font-bold text-sm"
              >
                Save Changes
              </button>
              <button
                onClick={() => setShowEditModal(false)}
                className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 py-2.5 rounded-xl font-bold text-sm"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ---------- Sub-component ---------- */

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