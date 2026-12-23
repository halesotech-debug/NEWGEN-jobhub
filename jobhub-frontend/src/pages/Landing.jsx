import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axiosClient from '../api/axiosClient';

/* ---------- Static data ---------- */

const JOB_CATEGORIES = [
  { icon: '💻', name: 'Web Development', count: '12 roles', code: 'R001-R006', color: 'bg-blue-50 text-blue-700' },
  { icon: '⚙️', name: 'Software Development', count: '6 roles', code: 'R007-R012', color: 'bg-indigo-50 text-indigo-700' },
  { icon: '📊', name: 'Data Analytics', count: '6 roles', code: 'R013-R018', color: 'bg-cyan-50 text-cyan-700' },
  { icon: '🗄️', name: 'Data Engineering', count: '6 roles', code: 'R019-R024', color: 'bg-teal-50 text-teal-700' },
  { icon: '🤖', name: 'Artificial Intelligence', count: '6 roles', code: 'R025-R030', color: 'bg-purple-50 text-purple-700' },
  { icon: '☁️', name: 'Cloud & DevOps', count: '6 roles', code: 'R031-R036', color: 'bg-orange-50 text-orange-700' },
  { icon: '🛡️', name: 'Cybersecurity', count: '6 roles', code: 'R037-R042', color: 'bg-red-50 text-red-700' },
  { icon: '🧪', name: 'Software Testing', count: '6 roles', code: 'R043-R048', color: 'bg-amber-50 text-amber-700' },
  { icon: '📱', name: 'Mobile Development', count: '6 roles', code: 'R049-R054', color: 'bg-pink-50 text-pink-700' },
  { icon: '🖥️', name: 'Other Technology', count: '6 roles', code: 'R055-R060', color: 'bg-slate-100 text-slate-700' },
  { icon: '🏢', name: 'Non-IT Roles', count: '60+ roles', code: 'Business · Sales · Finance · HR', color: 'bg-emerald-50 text-emerald-700' },
];

const AI_TOOLS = [
  { icon: '🧭', title: 'AI Career Roadmap', desc: 'Auto-generated step-by-step learning roadmap for every job you apply to — matched from 144+ curated skill topics.', tag: 'Roadmap' },
  { icon: '🎯', title: 'Smart Job Matching', desc: 'Our matcher reads job skills and maps them to the right role tracks, so you learn exactly what the employer wants.', tag: 'Matching' },
  { icon: '🎬', title: 'Curated Video Lessons', desc: 'English & Tamil YouTube tutorials for 120+ job roles. First video is always free, rest unlock for ₹10–₹20.', tag: 'Learning' },
  { icon: '📄', title: 'Resume & Profile Manager', desc: 'Upload once, auto-attach to every application. Profile completion score guides you to a stronger resume.', tag: 'Resume' },
];

const TESTIMONIALS = [
  { name: 'Bessie Cooper', role: 'Frontend Developer', quote: 'The curated roadmap helped me structure my learning. I knew exactly which videos to watch before interviews.' },
  { name: 'Brooklyn Simmons', role: 'Data Analyst', quote: 'JobHub matched my skills to the exact role I wanted, and the English + Tamil videos made learning easy.' },
  { name: 'Jenny Wilson', role: 'Python Developer', quote: 'Everything is in one place — job search, learning videos, and progress tracking. It feels like a real career platform.' },
  { name: 'Cody Fisher', role: 'Android Developer', quote: 'Step-by-step roadmap after applying was a game-changer. First video free, rest affordable — great value.' },
  { name: 'Kristin Watson', role: 'Full Stack Developer', quote: 'Job matches actually fit my skills, so I stopped wasting time on listings that were never meant for me.' },
  { name: 'Devon Lane', role: 'HR Recruiter', quote: 'Candidate Marketplace lets us find skilled talent fast, and quota tracking keeps our hiring budget in check.' },
];

