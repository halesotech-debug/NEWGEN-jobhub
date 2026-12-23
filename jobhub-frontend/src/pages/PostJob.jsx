import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axiosClient from '../api/axiosClient';

export default function PostJob() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    title: '',
    description: '',
    location: '',
    jobType: 'Full-time',
    salaryRange: '',
    experienceRequired: '',
    qualification: '',
    requiredSkills: '',
    applicationDeadline: '',
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const update = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setMessage('');
    try {
      await axiosClient.post('/jobs', form);
      setMessage('Job posted successfully! Awaiting Admin approval.');
      setTimeout(() => navigate('/manage-applicants'), 1500);
    } catch (err) {
      console.error('Post job failed', err);
      setError(err.response?.data?.message || 'Failed to post job. Please check the fields.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <span className="text-xs font-bold uppercase tracking-wider text-violet-600">HR Portal</span>
        <h1 className="text-3xl font-extrabold text-slate-900 mt-1">Post a New Job</h1>
        <p className="text-sm text-slate-500 mt-1">
          Attract the right candidates. Jobs go live after admin approval.
        </p>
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

      <form onSubmit={handleSubmit} className="bg-white border border-slate-200 rounded-3xl p-6 md:p-8 shadow-sm space-y-6">
        {/* Section 1: Basics */}
        <div>
          <h2 className="text-sm font-extrabold uppercase tracking-wider text-slate-500 mb-4">Job Basics</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-xs font-bold text-slate-700 mb-1.5">Job Title *</label>
              <input
                type="text"
                required
                placeholder="e.g. React Developer"
                value={form.title}
                onChange={(e) => update('title', e.target.value)}
                className="w-full px-4 py-3 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">Location *</label>
              <input
                type="text"
                required
                placeholder="Bengaluru, Karnataka"
                value={form.location}
                onChange={(e) => update('location', e.target.value)}
                className="w-full px-4 py-3 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">Job Type *</label>
              <select
                required
                value={form.jobType}
                onChange={(e) => update('jobType', e.target.value)}
                className="w-full px-4 py-3 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500 bg-white"
              >
                <option>Full-time</option>
                <option>Part-time</option>
                <option>Internship</option>
                <option>Contract</option>
                <option>Freelance</option>
                <option>Remote</option>
              </select>
            </div>
          </div>
        </div>

        {/* Section 2: Details */}
        <div className="pt-4 border-t border-slate-100">
          <h2 className="text-sm font-extrabold uppercase tracking-wider text-slate-500 mb-4">Compensation & Requirements</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">Salary Range</label>
              <input
                type="text"
                placeholder="₹6–10 LPA"
                value={form.salaryRange}
                onChange={(e) => update('salaryRange', e.target.value)}
                className="w-full px-4 py-3 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">Experience Required</label>
              <input
                type="text"
                placeholder="1–3 years / Fresher"
                value={form.experienceRequired}
                onChange={(e) => update('experienceRequired', e.target.value)}
                className="w-full px-4 py-3 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">Qualification</label>
              <input
                type="text"
                placeholder="B.Tech / B.Sc / Any degree"
                value={form.qualification}
                onChange={(e) => update('qualification', e.target.value)}
                className="w-full px-4 py-3 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">Application Deadline</label>
              <input
                type="date"
                value={form.applicationDeadline}
                onChange={(e) => update('applicationDeadline', e.target.value)}
                className="w-full px-4 py-3 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500"
              />
            </div>
          </div>
        </div>

        {/* Section 3: Skills */}
        <div className="pt-4 border-t border-slate-100">
          <h2 className="text-sm font-extrabold uppercase tracking-wider text-slate-500 mb-4">Skills & Description</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">Required Skills *</label>
              <input
                type="text"
                required
                placeholder="React, JavaScript, HTML, CSS"
                value={form.requiredSkills}
                onChange={(e) => update('requiredSkills', e.target.value)}
                className="w-full px-4 py-3 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500"
              />
              <p className="text-[11px] text-slate-400 mt-1">
                Comma-separated. These skills are auto-matched to the Learning Hub roadmap for applicants.
              </p>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">Job Description *</label>
              <textarea
                rows={6}
                required
                placeholder="Describe responsibilities, team, and what makes this role exciting…"
                value={form.description}
                onChange={(e) => update('description', e.target.value)}
                className="w-full px-4 py-3 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500"
              />
            </div>
          </div>
        </div>

        {/* Submit */}
        <div className="flex flex-wrap gap-3 pt-4 border-t border-slate-100">
          <button
            type="submit"
            disabled={loading}
            className="bg-violet-600 hover:bg-violet-700 text-white font-bold px-6 py-3 rounded-xl text-sm transition shadow-md disabled:opacity-60"
          >
            {loading ? 'Posting…' : 'Post Job →'}
          </button>
          <button
            type="button"
            onClick={() => navigate('/manage-applicants')}
            className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold px-6 py-3 rounded-xl text-sm transition"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}