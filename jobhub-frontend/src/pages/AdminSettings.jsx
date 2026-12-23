import { useEffect, useState } from 'react';
import axiosClient from '../api/axiosClient';

export default function AdminSettings() {
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [savingHr, setSavingHr] = useState(false);
  const [savingStudent, setSavingStudent] = useState(false);
  const [savingVideo, setSavingVideo] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const [hrForm, setHrForm] = useState({
    hrPlanPrice: 1999,
    hrPlanDurationMonths: 3,
    hrPlanDownloads: 500,
    hrPlanViews: 150,
    hrPlanJobPosts: 5,
    hrPlanDescription: 'Premium HR plan: 500 downloads, 150 views, 5 job posts',
  });

  const [studentForm, setStudentForm] = useState({
    studentMembershipPrice: 299,
    studentMembershipDescription: 'Unlock HR contact details on all applications',
  });

  const [videoForm, setVideoForm] = useState({
    standardVideoPrice: 10,
    premiumVideoPrice: 20,
    offerBannerText: '',
    offerBannerEnabled: false,
  });

  const flash = (msg) => {
    setMessage(msg);
    setError('');
    setTimeout(() => setMessage(''), 4000);
  };
  const flashErr = (msg) => {
    setError(msg);
    setMessage('');
    setTimeout(() => setError(''), 4000);
  };

  useEffect(() => {
    axiosClient
      .get('/settings')
      .then((res) => {
        const d = res.data || {};
        setSettings(d);
        setHrForm({
          hrPlanPrice: d.hrPlanPrice ?? 1999,
          hrPlanDurationMonths: d.hrPlanDurationMonths ?? 3,
          hrPlanDownloads: d.hrPlanDownloads ?? 500,
          hrPlanViews: d.hrPlanViews ?? 150,
          hrPlanJobPosts: d.hrPlanJobPosts ?? 5,
          hrPlanDescription: d.hrPlanDescription ?? '',
        });
        setStudentForm({
          studentMembershipPrice: d.studentMembershipPrice ?? 299,
          studentMembershipDescription: d.studentMembershipDescription ?? '',
        });
        setVideoForm({
          standardVideoPrice: d.standardVideoPrice ?? 10,
          premiumVideoPrice: d.premiumVideoPrice ?? 20,
          offerBannerText: d.offerBannerText ?? '',
          offerBannerEnabled: !!d.offerBannerEnabled,
        });
      })
      .catch((e) => {
        console.error('Settings load failed', e);
      })
      .finally(() => setLoading(false));
  }, []);

  const saveHr = async (e) => {
    e.preventDefault();
    setSavingHr(true);
    try {
      await axiosClient.put('/settings/hr-plan', hrForm);
      flash('HR Premium plan saved!');
    } catch (e) {
      flashErr('Could not save HR plan.');
    } finally {
      setSavingHr(false);
    }
  };

  const saveStudent = async (e) => {
    e.preventDefault();
    setSavingStudent(true);
    try {
      await axiosClient.put('/settings/student-membership', studentForm);
      flash('Student membership saved!');
    } catch (e) {
      flashErr('Could not save student membership.');
    } finally {
      setSavingStudent(false);
    }
  };

  const saveVideo = async (e) => {
    e.preventDefault();
    setSavingVideo(true);
    try {
      await axiosClient.put('/settings/video-and-banner', videoForm);
      flash('Video pricing & offer banner saved!');
    } catch (e) {
      flashErr('Could not save video settings.');
    } finally {
      setSavingVideo(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-8 space-y-4">
        {[1, 2, 3].map((n) => (
          <div key={n} className="h-48 rounded-2xl bg-slate-100 animate-pulse" />
        ))}
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <span className="text-xs font-bold uppercase tracking-wider text-violet-600">Admin Portal</span>
        <h1 className="text-3xl font-extrabold text-slate-900 mt-1">Platform Settings</h1>
        <p className="text-sm text-slate-500 mt-1">
          Configure pricing, limits, and the offer banner shown across the app.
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

      <div className="space-y-6">
        {/* HR Premium Plan */}
        <form onSubmit={saveHr} className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg font-extrabold text-slate-900">HR Premium Plan</h2>
              <p className="text-xs text-slate-500">Candidate Marketplace subscription terms</p>
            </div>
            <span className="text-[10px] font-bold uppercase bg-violet-50 text-violet-700 px-2 py-0.5 rounded-full">
              HR
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Field label="Price (₹)">
              <input
                type="number"
                value={hrForm.hrPlanPrice}
                onChange={(e) => setHrForm({ ...hrForm, hrPlanPrice: Number(e.target.value) })}
                className="input"
              />
            </Field>
            <Field label="Duration (months)">
              <input
                type="number"
                value={hrForm.hrPlanDurationMonths}
                onChange={(e) => setHrForm({ ...hrForm, hrPlanDurationMonths: Number(e.target.value) })}
                className="input"
              />
            </Field>
            <Field label="Downloads included">
              <input
                type="number"
                value={hrForm.hrPlanDownloads}
                onChange={(e) => setHrForm({ ...hrForm, hrPlanDownloads: Number(e.target.value) })}
                className="input"
              />
            </Field>
            <Field label="Views included">
              <input
                type="number"
                value={hrForm.hrPlanViews}
                onChange={(e) => setHrForm({ ...hrForm, hrPlanViews: Number(e.target.value) })}
                className="input"
              />
            </Field>
            <Field label="Job posts included">
              <input
                type="number"
                value={hrForm.hrPlanJobPosts}
                onChange={(e) => setHrForm({ ...hrForm, hrPlanJobPosts: Number(e.target.value) })}
                className="input"
              />
            </Field>
            <Field label="Description" span={3}>
              <input
                type="text"
                value={hrForm.hrPlanDescription}
                onChange={(e) => setHrForm({ ...hrForm, hrPlanDescription: e.target.value })}
                className="input"
              />
            </Field>
          </div>

          <div className="mt-4">
            <button
              type="submit"
              disabled={savingHr}
              className="bg-violet-600 hover:bg-violet-700 text-white font-bold px-5 py-2.5 rounded-xl text-sm disabled:opacity-50"
            >
              {savingHr ? 'Saving…' : 'Save HR Plan'}
            </button>
          </div>
        </form>

        {/* Student Premium Membership */}
        <form onSubmit={saveStudent} className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg font-extrabold text-slate-900">Student Premium Membership</h2>
              <p className="text-xs text-slate-500">Unlock HR contact details on applications</p>
            </div>
            <span className="text-[10px] font-bold uppercase bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-full">
              Student
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Field label="Membership price (₹)">
              <input
                type="number"
                value={studentForm.studentMembershipPrice}
                onChange={(e) =>
                  setStudentForm({ ...studentForm, studentMembershipPrice: Number(e.target.value) })
                }
                className="input"
              />
            </Field>
            <Field label="Description">
              <input
                type="text"
                value={studentForm.studentMembershipDescription}
                onChange={(e) =>
                  setStudentForm({ ...studentForm, studentMembershipDescription: e.target.value })
                }
                className="input"
              />
            </Field>
          </div>

          <div className="mt-4">
            <button
              type="submit"
              disabled={savingStudent}
              className="bg-violet-600 hover:bg-violet-700 text-white font-bold px-5 py-2.5 rounded-xl text-sm disabled:opacity-50"
            >
              {savingStudent ? 'Saving…' : 'Save Student Membership'}
            </button>
          </div>
        </form>

        {/* Video Prices + Offer Banner */}
        <form onSubmit={saveVideo} className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg font-extrabold text-slate-900">Video Prices & Offer Banner</h2>
              <p className="text-xs text-slate-500">Used by Learning Hub & Job Roadmap video unlocks</p>
            </div>
            <span className="text-[10px] font-bold uppercase bg-amber-50 text-amber-700 px-2 py-0.5 rounded-full">
              Learning
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Field label="Standard video price (₹)">
              <input
                type="number"
                value={videoForm.standardVideoPrice}
                onChange={(e) =>
                  setVideoForm({ ...videoForm, standardVideoPrice: Number(e.target.value) })
                }
                className="input"
              />
            </Field>
            <Field label="Premium video price (₹)">
              <input
                type="number"
                value={videoForm.premiumVideoPrice}
                onChange={(e) =>
                  setVideoForm({ ...videoForm, premiumVideoPrice: Number(e.target.value) })
                }
                className="input"
              />
            </Field>
            <Field label="Offer banner text (marquee)" span={2}>
              <input
                type="text"
                value={videoForm.offerBannerText}
                onChange={(e) => setVideoForm({ ...videoForm, offerBannerText: e.target.value })}
                placeholder="🎉 Limited offer: 20% off all video unlocks this week!"
                className="input"
              />
            </Field>
            <div className="md:col-span-2">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={videoForm.offerBannerEnabled}
                  onChange={(e) => setVideoForm({ ...videoForm, offerBannerEnabled: e.target.checked })}
                  className="w-4 h-4 accent-violet-600"
                />
                <span className="text-sm font-semibold text-slate-700">
                  Enable offer banner across app
                </span>
              </label>
            </div>
          </div>

          <div className="mt-4">
            <button
              type="submit"
              disabled={savingVideo}
              className="bg-violet-600 hover:bg-violet-700 text-white font-bold px-5 py-2.5 rounded-xl text-sm disabled:opacity-50"
            >
              {savingVideo ? 'Saving…' : 'Save Video & Banner'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function Field({ label, children, span = 1 }) {
  return (
    <div className={span === 3 ? 'md:col-span-3' : span === 2 ? 'md:col-span-2' : ''}>
      <label className="block text-xs font-bold text-slate-700 mb-1">{label}</label>
      {children}
    </div>
  );
}