const FAQS = [
  { q: 'Is JobHub free for students?', a: 'Yes. Creating a profile, browsing jobs, applying, and accessing the Learning Hub are free. First video in every roadmap is free; additional videos unlock for a small fee (₹10–₹20).' },
  { q: 'How does the Learning Hub roadmap work?', a: 'When you apply to a job, JobHub automatically matches the job’s required skills to curated video topics from our 120+ role database. You get an ordered roadmap (CORE → ADDITIONAL → SPECIALIZATION).' },
  { q: 'Do you offer videos in Tamil?', a: 'Yes. Most skill topics have both English and Tamil YouTube links. If Tamil is unavailable for a topic, it automatically plays the English version with a note.' },
  { q: 'How do HR teams use JobHub?', a: 'HR teams post jobs, review applicants, shortlist/reject, manage candidate marketplace quotas, and search our candidate database. Bulk uploads via Excel/CSV are supported for admins.' },
  { q: 'Are payments secure?', a: 'Yes — JobHub uses Razorpay (test and live) for HR premium plans, student memberships, and video unlocks, with signature verification on the backend.' },
  { q: 'Can I use JobHub on mobile?', a: 'Absolutely. The entire platform — job search, learning, dashboard, HR tools — is fully responsive across desktop, tablet, and mobile.' },
];

