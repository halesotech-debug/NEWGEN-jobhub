import { useEffect, useState, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import axiosClient from '../api/axiosClient';

const JOB_TYPES = ['Full-time', 'Part-time', 'Internship', 'Contract', 'Freelance', 'Remote'];

export default function BrowseJobs() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Filter states (initialized from URL ?q= & ?location=)
  const [q, setQ] = useState(searchParams.get('q') || '');
  const [locationInput, setLocationInput] = useState(searchParams.get('location') || '');
  const [selectedTypes, setSelectedTypes] = useState([]);
  const [experienceFilter, setExperienceFilter] = useState('');
  const [salaryMin, setSalaryMin] = useState('');
  const [sortBy, setSortBy] = useState('recent');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  // Sync URL → state when the URL changes (e.g., from homepage search)
  useEffect(() => {
    setQ(searchParams.get('q') || '');
    setLocationInput(searchParams.get('location') || '');
  }, [searchParams]);

  // Fetch all jobs
  useEffect(() => {
    setLoading(true);
    setError('');
    axiosClient
      .get('/jobs?size=100')
      .then((res) => {
        const list = res.data?.content || res.data || [];
        setJobs(Array.isArray(list) ? list : []);
      })
      .catch((err) => {
        console.error('Failed to load jobs', err);
        setError('Could not load jobs right now. Please try again.');
      })
      .finally(() => setLoading(false));
  }, []);

  // Apply filters + sorting
  const filteredJobs = useMemo(() => {
    let list = [...jobs];

    // Search by title / skills / company
    if (q.trim()) {
      const needle = q.trim().toLowerCase();
      list = list.filter((j) => {
        const title = (j.title || '').toLowerCase();
        const skills = (j.requiredSkills || '').toLowerCase();
        const company = (j.companyName || j.company?.name || '').toLowerCase();
        return title.includes(needle) || skills.includes(needle) || company.includes(needle);
      });
    }

    // Location
    if (locationInput.trim()) {
      const needle = locationInput.trim().toLowerCase();
      list = list.filter((j) => (j.location || '').toLowerCase().includes(needle));
    }

    // Job type multi-select
    if (selectedTypes.length > 0) {
      list = list.filter((j) => {
        const jt = (j.jobType || '').toLowerCase();
        return selectedTypes.some((t) => jt === t.toLowerCase());
      });
    }

    // Experience filter
    if (experienceFilter) {
      list = list.filter((j) =>
        (j.experienceRequired || '').toLowerCase().includes(experienceFilter.toLowerCase())
      );
    }

    // Salary min (rough parse)
    if (salaryMin) {
      const min = parseFloat(salaryMin);
      list = list.filter((j) => {
        if (!j.salaryRange) return false;
        const match = j.salaryRange.match(/\d+/g);
        if (!match) return false;
        const max = Math.max(...match.map(Number));
        return max >= min;
      });
    }

    // Sort
    if (sortBy === 'recent') {
      list.sort((a, b) => (b.id || 0) - (a.id || 0));
    } else if (sortBy === 'salary') {
      list.sort((a, b) => {
        const sa = (a.salaryRange || '').match(/\d+/g);
        const sb = (b.salaryRange || '').match(/\d+/g);
        return (Math.max(...(sb ? sb.map(Number) : [0]))) - (Math.max(...(sa ? sa.map(Number) : [0])));
      });
    } else if (sortBy === 'title') {
      list.sort((a, b) => (a.title || '').localeCompare(b.title || ''));
    }

    return list;
  }, [jobs, q, locationInput, selectedTypes, experienceFilter, salaryMin, sortBy]);

  // Update URL when q or location changes (debounced manually via Apply)
  const applyUrlSearch = () => {
    const params = new URLSearchParams();
    if (q.trim()) params.set('q', q.trim());
    if (locationInput.trim()) params.set('location', locationInput.trim());
    setSearchParams(params);
  };

  const toggleType = (t) => {
    setSelectedTypes((prev) =>
      prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t]
    );
  };

  const clearAll = () => {
    setQ('');
    setLocationInput('');
    setSelectedTypes([]);
    setExperienceFilter('');
    setSalaryMin('');
    setSortBy('recent');
    setSearchParams({});
  };

  const activeFilterCount =
    (q ? 1 : 0) +
    (locationInput ? 1 : 0) +
    selectedTypes.length +
    (experienceFilter ? 1 : 0) +
    (salaryMin ? 1 : 0);

  const handleTopSearch = (e) => {
    e.preventDefault();
    applyUrlSearch();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-slate-900">Browse Jobs</h1>
        <p className="text-sm text-slate-500 mt-1">
          Discover opportunities matched to your skills and goals
        </p>
      </div>

      {/* Top Search bar */}
      <form
        onSubmit={handleTopSearch}
        className="bg-white border border-slate-200 rounded-2xl p-2 shadow-sm flex flex-col md:flex-row gap-2 mb-6"
      >
        <div className="flex items-center flex-1 px-3 gap-2">
          <span className="text-slate-400">🔍</span>
          <input
            type="text"
            placeholder="Search by title, skill or company"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            className="w-full py-2.5 text-sm focus:outline-none"
          />
        </div>
        <div className="hidden md:block w-px bg-slate-200 my-2" />
        <div className="flex items-center px-3 gap-2">
          <span className="text-slate-400">📍</span>
          <input
            type="text"
            placeholder="Location"
            value={locationInput}
            onChange={(e) => setLocationInput(e.target.value)}
            className="w-full md:w-40 py-2.5 text-sm focus:outline-none"
          />
        </div>
        <button
          type="submit"
          className="bg-violet-600 hover:bg-violet-700 text-white font-bold px-6 py-2.5 rounded-xl text-sm transition"
        >
          Search
        </button>
        <button
          type="button"
          onClick={() => setMobileFiltersOpen(true)}
          className="md:hidden bg-slate-100 text-slate-700 font-bold px-4 py-2.5 rounded-xl text-sm"
        >
          ⚙ Filters {activeFilterCount > 0 && `(${activeFilterCount})`}
        </button>
      </form>

      {/* Active filter chips */}
      {activeFilterCount > 0 && (
        <div className="flex flex-wrap items-center gap-2 mb-6">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Active:</span>
          {q && (
            <Chip label={`"${q}"`} onClear={() => { setQ(''); applyUrlSearch(); }} />
          )}
          {locationInput && (
            <Chip label={`📍 ${locationInput}`} onClear={() => { setLocationInput(''); applyUrlSearch(); }} />
          )}
          {selectedTypes.map((t) => (
            <Chip key={t} label={t} onClear={() => toggleType(t)} />
          ))}
          {experienceFilter && (
            <Chip label={`Exp: ${experienceFilter}`} onClear={() => setExperienceFilter('')} />
          )}
          {salaryMin && (
            <Chip label={`Min ₹${salaryMin}`} onClear={() => setSalaryMin('')} />
          )}
          <button onClick={clearAll} className="text-xs font-bold text-violet-600 hover:underline ml-2">
            Clear all
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Sidebar Filters (desktop) */}
        <aside className="hidden lg:block">
          <div className="bg-white border border-slate-200 rounded-2xl p-5 sticky top-24 space-y-6">
            <FilterSection title="Job Type">
              <div className="space-y-2">
                {JOB_TYPES.map((t) => (
                  <label key={t} className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={selectedTypes.includes(t)}
                      onChange={() => toggleType(t)}
                      className="rounded border-slate-300 text-violet-600 focus:ring-violet-500"
                    />
                    {t}
                  </label>
                ))}
              </div>
            </FilterSection>

            <FilterSection title="Experience">
              <select
                value={experienceFilter}
                onChange={(e) => setExperienceFilter(e.target.value)}
                className="w-full p-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-violet-500"
              >
                <option value="">Any</option>
                <option value="fresher">Fresher</option>
                <option value="0-1">0–1 years</option>
                <option value="1-3">1–3 years</option>
                <option value="3-5">3–5 years</option>
                <option value="5+">5+ years</option>
              </select>
            </FilterSection>

            <FilterSection title="Min Salary (₹/year)">
              <input
                type="number"
                placeholder="e.g. 300000"
                value={salaryMin}
                onChange={(e) => setSalaryMin(e.target.value)}
                className="w-full p-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-violet-500"
              />
            </FilterSection>

            <FilterSection title="Sort by">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="w-full p-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-violet-500"
              >
                <option value="recent">Newest first</option>
                <option value="salary">Highest salary</option>
                <option value="title">Title A–Z</option>
              </select>
            </FilterSection>

            <button
              onClick={clearAll}
              className="w-full py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition"
            >
              Reset All Filters
            </button>
          </div>
        </aside>

        {/* Job list */}
        <main className="lg:col-span-3">
          <div className="flex items-center justify-between mb-4">
            <p className="text-sm text-slate-500">
              Showing <strong className="text-slate-900">{filteredJobs.length}</strong> of {jobs.length} jobs
            </p>
          </div>

          {loading && (
            <div className="space-y-4">
              {[1, 2, 3, 4].map((n) => (
                <div key={n} className="h-32 rounded-2xl bg-slate-100 animate-pulse" />
              ))}
            </div>
          )}

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 rounded-2xl p-5 text-sm">
              {error}
            </div>
          )}

          {!loading && !error && filteredJobs.length === 0 && (
            <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center">
              <p className="text-4xl mb-3">🔍</p>
              <h3 className="font-bold text-slate-800 text-lg">No jobs match your filters</h3>
              <p className="text-sm text-slate-500 mt-1">
                Try adjusting keywords or clearing filters.
              </p>
              <button
                onClick={clearAll}
                className="mt-4 bg-violet-600 hover:bg-violet-700 text-white font-bold px-5 py-2.5 rounded-xl text-sm"
              >
                Clear Filters
              </button>
            </div>
          )}

          {!loading && !error && filteredJobs.length > 0 && (
            <div className="space-y-4">
              {filteredJobs.map((j) => (
                <Link
                  key={j.id}
                  to={`/jobs/${j.id}`}
                  className="group block bg-white border border-slate-200 rounded-2xl p-5 hover:border-violet-400 hover:shadow-lg transition"
                >
                  <div className="flex items-start gap-4">
                    {/* Avatar */}
                    <div className="w-12 h-12 rounded-xl bg-violet-50 text-violet-700 font-extrabold text-sm flex items-center justify-center shrink-0">
                      {(j.companyName || j.company?.name || j.title || 'JH').slice(0, 2).toUpperCase()}
                    </div>

                    {/* Main info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <h3 className="font-bold text-slate-900 text-lg group-hover:text-violet-600 transition leading-tight">
                            {j.title}
                          </h3>
                          <p className="text-sm text-slate-500 mt-0.5">
                            {j.companyName || j.company?.name || 'Company'} · {j.location || 'Location'}
                          </p>
                        </div>
                        {j.salaryRange && (
                          <span className="text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 px-3 py-1 rounded-lg shrink-0">
                            {j.salaryRange}
                          </span>
                        )}
                      </div>

                      {/* Meta */}
                      <div className="flex flex-wrap gap-2 mt-3">
                        {j.jobType && (
                          <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700">
                            {j.jobType}
                          </span>
                        )}
                        {j.experienceRequired && (
                          <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700">
                            {j.experienceRequired}
                          </span>
                        )}
                        {j.qualification && (
                          <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-700">
                            {j.qualification}
                          </span>
                        )}
                      </div>

                      {/* Skills */}
                      {j.requiredSkills && (
                        <div className="flex flex-wrap gap-1.5 mt-3">
                          {j.requiredSkills
                            .split(/[,;]+/)
                            .filter(Boolean)
                            .slice(0, 6)
                            .map((sk, i) => (
                              <span
                                key={i}
                                className="text-[10px] font-semibold bg-violet-50 text-violet-700 px-2 py-0.5 rounded-md"
                              >
                                {sk.trim()}
                              </span>
                            ))}
                          {j.requiredSkills.split(/[,;]+/).filter(Boolean).length > 6 && (
                            <span className="text-[10px] font-semibold text-slate-400">
                              +{j.requiredSkills.split(/[,;]+/).filter(Boolean).length - 6} more
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Footer */}
                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                    <span className="text-xs text-slate-500">
                      {j.applicationDeadline ? `Apply by ${j.applicationDeadline}` : 'Open until filled'}
                    </span>
                    <span className="text-xs font-bold text-violet-600 group-hover:translate-x-0.5 transition">
                      View Details →
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </main>
      </div>

      {/* Mobile filter drawer */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 lg:hidden" onClick={() => setMobileFiltersOpen(false)}>
          <div
            className="absolute right-0 top-0 bottom-0 w-80 bg-white p-5 overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-bold text-slate-900">Filters</h3>
              <button
                onClick={() => setMobileFiltersOpen(false)}
                className="text-slate-500 hover:text-slate-800 text-2xl leading-none"
              >
                ×
              </button>
            </div>
            <div className="space-y-6">
              <FilterSection title="Job Type">
                <div className="space-y-2">
                  {JOB_TYPES.map((t) => (
                    <label key={t} className="flex items-center gap-2 text-sm text-slate-700">
                      <input
                        type="checkbox"
                        checked={selectedTypes.includes(t)}
                        onChange={() => toggleType(t)}
                        className="rounded border-slate-300 text-violet-600"
                      />
                      {t}
                    </label>
                  ))}
                </div>
              </FilterSection>

              <FilterSection title="Experience">
                <select
                  value={experienceFilter}
                  onChange={(e) => setExperienceFilter(e.target.value)}
                  className="w-full p-2 text-sm border border-slate-200 rounded-lg"
                >
                  <option value="">Any</option>
                  <option value="fresher">Fresher</option>
                  <option value="0-1">0–1 years</option>
                  <option value="1-3">1–3 years</option>
                  <option value="3-5">3–5 years</option>
                  <option value="5+">5+ years</option>
                </select>
              </FilterSection>

              <FilterSection title="Min Salary (₹/year)">
                <input
                  type="number"
                  placeholder="e.g. 300000"
                  value={salaryMin}
                  onChange={(e) => setSalaryMin(e.target.value)}
                  className="w-full p-2 text-sm border border-slate-200 rounded-lg"
                />
              </FilterSection>

              <FilterSection title="Sort by">
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="w-full p-2 text-sm border border-slate-200 rounded-lg"
                >
                  <option value="recent">Newest first</option>
                  <option value="salary">Highest salary</option>
                  <option value="title">Title A–Z</option>
                </select>
              </FilterSection>
            </div>

            <div className="mt-6 flex gap-2">
              <button
                onClick={clearAll}
                className="flex-1 py-2 rounded-lg bg-slate-100 text-slate-700 text-xs font-bold"
              >
                Reset
              </button>
              <button
                onClick={() => setMobileFiltersOpen(false)}
                className="flex-1 py-2 rounded-lg bg-violet-600 text-white text-xs font-bold"
              >
                Apply
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ---------- Small presentational helpers ---------- */

function FilterSection({ title, children }) {
  return (
    <div>
      <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">{title}</h4>
      {children}
    </div>
  );
}

function Chip({ label, onClear }) {
  return (
    <span className="inline-flex items-center gap-1 bg-violet-50 text-violet-700 border border-violet-200 px-2.5 py-1 rounded-full text-xs font-semibold">
      {label}
      <button
        onClick={onClear}
        className="text-violet-500 hover:text-violet-900 font-bold leading-none"
      >
        ×
      </button>
    </span>
  );
}