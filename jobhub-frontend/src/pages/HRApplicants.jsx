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

export default function HRApplicants() {
  const [jobs, setJobs] = useState([]);
  const [selectedJob, setSelectedJob] = useState(null);
  const [applicants, setApplicants] = useState([]);
  const [message, setMessage] = useState('');
  const [loadingJobs, setLoadingJobs] = useState(true);
  const [loadingApps, setLoadingApps] = useState(false);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [search, setSearch] = useState('');

  const [showEmailModal, setShowEmailModal] = useState(false);
  const [emailAppId, setEmailAppId] = useState(null);
  const [emailSubject, setEmailSubject] = useState('');
  const [emailBody, setEmailBody] = useState('');

  const [showResumeModal, setShowResumeModal] = useState(false);
  const [resumeBlobUrl, setResumeBlobUrl] = useState(null);

  useEffect(() => {
    fetchMyJobs();
  }, []);

  const fetchMyJobs = async () => {
    setLoadingJobs(true);
    try {
      const res = await axiosClient.get('/jobs/my-jobs');
      const list = Array.isArray(res.data) ? res.data : [];
      setJobs(list);
      if (list.length > 0 && !selectedJob) {
        handleViewApplicants(list[0]);
      }
    } catch (e) {
      console.error('Error fetching my jobs', e);
      setJobs([]);
    } finally {
      setLoadingJobs(false);
    }
  };

  const handleViewApplicants = async (job) => {
    setSelectedJob(job);
    setLoadingApps(true);
    try {
      const res = await axiosClient.get(`/applications/job/${job.id}`);
      setApplicants(Array.isArray(res.data) ? res.data : []);
    } catch (e) {
      console.error('Error fetching applicants', e);
      setApplicants([]);
    } finally {
      setLoadingApps(false);
    }
  };

  const updateStatus = async (appId, newStatus) => {
    try {
      await axiosClient.put(`/applications/${appId}/status?status=${newStatus}`);
      setMessage(`Application marked as ${newStatus.replace('_', ' ')}`);
      if (selectedJob) await handleViewApplicants(selectedJob);
      setTimeout(() => setMessage(''), 3000);
    } catch (e) {
      console.error('Error updating status', e);
      setMessage('Failed to update status.');
    }
  };

  const handleViewResume = async (resumeUrl) => {
    if (!resumeUrl) return alert('No resume attached.');
    try {
      const response = await axiosClient.get(`/files/download/${resumeUrl}`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([response.data], { type: 'application/pdf' }));
      setResumeBlobUrl(url);
      setShowResumeModal(true);
    } catch (e) {
      console.error('Error loading resume', e);
      alert('Failed to load the resume.');
    }
  };

  const handleDownloadResume = async (resumeUrl) => {
    if (!resumeUrl) return alert('No resume attached.');
    try {
      const response = await axiosClient.get(`/files/download/${resumeUrl}`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', resumeUrl);
      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (e) {
      console.error('Error downloading resume', e);
      alert('Failed to download resume.');
    }
  };

  const handleCloseJob = async (jobId) => {
    if (!window.confirm('Are you sure you want to close this job?')) return;
    try {
      await axiosClient.delete(`/jobs/${jobId}`);
      setMessage('Job closed successfully.');
      fetchMyJobs();
      setSelectedJob(null);
      setApplicants([]);
      setTimeout(() => setMessage(''), 3000);
    } catch (e) {
      console.error('Error closing job', e);
      setMessage('Failed to close the job.');
    }
  };

  const handleSendEmail = async (e) => {
    e.preventDefault();
    try {
      await axiosClient.post(`/applications/${emailAppId}/send-email`, {
        subject: emailSubject,
        body: emailBody,
      });
      setMessage('Email sent successfully!');
      setShowEmailModal(false);
      setEmailSubject('');
      setEmailBody('');
      setTimeout(() => setMessage(''), 3000);
    } catch (e) {
      console.error('Error sending email', e);
      setMessage('Failed to send email.');
    }
  };

  const filteredApplicants = applicants.filter((a) => {
    if (statusFilter !== 'ALL' && (a.status || '').toUpperCase() !== statusFilter) return false;
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      return (
        (a.fullName || '').toLowerCase().includes(q) ||
        (a.email || '').toLowerCase().includes(q) ||
        (a.skills || '').toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-violet-600">HR Portal</span>
          <h1 className="text-3xl font-extrabold text-slate-900 mt-1">Manage Applicants</h1>
          <p className="text-sm text-slate-500 mt-1">
            Review candidates, shortlist, schedule interviews, and contact them
          </p>
        </div>
        <Link
          to="/post-job"
          className="bg-violet-600 hover:bg-violet-700 text-white font-bold px-5 py-2.5 rounded-xl text-sm transition shadow-sm"
        >
          + Post a Job
        </Link>
      </div>

      {message && (
        <div className="mb-6 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-xl px-4 py-3 text-sm font-semibold">
          {message}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <aside className="lg:col-span-1">
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm sticky top-24">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-extrabold text-slate-900 text-base">My Posted Jobs</h2>
              <span className="text-xs font-bold text-violet-600 bg-violet-50 px-2 py-0.5 rounded-full">
                {jobs.length}
              </span>
            </div>

            {loadingJobs ? (
              <div className="space-y-2">
                {[1, 2, 3].map((n) => (
                  <div key={n} className="h-16 bg-slate-100 rounded-xl animate-pulse" />
                ))}
              </div>
            ) : jobs.length === 0 ? (
              <div className="text-center py-6">
                <p className="text-3xl mb-2">📭</p>
                <p className="text-xs font-semibold text-slate-700">No jobs posted yet</p>
                <Link to="/post-job" className="inline-block mt-3 text-xs font-bold text-violet-600 hover:underline">
                  Post your first job →
                </Link>
              </div>
            ) : (
              <div className="space-y-2 max-h-[60vh] overflow-y-auto pr-1">
                {jobs.map((job) => {
                  const active = selectedJob?.id === job.id;
                  return (
                    <div
                      key={job.id}
                      onClick={() => handleViewApplicants(job)}
                      className={`p-3 rounded-xl border cursor-pointer transition ${
                        active
                          ? 'bg-violet-50 border-violet-300'
                          : 'bg-white border-slate-200 hover:border-violet-200 hover:bg-slate-50'
                      }`}
                    >
                      <p className={`font-bold text-sm ${active ? 'text-violet-700' : 'text-slate-800'}`}>
                        {job.title}
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        📍 {job.location || 'Remote'} · {job.jobType || 'Full-time'}
                      </p>
                      <div className="flex items-center gap-2 mt-2" onClick={(e) => e.stopPropagation()}>
                        <Link
                          to={`/jobs/${job.id}`}
                          className="text-[10px] font-bold bg-slate-100 text-slate-700 px-2 py-1 rounded-md hover:bg-slate-200"
                        >
                          View
                        </Link>
                        <button
                          onClick={() => handleCloseJob(job.id)}
                          className="text-[10px] font-bold bg-red-50 text-red-700 px-2 py-1 rounded-md hover:bg-red-100"
                        >
                          Close
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </aside>

        <main className="lg:col-span-3 space-y-4">
          <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm flex flex-wrap items-center gap-3 justify-between">
            <div>
              <h2 className="font-extrabold text-slate-900 text-lg">
                {selectedJob ? selectedJob.title : 'Select a job to view applicants'}
              </h2>
              {selectedJob && (
                <p className="text-xs text-slate-500 mt-0.5">{applicants.length} total applicants</p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Search name, email or skills…"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-8 pr-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500 w-56"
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
              </select>
            </div>
          </div>

          {loadingApps && (
            <div className="space-y-4">
              {[1, 2, 3].map((n) => (
                <div key={n} className="h-40 rounded-2xl bg-slate-100 animate-pulse" />
              ))}
            </div>
          )}

          {!loadingApps && selectedJob && filteredApplicants.length === 0 && (
            <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center">
              <p className="text-4xl mb-2">👥</p>
              <p className="font-bold text-slate-800">No applicants match</p>
              <p className="text-xs text-slate-500 mt-1">Try clearing filters or select a different job.</p>
            </div>
          )}

          {!loadingApps &&
            filteredApplicants.map((app) => (
              <div
                key={app.id}
                className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm hover:shadow-md transition"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="flex items-start gap-4 flex-1 min-w-[240px]">
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-violet-500 to-indigo-600 text-white font-extrabold text-lg flex items-center justify-center shrink-0">
                      {(app.fullName || 'U').slice(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <h3 className="text-lg font-extrabold text-slate-900">{app.fullName}</h3>
                      <p className="text-sm text-slate-600">
                        {app.email} {app.mobile && `· ${app.mobile}`}
                      </p>
                      <div className="flex flex-wrap gap-3 mt-2 text-xs text-slate-500">
                        {app.city && <span>📍 {app.city}</span>}
                        {app.education && <span>🎓 {app.education}</span>}
                        {app.experience && <span>💼 {app.experience}</span>}
                      </div>
                      {app.skills && (
                        <div className="flex flex-wrap gap-1.5 mt-3">
                          {app.skills
                            .split(/[,;]+/)
                            .filter(Boolean)
                            .slice(0, 6)
                            .map((sk, i) => (
                              <span
                                key={i}
                                className="text-[10px] font-bold bg-violet-50 text-violet-700 px-2 py-0.5 rounded-md"
                              >
                                {sk.trim()}
                              </span>
                            ))}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-col items-end gap-2">
                    <span
                      className={`text-[10px] font-bold uppercase px-2.5 py-1 rounded-full border ${
                        STATUS_STYLES[(app.status || '').toUpperCase()] || STATUS_STYLES.APPLIED
                      }`}
                    >
                      {(app.status || 'APPLIED').replace('_', ' ')}
                    </span>
                    <div className="flex flex-wrap gap-2 mt-1">
                      {app.resumeUrl && (
                        <>
                          <button
                            onClick={() => handleViewResume(app.resumeUrl)}
                            className="text-xs font-bold text-violet-700 bg-violet-50 hover:bg-violet-100 px-3 py-1.5 rounded-lg"
                          >
                            👁 View Resume
                          </button>
                          <button
                            onClick={() => handleDownloadResume(app.resumeUrl)}
                            className="text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 px-3 py-1.5 rounded-lg"
                          >
                            ⬇ Download
                          </button>
                        </>
                      )}
                      <button
                        onClick={() => {
                          setEmailAppId(app.id);
                          setShowEmailModal(true);
                        }}
                        className="text-xs font-bold text-purple-700 bg-purple-50 hover:bg-purple-100 px-3 py-1.5 rounded-lg"
                      >
                        ✉ Email
                      </button>
                    </div>
                  </div>
                </div>

                <div className="mt-5 pt-4 border-t border-slate-100 flex flex-wrap gap-2">
                  <button
                    onClick={() => updateStatus(app.id, 'SHORTLISTED')}
                    className="text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg transition"
                  >
                    ✓ Shortlist
                  </button>
                  <button
                    onClick={() => updateStatus(app.id, 'INTERVIEW_SCHEDULED')}
                    className="text-xs font-bold bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg transition"
                  >
                    📅 Interview
                  </button>
                  <button
                    onClick={() => updateStatus(app.id, 'SELECTED')}
                    className="text-xs font-bold bg-slate-900 hover:bg-slate-800 text-white px-4 py-2 rounded-lg transition"
                  >
                    ⭐ Select
                  </button>
                  <button
                    onClick={() => updateStatus(app.id, 'REJECTED')}
                    className="text-xs font-bold bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 px-4 py-2 rounded-lg transition ml-auto"
                  >
                    ✕ Reject
                  </button>
                </div>
              </div>
            ))}
        </main>
      </div>

      {showResumeModal && (
        <div className="fixed inset-0 bg-black/60 flex justify-center items-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl h-5/6 flex flex-col overflow-hidden">
            <div className="flex justify-between items-center p-5 border-b border-slate-100">
              <h3 className="text-lg font-extrabold text-slate-900">Resume Preview</h3>
              <button
                onClick={() => {
                  setShowResumeModal(false);
                  setResumeBlobUrl(null);
                }}
                className="text-slate-400 hover:text-slate-700 text-2xl leading-none"
              >
                ×
              </button>
            </div>
            <div className="flex-1 p-4 bg-slate-50">
              <iframe
                src={resumeBlobUrl}
                title="Resume"
                className="w-full h-full rounded-lg border border-slate-200"
              />
            </div>
          </div>
        </div>
      )}

      {showEmailModal && (
        <div className="fixed inset-0 bg-black/60 flex justify-center items-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6">
            <h3 className="text-lg font-extrabold text-slate-900 mb-4">Send Email to Candidate</h3>
            <form onSubmit={handleSendEmail} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Subject</label>
                <input
                  type="text"
                  required
                  value={emailSubject}
                  onChange={(e) => setEmailSubject(e.target.value)}
                  className="w-full px-3 py-2.5 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Message</label>
                <textarea
                  rows={4}
                  required
                  value={emailBody}
                  onChange={(e) => setEmailBody(e.target.value)}
                  className="w-full px-3 py-2.5 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowEmailModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-sm font-bold"
                >
                  Send Email
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}