export default function Landing() {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [location, setLocation] = useState('');
  const [featuredJobs, setFeaturedJobs] = useState([]);
  const [loadingJobs, setLoadingJobs] = useState(true);
  const [openFaq, setOpenFaq] = useState(0);

  // Marquee offer banner (admin controlled)
  const [offerText, setOfferText] = useState('');
  const [offerEnabled, setOfferEnabled] = useState(false);

  useEffect(() => {
    axiosClient
      .get('/jobs?size=6')
      .then((res) => {
        const list = res.data?.content || res.data || [];
        setFeaturedJobs(Array.isArray(list) ? list.slice(0, 6) : []);
      })
      .catch((e) => {
        console.error('Featured jobs load failed', e);
        setFeaturedJobs([]);
      })
      .finally(() => setLoadingJobs(false));

    axiosClient
      .get('/settings')
      .then((res) => {
        const d = res.data || {};
        setOfferText(d.offerBannerText || '');
        setOfferEnabled(!!d.offerBannerEnabled);
      })
      .catch(() => {});
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (query.trim()) params.set('q', query.trim());
    if (location.trim()) params.set('location', location.trim());
    navigate(`/jobs${params.toString() ? '?' + params.toString() : ''}`);
  };

  return (
    <div className="min-h-screen bg-white text-slate-900">
      {/* OFFER MARQUEE (Admin-controlled) */}
      {offerEnabled && offerText && offerText.trim() && (
        <div className="w-full overflow-hidden bg-gradient-to-r from-violet-600 via-purple-600 to-indigo-700 text-white py-1.5 border-b border-violet-700">
          <div className="flex whitespace-nowrap animate-marquee">
            <span className="mx-8 text-xs font-bold tracking-wide">
              🎉 {offerText} 🎉 {offerText} 🎉 {offerText}
            </span>
            <span className="mx-8 text-xs font-bold tracking-wide">
              🎉 {offerText} 🎉 {offerText} 🎉 {offerText}
            </span>
          </div>
        </div>
      )}

      {/* ============ 1. HERO ============ */}
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-950 via-slate-900 to-violet-950 text-white">
        <div
          className="absolute inset-0 opacity-30 pointer-events-none"
          style={{
            backgroundImage:
              'radial-gradient(circle at 20% 20%, rgba(139,92,246,0.45), transparent 45%), radial-gradient(circle at 80% 80%, rgba(59,130,246,0.35), transparent 45%)',
          }}
        />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-28">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 bg-white/10 border border-white/20 rounded-full px-4 py-1.5 text-xs font-semibold tracking-wide backdrop-blur">
              🇮🇳 India's AI-Powered Career Platform
            </span>
            <h1 className="mt-6 text-4xl md:text-6xl font-extrabold leading-tight tracking-tight">
              Find the right job.
              <span className="block bg-gradient-to-r from-violet-300 via-purple-200 to-indigo-200 bg-clip-text text-transparent">
                Get shortlisted faster.
              </span>
            </h1>
            <p className="mt-5 text-lg text-slate-300 max-w-2xl">
              See how well you match every role, follow a personalized learning roadmap with English & Tamil videos, and apply with a stronger profile — all in one place.
            </p>

            {/* Search */}
            <form onSubmit={handleSearch} className="mt-8 bg-white rounded-2xl p-2 shadow-2xl flex flex-col md:flex-row gap-2 max-w-3xl">
              <div className="flex items-center flex-1 px-3 gap-2">
                <span className="text-slate-400">🔍</span>
                <input
                  type="text"
                  placeholder="Job title, skill or company"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  className="w-full py-3 text-slate-900 placeholder-slate-400 text-sm focus:outline-none"
                />
              </div>
              <div className="hidden md:block w-px bg-slate-200 my-2" />
              <div className="flex items-center px-3 gap-2">
                <span className="text-slate-400">📍</span>
                <input
                  type="text"
                  placeholder="Location"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full md:w-40 py-3 text-slate-900 placeholder-slate-400 text-sm focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="bg-violet-600 hover:bg-violet-700 text-white font-bold px-6 py-3 rounded-xl text-sm transition shadow-md"
              >
                Search Jobs →
              </button>
            </form>

            <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-slate-400">
              <span>Popular:</span>
              {['React Developer', 'Python Developer', 'Data Analyst', 'Android Developer'].map((t) => (
                <button
                  key={t}
                  onClick={() => navigate(`/jobs?q=${encodeURIComponent(t)}`)}
                  className="px-3 py-1 rounded-full bg-white/10 hover:bg-white/20 border border-white/10 transition"
                >
                  {t}
                </button>
              ))}
            </div>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/register" className="bg-white text-slate-900 font-bold px-6 py-3 rounded-xl text-sm hover:bg-slate-100 transition shadow-md">
                Get Started Free
              </Link>
              <Link to="/jobs" className="bg-white/10 border border-white/20 text-white font-bold px-6 py-3 rounded-xl text-sm hover:bg-white/20 transition backdrop-blur">
                Browse Jobs
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ============ 2. STATS STRIP ============ */}
      <section className="border-b border-slate-200 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 grid grid-cols-2 md:grid-cols-4 gap-6">
          {[
            { k: '120+', v: 'Curated Job Roles' },
            { k: '144+', v: 'Skill Video Topics' },
            { k: 'EN / TA', v: 'Bilingual Learning' },
            { k: '100%', v: 'Free for Students' },
          ].map((s) => (
            <div key={s.v} className="text-center">
              <p className="text-3xl md:text-4xl font-extrabold text-violet-600">{s.k}</p>
              <p className="text-sm text-slate-500 font-medium mt-1">{s.v}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ============ 3. FEATURED JOBS ============ */}
      <section id="jobs" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-violet-600">Featured Opportunities</span>
            <h2 className="text-3xl font-extrabold text-slate-900 mt-2">Latest Jobs on JobHub</h2>
            <p className="text-slate-500 text-sm mt-1">Hand-picked roles from verified employers</p>
          </div>
          <Link to="/jobs" className="text-sm font-bold text-violet-600 hover:text-violet-700">
            View all jobs →
          </Link>
        </div>

        {loadingJobs ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div key={n} className="h-44 rounded-2xl bg-slate-100 animate-pulse" />
            ))}
          </div>
        ) : featuredJobs.length === 0 ? (
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-10 text-center">
            <p className="text-4xl mb-3">📭</p>
            <h3 className="font-bold text-slate-800">No jobs posted yet</h3>
            <p className="text-sm text-slate-500 mt-1">Be the first employer to post a job on JobHub.</p>
            <Link to="/register" className="inline-block mt-4 bg-violet-600 hover:bg-violet-700 text-white font-bold px-5 py-2.5 rounded-xl text-sm">
              Post a Job →
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {featuredJobs.map((j) => (
              <Link
                key={j.id}
                to={`/jobs/${j.id}`}
                className="group bg-white border border-slate-200 rounded-2xl p-5 hover:border-violet-400 hover:shadow-lg transition flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <div className="w-11 h-11 rounded-xl bg-violet-50 text-violet-700 font-extrabold flex items-center justify-center text-sm">
                      {(j.companyName || j.company?.name || j.title || 'JH').slice(0, 2).toUpperCase()}
                    </div>
                    {j.jobType && (
                      <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700">
                        {j.jobType}
                      </span>
                    )}
                  </div>
                  <h3 className="font-bold text-slate-900 text-base group-hover:text-violet-600 transition line-clamp-1">
                    {j.title}
                  </h3>
                  <p className="text-xs text-slate-500 mt-1">
                    {j.companyName || j.company?.name || 'Company'} · {j.location || 'Location'}
                  </p>
                  <div className="flex flex-wrap gap-1.5 mt-3">
                    {(j.requiredSkills || '')
                      .split(/[,;]+/)
                      .filter(Boolean)
                      .slice(0, 3)
                      .map((sk, i) => (
                        <span key={i} className="text-[10px] font-semibold bg-violet-50 text-violet-700 px-2 py-0.5 rounded-md">
                          {sk.trim()}
                        </span>
                      ))}
                  </div>
                </div>
                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-xs font-bold text-emerald-700">{j.salaryRange || 'Competitive'}</span>
                  <span className="text-xs font-bold text-violet-600 group-hover:translate-x-0.5 transition">Apply →</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* ============ 4. CATEGORIES ============ */}
      <section className="bg-slate-50 border-y border-slate-200 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="text-xs font-bold uppercase tracking-wider text-violet-600">Explore by Domain</span>
            <h2 className="text-3xl font-extrabold text-slate-900 mt-2">Popular Job Categories</h2>
            <p className="text-slate-500 text-sm mt-2">
              From Web Development to AI, Data, Cloud, Cybersecurity, and Non-IT roles — find your path.
            </p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {JOB_CATEGORIES.map((c) => (
              <Link
                key={c.name}
                to="/learning"
                className="bg-white border border-slate-200 rounded-2xl p-5 hover:border-violet-400 hover:shadow-md transition group"
              >
                <div className={`w-11 h-11 rounded-xl flex items-center justify-center text-lg ${c.color} mb-3`}>
                  {c.icon}
                </div>
                <h3 className="font-bold text-slate-900 text-sm group-hover:text-violet-600 transition">{c.name}</h3>
                <p className="text-xs text-slate-500 mt-1">{c.count}</p>
                <p className="text-[10px] font-mono text-slate-400 mt-2">{c.code}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ============ 5. AI TOOLS ============ */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="text-xs font-bold uppercase tracking-wider text-violet-600">Smart Tools</span>
          <h2 className="text-3xl font-extrabold text-slate-900 mt-2">AI-Powered Career Tools</h2>
          <p className="text-slate-500 text-sm mt-2">
            Everything you need to learn, match, and apply — built into one platform.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {AI_TOOLS.map((t) => (
            <div key={t.title} className="bg-white border border-slate-200 rounded-2xl p-6 hover:shadow-lg hover:border-violet-300 transition">
              <div className="w-12 h-12 rounded-xl bg-violet-50 flex items-center justify-center text-2xl mb-4">{t.icon}</div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-violet-600 bg-violet-50 px-2 py-0.5 rounded-md">{t.tag}</span>
              <h3 className="font-bold text-slate-900 mt-2">{t.title}</h3>
              <p className="text-xs text-slate-500 mt-2 leading-relaxed">{t.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ============ 6. RESUME / PROFILE BUILDER ============ */}
      <section className="bg-gradient-to-br from-violet-600 to-indigo-700 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider bg-white/20 px-3 py-1 rounded-full">Profile & Resume</span>
            <h2 className="text-3xl md:text-4xl font-extrabold mt-4">Build a profile that gets you shortlisted</h2>
            <p className="text-violet-100 mt-4 text-sm leading-relaxed">
              Add your education, skills, experience, projects, and upload your resume once. JobHub auto-attaches it to every application and tracks your profile completion score.
            </p>
            <ul className="mt-6 space-y-2.5 text-sm">
              {[
                'Auto-attach resume on every application',
                'Profile completion score & guidance',
                'Skills, experience & projects showcase',
                'Application status timeline',
              ].map((f) => (
                <li key={f} className="flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-white/25 flex items-center justify-center text-[10px] font-bold">✓</span>
                  {f}
                </li>
              ))}
            </ul>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/register" className="bg-white text-violet-700 font-bold px-6 py-3 rounded-xl text-sm hover:bg-violet-50 transition">
                Create Your Profile
              </Link>
              <Link to="/login" className="bg-white/10 border border-white/25 text-white font-bold px-6 py-3 rounded-xl text-sm hover:bg-white/20 transition">
                Login
              </Link>
            </div>
          </div>
          <div className="bg-white text-slate-900 rounded-2xl p-6 shadow-2xl max-w-md w-full mx-auto">
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-bold text-violet-600 bg-violet-50 px-2.5 py-1 rounded-md">Preview</span>
              <span className="text-xs font-semibold text-emerald-600">ATS-Friendly</span>
            </div>
            <h3 className="font-extrabold text-lg">Arjun Mehta</h3>
            <p className="text-xs text-slate-500">Frontend Developer · Bengaluru</p>
            <div className="mt-4 space-y-2">
              <div className="h-2 bg-slate-100 rounded-full w-full" />
              <div className="h-2 bg-slate-100 rounded-full w-4/5" />
              <div className="h-2 bg-slate-100 rounded-full w-3/5" />
            </div>
            <div className="mt-4 flex flex-wrap gap-1.5">
              {['React', 'TypeScript', 'Tailwind', 'Node.js'].map((s) => (
                <span key={s} className="text-[10px] font-bold bg-violet-50 text-violet-700 px-2 py-0.5 rounded-md">{s}</span>
              ))}
            </div>
            <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between text-xs">
              <span className="text-slate-500">Profile completion</span>
              <span className="font-bold text-emerald-600">90%</span>
            </div>
          </div>
        </div>
      </section>

      {/* ============ 7. LEARNING HUB ============ */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-violet-600">Learning Hub</span>
            <h2 className="text-3xl font-extrabold text-slate-900 mt-2">Learn the exact skills your job needs</h2>
            <p className="text-slate-500 text-sm mt-3 leading-relaxed">
              120+ curated tracks across IT and Non-IT roles. Every skill maps to real YouTube lessons in English and Tamil — ordered CORE → ADDITIONAL → SPECIALIZATION.
            </p>
            <div className="grid grid-cols-2 gap-3 mt-6">
              {[
                { k: '120+', v: 'Role Tracks' },
                { k: '144', v: 'Skill Topics' },
                { k: 'EN + தமிழ்', v: 'Bilingual Videos' },
                { k: '₹10–20', v: 'Affordable Unlocks' },
              ].map((s) => (
                <div key={s.v} className="bg-white border border-slate-200 rounded-xl p-4">
                  <p className="text-lg font-extrabold text-violet-600">{s.k}</p>
                  <p className="text-xs text-slate-500 font-medium">{s.v}</p>
                </div>
              ))}
            </div>
            <Link to="/learning" className="inline-block mt-6 bg-slate-900 hover:bg-slate-800 text-white font-bold px-6 py-3 rounded-xl text-sm transition">
              Explore Learning Hub →
            </Link>
          </div>
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6">
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">Sample Track · React Developer</p>
            {[
              { s: '1', t: 'HTML & CSS Basics', free: true },
              { s: '2', t: 'JavaScript (ES6+)', free: false },
              { s: '3', t: 'React.js Hooks & Router', free: false },
              { s: '4', t: 'TypeScript + Vite', free: false },
              { s: '5', t: 'Next.js Advanced', free: false },
            ].map((v) => (
              <div key={v.s} className="bg-white border border-slate-200 rounded-xl p-3.5 mb-2 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="w-7 h-7 rounded-lg bg-violet-50 text-violet-700 font-bold text-xs flex items-center justify-center">{v.s}</span>
                  <span className="text-sm font-semibold text-slate-800">{v.t}</span>
                </div>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${v.free ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>
                  {v.free ? 'Free' : '₹10'}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============ 8. CAREER ROADMAP ============ */}
      <section className="bg-slate-950 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <span className="text-xs font-bold uppercase tracking-wider text-violet-300">Career Roadmap</span>
          <h2 className="text-3xl md:text-4xl font-extrabold mt-3">From Application to Interview — Step by Step</h2>
          <p className="text-slate-400 text-sm mt-3 max-w-2xl mx-auto">
            When you apply for a job, JobHub automatically builds a personalized roadmap so you know exactly what to learn next.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-10 text-left">
            {[
              { step: '01', title: 'Apply', desc: 'Submit your application with resume auto-attached.' },
              { step: '02', title: 'Get Matched', desc: 'Job skills map to curated role tracks in seconds.' },
              { step: '03', title: 'Learn', desc: 'Watch ordered English/Tamil videos. First one free.' },
              { step: '04', title: 'Get Shortlisted', desc: 'Walk into interviews prepared with real skills.' },
            ].map((r) => (
              <div key={r.step} className="bg-white/5 border border-white/10 rounded-2xl p-5 backdrop-blur">
                <span className="text-xs font-mono font-bold text-violet-300">{r.step}</span>
                <h3 className="font-bold mt-2">{r.title}</h3>
                <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">{r.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============ 9. RECOMMENDED VIDEOS ============ */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="text-xs font-bold uppercase tracking-wider text-violet-600">Bite-size Learning</span>
          <h2 className="text-3xl font-extrabold text-slate-900 mt-2">Recommended Learning Videos</h2>
          <p className="text-slate-500 text-sm mt-2">
            Hand-picked YouTube tutorials for the most in-demand roles — English & Tamil.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            { title: 'Python for Beginners', tag: 'EN', color: 'bg-blue-50 text-blue-700', icon: '🐍' },
            { title: 'React.js Crash Course', tag: 'EN', color: 'bg-cyan-50 text-cyan-700', icon: '⚛️' },
            { title: 'Machine Learning Basics', tag: 'EN', color: 'bg-purple-50 text-purple-700', icon: '🤖' },
            { title: 'Self Introduction (Tamil)', tag: 'TA', color: 'bg-emerald-50 text-emerald-700', icon: '🎤' },
          ].map((v) => (
            <Link
              key={v.title}
              to="/learning"
              className="group bg-white border border-slate-200 rounded-2xl overflow-hidden hover:shadow-lg hover:border-violet-300 transition"
            >
              <div className={`h-32 flex items-center justify-center text-4xl ${v.color}`}>{v.icon}</div>
              <div className="p-4">
                <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-slate-100 text-slate-700">{v.tag}</span>
                <h3 className="font-bold text-slate-900 text-sm mt-2 group-hover:text-violet-600 transition">{v.title}</h3>
                <p className="text-xs text-slate-500 mt-1">Free · Curated</p>
              </div>
            </Link>
          ))}
        </div>
        <div className="text-center mt-8">
          <Link to="/learning" className="inline-block bg-violet-600 hover:bg-violet-700 text-white font-bold px-6 py-3 rounded-xl text-sm transition">
            View All Videos →
          </Link>
        </div>
      </section>

      {/* ============ 10. HR SECTION ============ */}
      <section className="bg-slate-50 border-y border-slate-200 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-violet-600">For Employers & HR</span>
            <h2 className="text-3xl font-extrabold text-slate-900 mt-2">Hire faster with JobHub's recruitment suite</h2>
            <p className="text-slate-500 text-sm mt-3 leading-relaxed">
              Post jobs, review applicants, filter by skills, access a curated candidate marketplace, and export shortlisted profiles — all from one HR dashboard.
            </p>
            <ul className="mt-6 space-y-2.5 text-sm text-slate-700">
              {[
                'Post & manage jobs in minutes',
                'Review, shortlist & reject applicants',
                'Search curated candidate database',
                'Download candidate lists as Excel',
                'HR credit packages with quota tracking',
              ].map((f) => (
                <li key={f} className="flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-violet-100 text-violet-700 flex items-center justify-center text-[10px] font-bold">✓</span>
                  {f}
                </li>
              ))}
            </ul>
            <Link to="/register" className="inline-block mt-6 bg-slate-900 hover:bg-slate-800 text-white font-bold px-6 py-3 rounded-xl text-sm transition">
              Register as Employer →
            </Link>
          </div>
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-bold text-violet-600 bg-violet-50 px-2.5 py-1 rounded">HR Dashboard Preview</span>
              <span className="text-xs text-slate-400">Live</span>
            </div>
            {[
              { n: 'Rahul Sharma', r: 'Frontend Developer', s: 'Shortlisted', c: 'bg-emerald-50 text-emerald-700' },
              { n: 'Priya Patel', r: 'Data Analyst', s: 'Under Review', c: 'bg-blue-50 text-blue-700' },
              { n: 'Amit Kumar', r: 'Python Developer', s: 'Interview', c: 'bg-purple-50 text-purple-700' },
            ].map((a) => (
              <div key={a.n} className="flex items-center justify-between border border-slate-200 rounded-xl p-3 mb-2">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-violet-50 text-violet-700 font-bold text-xs flex items-center justify-center">
                    {a.n.split(' ').map((x) => x[0]).join('')}
                  </div>
                  <div>
                    <p className="text-sm font-bold text-slate-800">{a.n}</p>
                    <p className="text-xs text-slate-500">{a.r}</p>
                  </div>
                </div>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${a.c}`}>{a.s}</span>
              </div>
            ))}
            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
              <span>Active jobs: 12</span>
              <span className="font-bold text-violet-600">Manage applicants →</span>
            </div>
          </div>
        </div>
      </section>

      {/* ============ 11. TESTIMONIALS ============ */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="text-xs font-bold uppercase tracking-wider text-violet-600">Success Stories</span>
          <h2 className="text-3xl font-extrabold text-slate-900 mt-2">Loved by students & recruiters</h2>
          <p className="text-slate-500 text-sm mt-2">
            Students, freshers, professionals, and hiring teams are already growing on JobHub.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {TESTIMONIALS.map((t) => (
            <div key={t.name} className="bg-white border border-slate-200 rounded-2xl p-6 hover:shadow-md transition">
              <div className="text-amber-400 text-sm mb-3">★★★★★</div>
              <p className="text-sm text-slate-700 leading-relaxed">"{t.quote}"</p>
              <div className="mt-5 pt-4 border-t border-slate-100 flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-violet-100 text-violet-700 font-bold text-xs flex items-center justify-center">
                  {t.name.split(' ').map((x) => x[0]).join('')}
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-900">{t.name}</p>
                  <p className="text-xs text-slate-500">{t.role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ============ 12. FAQ ============ */}
      <section className="bg-slate-50 border-t border-slate-200 py-16">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <span className="text-xs font-bold uppercase tracking-wider text-violet-600">FAQ</span>
            <h2 className="text-3xl font-extrabold text-slate-900 mt-2">Frequently asked questions</h2>
          </div>
          <div className="space-y-3">
            {FAQS.map((f, i) => (
              <div key={i} className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
                <button
                  onClick={() => setOpenFaq(openFaq === i ? -1 : i)}
                  className="w-full flex items-center justify-between text-left px-5 py-4 font-bold text-slate-900 hover:bg-slate-50 transition"
                >
                  <span className="text-sm">{f.q}</span>
                  <span className="text-violet-600 text-lg">{openFaq === i ? '−' : '+'}</span>
                </button>
                {openFaq === i && <div className="px-5 pb-4 text-sm text-slate-600 leading-relaxed">{f.a}</div>}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============ 13. FINAL CTA ============ */}
      <section className="bg-gradient-to-r from-violet-600 via-purple-600 to-indigo-700 text-white py-16">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-extrabold">Take control of your job search today</h2>
          <p className="text-violet-100 text-sm mt-3 max-w-xl mx-auto">
            Join thousands of candidates and employers building careers on NEWGEN JOBHUB.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link to="/register" className="bg-white text-violet-700 font-bold px-6 py-3 rounded-xl text-sm hover:bg-violet-50 transition">
              Get Started Free
            </Link>
            <Link to="/jobs" className="bg-white/10 border border-white/25 text-white font-bold px-6 py-3 rounded-xl text-sm hover:bg-white/20 transition">
              Browse Jobs
            </Link>
          </div>
        </div>
      </section>

      {/* ============ 14. FOOTER ============ */}
      <footer className="bg-slate-950 text-slate-400">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-600 to-indigo-700 flex items-center justify-center text-white font-extrabold text-sm">JH</div>
              <span className="text-lg font-extrabold text-white">Job<span className="text-violet-400">Hub</span></span>
            </div>
            <p className="text-xs leading-relaxed">
              NEWGEN JOBHUB — Job Portal + Learning Platform + Candidate Marketplace by Haleso Tech.
            </p>
          </div>
          <div>
            <h4 className="text-white font-bold text-sm mb-3">For Candidates</h4>
            <ul className="space-y-2 text-xs">
              <li><Link to="/jobs" className="hover:text-white transition">Browse Jobs</Link></li>
              <li><Link to="/learning" className="hover:text-white transition">Learning Hub</Link></li>
              <li><Link to="/register" className="hover:text-white transition">Create Profile</Link></li>
              <li><Link to="/login" className="hover:text-white transition">Login</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="text-white font-bold text-sm mb-3">For Employers</h4>
            <ul className="space-y-2 text-xs">
              <li><Link to="/register" className="hover:text-white transition">Post a Job</Link></li>
              <li><Link to="/marketplace" className="hover:text-white transition">Candidate Marketplace</Link></li>
              <li><Link to="/login" className="hover:text-white transition">HR Login</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="text-white font-bold text-sm mb-3">Platform</h4>
            <ul className="space-y-2 text-xs">
              <li><Link to="/learning" className="hover:text-white transition">Curated Roadmaps</Link></li>
              <li><Link to="/jobs" className="hover:text-white transition">Featured Jobs</Link></li>
              <li><Link to="/register" className="hover:text-white transition">Start Free</Link></li>
            </ul>
          </div>
        </div>
        <div className="border-t border-slate-800 py-5 text-center text-xs">
          © {new Date().getFullYear()} NEWGEN JOBHUB · Built by Haleso Tech. All rights reserved.
        </div>
      </footer>
    </div>
  );
}