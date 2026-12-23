import { useEffect, useState } from 'react';
import axiosClient from '../api/axiosClient';

export default function StudentProfile() {
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    city: '',
    education: '',
    skills: '',
    experience: '',
    internships: '',
    projects: '',
    certifications: '',
  });
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    axiosClient
      .get('/student/profile')
      .then((res) => {
        const d = res.data || {};
        setProfile(d);
        setForm({
          fullName: d.fullName || d.name || '',
          email: d.email || '',
          phone: d.phone || d.mobile || '',
          city: d.city || '',
          education: d.education || '',
          skills: d.skills || '',
          experience: d.experience || '',
          internships: d.internships || '',
          projects: d.projects || '',
          certifications: d.certifications || '',
        });
      })
      .catch((e) => {
        console.warn('Profile load failed', e);
      })
      .finally(() => setLoading(false));
  }, []);

  const update = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const flash = (m) => {
    setMessage(m);
    setError('');
    setTimeout(() => setMessage(''), 3000);
  };
  const flashErr = (m) => {
    setError(m);
    setMessage('');
    setTimeout(() => setError(''), 3000);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await axiosClient.put('/student/profile', form);
      flash('Profile saved successfully!');
    } catch (e) {
      flashErr('Could not save profile. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleResumeUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    const fd = new FormData();
    fd.append('file', file);
    try {
      const res = await axiosClient.post('/files/upload/resume', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      const url = res.data?.url || res.data?.resumeUrl || res.data;
      if (url) {
        setProfile((p) => ({ ...(p || {}), resumeUrl: url }));
      }
      flash('Resume uploaded!');
    } catch (e) {
      flashErr('Upload failed. Ensure PDF/DOC/DOCX under 5MB.');
    } finally {
      setUploading(false);
    }
  };

  // Profile completion calc
  const completion = (() => {
    const fields = [
      form.fullName,
      form.email,
      form.phone,
      form.city,
      form.education,
      form.skills,
      form.experience,
      profile?.resumeUrl,
    ];
    const filled = fields.filter((x) => x && String(x).trim()).length;
    return Math.round((filled / fields.length) * 100);
  })();

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="h-32 rounded-2xl bg-slate-100 animate-pulse mb-4" />
        <div className="h-64 rounded-2xl bg-slate-100 animate-pulse" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <span className="text-xs font-bold uppercase tracking-wider text-violet-600">Student Portal</span>
        <h1 className="text-3xl font-extrabold text-slate-900 mt-1">My Profile</h1>
        <p className="text-sm text-slate-500 mt-1">
          Keep your profile complete — HR sees it on every application.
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

      {/* Completion header */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm mb-6">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-bold text-slate-600 uppercase tracking-wider">
            Profile Completion
          </span>
          <span className="text-sm font-extrabold text-violet-600">{completion}%</span>
        </div>
        <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-violet-500 to-indigo-600 rounded-full transition-all"
            style={{ width: `${completion}%` }}
          />
        </div>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Basic info */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
          <h2 className="text-lg font-extrabold text-slate-900 mb-4">Basic Info</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Field label="Full Name *">
              <input
                type="text"
                required
                value={form.fullName}
                onChange={(e) => update('fullName', e.target.value)}
                className="input"
              />
            </Field>
            <Field label="Email">
              <input
                type="email"
                value={form.email}
                onChange={(e) => update('email', e.target.value)}
                className="input"
              />
            </Field>
            <Field label="Phone">
              <input
                type="tel"
                value={form.phone}
                onChange={(e) => update('phone', e.target.value)}
                className="input"
              />
            </Field>
            <Field label="City">
              <input
                type="text"
                value={form.city}
                onChange={(e) => update('city', e.target.value)}
                className="input"
              />
            </Field>
          </div>
        </div>

        {/* Education & skills */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
          <h2 className="text-lg font-extrabold text-slate-900 mb-4">Education & Skills</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Field label="Education">
              <input
                type="text"
                placeholder="B.Tech CSE, Anna University (2025)"
                value={form.education}
                onChange={(e) => update('education', e.target.value)}
                className="input"
              />
            </Field>
            <Field label="Skills (comma-separated)">
              <input
                type="text"
                placeholder="React, JavaScript, Python, SQL"
                value={form.skills}
                onChange={(e) => update('skills', e.target.value)}
                className="input"
              />
            </Field>
          </div>
        </div>

        {/* Experience & projects */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
          <h2 className="text-lg font-extrabold text-slate-900 mb-4">Experience & Projects</h2>
          <div className="space-y-4">
            <Field label="Experience">
              <textarea
                rows={3}
                placeholder="1 year internship at XYZ as Frontend Developer…"
                value={form.experience}
                onChange={(e) => update('experience', e.target.value)}
                className="input"
              />
            </Field>
            <Field label="Internships">
              <textarea
                rows={3}
                placeholder="Summer internship at Haleso Tech (2024)"
                value={form.internships}
                onChange={(e) => update('internships', e.target.value)}
                className="input"
              />
            </Field>
            <Field label="Projects">
              <textarea
                rows={3}
                placeholder="JobHub portal (React + Spring Boot), etc."
                value={form.projects}
                onChange={(e) => update('projects', e.target.value)}
                className="input"
              />
            </Field>
            <Field label="Certifications">
              <textarea
                rows={2}
                placeholder="AWS Cloud Practitioner, Meta React Specialization"
                value={form.certifications}
                onChange={(e) => update('certifications', e.target.value)}
                className="input"
              />
            </Field>
          </div>
        </div>

        {/* Resume */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
          <h2 className="text-lg font-extrabold text-slate-900 mb-3">Resume</h2>
          {profile?.resumeUrl ? (
            <div className="flex flex-wrap items-center gap-3 mb-3">
              <span className="text-sm font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-xl">
                ✓ Resume uploaded: {profile.resumeUrl}
              </span>
              <a
                href={`http://localhost:8080${profile.resumeUrl}`}
                target="_blank"
                rel="noreferrer"
                className="text-xs font-bold text-violet-600 hover:underline"
              >
                Open ↗
              </a>
            </div>
          ) : (
            <p className="text-sm text-red-600 mb-3">
              ⚠️ No resume uploaded. Upload PDF/DOC/DOCX (max 5MB).
            </p>
          )}

          <input
            type="file"
            accept=".pdf,.doc,.docx"
            onChange={handleResumeUpload}
            disabled={uploading}
            className="block w-full text-sm text-slate-600 file:mr-4 file:py-2.5 file:px-4 file:rounded-xl file:border-0 file:bg-violet-50 file:text-violet-700 file:font-bold hover:file:bg-violet-100 border border-slate-200 rounded-xl"
          />
          {uploading && <p className="text-xs text-slate-500 mt-2">Uploading…</p>}
        </div>

        {/* Save */}
        <div className="flex flex-wrap gap-3">
          <button
            type="submit"
            disabled={saving}
            className="bg-violet-600 hover:bg-violet-700 text-white font-bold px-6 py-3 rounded-xl text-sm disabled:opacity-50 shadow-sm"
          >
            {saving ? 'Saving…' : 'Save Profile'}
          </button>
          <a
            href="/dashboard"
            className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold px-6 py-3 rounded-xl text-sm"
          >
            Back to Dashboard
          </a>
        </div>
      </form>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <div>
      <label className="block text-xs font-bold text-slate-700 mb-1.5">{label}</label>
      {children}
    </div>
  );
}