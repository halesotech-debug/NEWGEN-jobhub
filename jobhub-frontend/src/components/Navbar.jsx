import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';

function decodeJwt(token) {
  try {
    const payload = token.split('.')[1];
    const base64 = payload.replace(/-/g, '+').replace(/_/g, '/');
    return JSON.parse(atob(base64));
  } catch {
    return null;
  }
}

export default function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [role, setRole] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem('token');
    let r = null;
    if (token) {
      const payload = decodeJwt(token);
      r = payload?.role || payload?.authorities?.[0] || payload?.roles?.[0] || null;
    }
    if (!r) r = localStorage.getItem('role');
    const normalized = (r || '').toString().toUpperCase().replace(/^ROLE_/, '');
    setRole(normalized || null);
  }, [location.pathname]);

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    localStorage.removeItem('email');
    navigate('/login');
  };

  const studentLinks = [
    { name: 'Dashboard', path: '/dashboard' },
    { name: 'Browse Jobs', path: '/jobs' },
    { name: 'My Applications', path: '/my-applications' },
    { name: 'Learning Hub', path: '/learning' },
    { name: 'My Profile', path: '/profile' },
  ];

  const hrLinks = [
    { name: 'HR Dashboard', path: '/hr-dashboard' },   // ✅ fixed
    { name: 'Post Job', path: '/post-job' },
    { name: 'Manage Applicants', path: '/manage-applicants' },
    { name: 'Candidate Marketplace', path: '/marketplace' },
    { name: 'Company Profile', path: '/company-profile' },
  ];

  const adminLinks = [
    { name: 'Admin Dashboard', path: '/admin' },
    { name: 'Job Approvals', path: '/admin/jobs/approval' },
    { name: 'Platform Settings', path: '/admin/settings' },
  ];

  const links =
    role === 'HR' ? hrLinks :
    role === 'ADMIN' ? adminLinks :
    studentLinks;

  const isActive = (path) =>
    location.pathname === path || location.pathname.startsWith(path + '/');

  return (
    <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-slate-200 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-600 to-indigo-700 flex items-center justify-center text-white font-extrabold text-sm shadow-sm">
              JH
            </div>
            <span className="text-lg font-extrabold tracking-tight text-slate-900">
              NEWGEN<span className="text-violet-600">JOBHub</span>
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-1">
            {links.map((l) => (
              <Link
                key={l.path}
                to={l.path}
                className={`px-3.5 py-2 rounded-lg text-sm font-semibold transition ${
                  isActive(l.path)
                    ? 'bg-violet-50 text-violet-700'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                {l.name}
              </Link>
            ))}
          </nav>

          <div className="hidden md:flex items-center gap-3">
            {role && (
              <span className="text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 border border-slate-200">
                {role}
              </span>
            )}
            <button
              onClick={logout}
              className="px-4 py-2 rounded-xl text-sm font-bold bg-slate-900 text-white hover:bg-slate-800 transition"
            >
              Logout
            </button>
          </div>

          <button
            className="md:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle menu"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {mobileOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden bg-white border-t border-slate-200 px-4 py-3 space-y-1">
          {links.map((l) => (
            <Link
              key={l.path}
              to={l.path}
              onClick={() => setMobileOpen(false)}
              className={`block px-3 py-2 rounded-lg text-sm font-semibold ${
                isActive(l.path) ? 'bg-violet-50 text-violet-700' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {l.name}
            </Link>
          ))}
          <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
            {role && (
              <span className="text-xs font-bold uppercase px-2 py-1 rounded bg-slate-100 text-slate-700">
                {role}
              </span>
            )}
            <button
              onClick={logout}
              className="px-4 py-1.5 rounded-lg text-sm font-bold bg-slate-900 text-white"
            >
              Logout
            </button>
          </div>
        </div>
      )}
    </header>
  );
}