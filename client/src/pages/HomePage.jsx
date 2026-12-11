import { useState, useEffect, useCallback, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  MapPin,
  Briefcase,
  Focus,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  X,
  ZoomIn as ZoomInIcon,
  ZoomOut as ZoomOutIcon
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';
import JobCard from '../components/JobCard';
import CustomDropdown from '../components/CustomDropdown';
import CategoryBadge from '../components/CategoryBadge';
import ErrorAlert from '../components/ErrorAlert';
import EmptyState from '../components/EmptyState';
import { JobGridSkeleton } from '../components/Skeleton';
import { navigateWithTransition } from '../utils/viewTransition';

const CATEGORIES = [
  { id: 'All', label: 'All roles' },
  { id: 'Backend', label: 'Backend' },
  { id: 'Frontend', label: 'Frontend' },
  { id: 'AI/ML', label: 'AI & ML' },
  { id: 'DevOps', label: 'DevOps' },
  { id: 'Data Engineering', label: 'Data Engineering' }
];

const TYPE_OPTIONS = [
  { value: '', label: 'All types' },
  { value: 'full-time', label: 'Full-time' },
  { value: 'part-time', label: 'Part-time' },
  { value: 'internship', label: 'Internship' }
];

const CANDIDATE_STEPS = [
  {
    num: '01',
    title: 'Build a structured skill profile',
    desc: 'Write your engineering bio once and run Hugging Face NLP extraction to turn plain text into searchable skills.'
  },
  {
    num: '02',
    title: 'Rank roles by semantic skill match',
    desc: 'Cosine similarity compares your skills against role requirements so high-fit positions surface immediately.'
  },
  {
    num: '03',
    title: 'Apply with live slot transparency',
    desc: 'Every posting displays exact open slots. Atomic database reservation prevents oversubscription during bursts.'
  }
];

const RECRUITER_STEPS = [
  {
    num: '01',
    title: 'Publish verified engineering roles',
    desc: 'Define required competencies, compensation, and exact slot capacity. Zero-shot classification tags each domain.'
  },
  {
    num: '02',
    title: 'Review applicants in one workspace',
    desc: 'Inspect cover letters, candidate skills, and shortlist or decline applicants with instant status updates.'
  },
  {
    num: '03',
    title: 'Keep capacity accurate automatically',
    desc: 'Remaining slots decrement atomically as applications arrive and close cleanly once capacity is met.'
  }
];

export default function HomePage() {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [jobs, setJobs] = useState([]);
  const [recommended, setRecommended] = useState([]);
  const [loadingJobs, setLoadingJobs] = useState(true);
  const [jobsError, setJobsError] = useState('');
  const [loadingRec, setLoadingRec] = useState(false);

  const [keyword, setKeyword] = useState('');
  const [location, setLocation] = useState('');
  const [type, setType] = useState('');
  const [category, setCategory] = useState('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);

  // Signature detail state: interactive optical focus frame in hero
  const [focusIndex, setFocusIndex] = useState(0);
  const [isZoomed, setIsZoomed] = useState(true);

  const jobsSectionRef = useRef(null);

  const fetchJobs = useCallback(
    async (overrides = {}, showSpinner = true) => {
      if (showSpinner) {
        setLoadingJobs(true);
        setJobsError('');
      }
      try {
        const qKeyword = overrides.keyword !== undefined ? overrides.keyword : keyword;
        const qLocation = overrides.location !== undefined ? overrides.location : location;
        const qType = overrides.type !== undefined ? overrides.type : type;
        const qCategory = overrides.category !== undefined ? overrides.category : category;
        const qPage = overrides.page !== undefined ? overrides.page : page;

        const params = new URLSearchParams();
        if (qKeyword && qKeyword.trim()) params.append('keyword', qKeyword.trim());
        if (qLocation && qLocation.trim()) params.append('location', qLocation.trim());
        if (qType && qType.trim()) params.append('type', qType.trim());
        if (qCategory && qCategory !== 'All' && qCategory.trim()) params.append('category', qCategory.trim());
        params.append('page', qPage);
        params.append('limit', 8);

        const res = await api.get(`/jobs?${params.toString()}`);
        const list = Array.isArray(res.data?.jobs) ? res.data.jobs : [];
        setJobs(list);
        setTotal(res.data?.total ?? list.length);
        setFocusIndex(0);
        setJobsError('');
      } catch (err) {
        setJobsError(err.response?.data?.message || 'Unable to load open positions right now.');
        setJobs([]);
        setTotal(0);
      } finally {
        setLoadingJobs(false);
      }
    },
    [keyword, location, type, category, page]
  );

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await api.get('/jobs?page=1&limit=8');
        if (!active) return;
        const list = Array.isArray(res.data?.jobs) ? res.data.jobs : [];
        setJobs(list);
        setTotal(res.data?.total ?? list.length);
      } catch (err) {
        if (active) setJobsError(err.response?.data?.message || 'Unable to load open positions right now.');
      } finally {
        if (active) setLoadingJobs(false);
      }
    })();
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!isAuthenticated || user?.role !== 'jobSeeker') return;
    let active = true;
    (async () => {
      try {
        const res = await api.get('/jobs/recommended');
        if (active) setRecommended(Array.isArray(res.data?.jobs) ? res.data.jobs : []);
      } catch {
        if (active) setRecommended([]);
      } finally {
        if (active) setLoadingRec(false);
      }
    })();
    return () => { active = false; };
  }, [isAuthenticated, user?.role]);

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
    fetchJobs({ page: 1 });
    jobsSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleCategoryClick = (catId) => {
    const nextCat = catId === 'All' ? '' : catId;
    setCategory(nextCat);
    setPage(1);
    fetchJobs({ category: nextCat, page: 1 });
  };

  const handleResetFilters = () => {
    setKeyword('');
    setLocation('');
    setType('');
    setCategory('');
    setPage(1);
    fetchJobs({ keyword: '', location: '', type: '', category: '', page: 1 });
  };

  const removeFilter = (key) => {
    if (key === 'keyword') {
      setKeyword('');
      setPage(1);
      fetchJobs({ keyword: '', page: 1 });
    } else if (key === 'location') {
      setLocation('');
      setPage(1);
      fetchJobs({ location: '', page: 1 });
    } else if (key === 'type') {
      setType('');
      setPage(1);
      fetchJobs({ type: '', page: 1 });
    } else if (key === 'category') {
      setCategory('');
      setPage(1);
      fetchJobs({ category: '', page: 1 });
    }
  };

  const handlePageChange = (nextPage) => {
    setPage(nextPage);
    fetchJobs({ page: nextPage });
    jobsSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const hasActiveFilters = Boolean(keyword.trim() || location.trim() || type || (category && category !== 'All'));
  const totalPages = Math.max(1, Math.ceil(total / 8));

  // Focus Frame live job (from AI matches if candidate has them, else live openings)
  const focusPool = recommended.length > 0 ? recommended : jobs;
  const focusedJob = focusPool.length > 0 ? focusPool[focusIndex % focusPool.length] : null;
  const focusedRemaining = focusedJob
    ? focusedJob.remainingSlots !== undefined
      ? focusedJob.remainingSlots
      : focusedJob.totalSlots
    : 0;
  const focusedMatchPct =
    focusedJob && focusedJob.score !== undefined
      ? Math.min(100, Math.max(0, Math.round(focusedJob.score * 100)))
      : null;

  return (
    <div>
      {/* Section 1: Split Hero with Live ZoomIn Optical Focus Frame */}
      <section className="zi-hero">
        <div className="zi-container">
          <div className="zi-hero-grid">
            <div>
              <h1 className="zi-hero-title">
                Bring your next engineering role into{' '}
                <span className="zi-hero-accent">sharp focus</span>.
              </h1>
              <p className="zi-hero-lead">
                ZoomIn matches your technical skills to direct company openings with live slot
                availability, Hugging Face skill extraction, and transparent application tracking.
              </p>

              <div className="zi-hero-actions">
                <Link to="/jobs" className="zi-btn zi-btn-primary zi-btn-lg">
                  Explore open roles
                  <ArrowRight size={17} strokeWidth={1.75} aria-hidden="true" />
                </Link>
                {!isAuthenticated ? (
                  <Link to="/register" className="zi-btn zi-btn-secondary zi-btn-lg">
                    Get started
                  </Link>
                ) : user?.role === 'recruiter' ? (
                  <Link to="/recruiter/jobs/create" className="zi-btn zi-btn-secondary zi-btn-lg">
                    Post an opening
                  </Link>
                ) : (
                  <Link to="/jobs/recommended" className="zi-btn zi-btn-secondary zi-btn-lg">
                    View AI matches
                  </Link>
                )}
              </div>
            </div>

            {/* Right Column: Optical Focus Frame (Signature Detail) */}
            <div className="zi-focus-frame" data-zoomed={isZoomed ? 'true' : 'false'}>
              <span className="zi-bracket zi-bracket-tl" aria-hidden="true" />
              <span className="zi-bracket zi-bracket-tr" aria-hidden="true" />
              <span className="zi-bracket zi-bracket-br" aria-hidden="true" />
              <span className="zi-bracket zi-bracket-bl" aria-hidden="true" />

              <div className="zi-focus-header">
                <span className="zi-focus-status">
                  <Focus size={14} strokeWidth={2} aria-hidden="true" />
                  <span>
                    {focusedJob
                      ? `LIVE FOCUS ${String((focusIndex % focusPool.length) + 1).padStart(2, '0')}/${String(focusPool.length).padStart(2, '0')}`
                      : 'OPTICAL FOCUS'}
                  </span>
                </span>

                <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                  {focusPool.length > 1 && (
                    <button
                      type="button"
                      className="zi-btn zi-btn-sm zi-btn-ghost"
                      onClick={() => setFocusIndex((i) => (i + 1) % focusPool.length)}
                      aria-label="Preview next live opening"
                    >
                      Next role
                    </button>
                  )}
                  <button
                    type="button"
                    className="zi-btn zi-btn-sm zi-btn-subtle"
                    onClick={() => setIsZoomed((z) => !z)}
                    aria-expanded={isZoomed}
                  >
                    {isZoomed ? (
                      <>
                        <ZoomOutIcon size={14} strokeWidth={1.75} aria-hidden="true" />
                        Compact
                      </>
                    ) : (
                      <>
                        <ZoomInIcon size={14} strokeWidth={1.75} aria-hidden="true" />
                        Zoom in
                      </>
                    )}
                  </button>
                </div>
              </div>

              {loadingJobs ? (
                <div className="zi-focus-card" aria-label="Loading featured opening">
                  <div className="zi-skeleton" style={{ width: '68%', height: 20, marginBottom: 10 }} />
                  <div className="zi-skeleton" style={{ width: '40%', height: 14, marginBottom: 16 }} />
                  <div className="zi-skeleton" style={{ width: '100%', height: 52 }} />
                </div>
              ) : focusedJob ? (
                <div className="zi-focus-card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.75rem', alignItems: 'flex-start' }}>
                    <div>
                      <h2 style={{ fontSize: 'var(--text-lg)', fontWeight: 700, lineHeight: 1.25 }}>
                        {focusedJob.title}
                      </h2>
                      <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)', marginTop: 2 }}>
                        {focusedJob.company}
                      </p>
                    </div>
                    <CategoryBadge category={focusedJob.category} emphasis />
                  </div>

                  <div className="zi-job-card-meta" style={{ marginTop: '0.85rem' }}>
                    {focusedJob.location && (
                      <span className="zi-meta-chip">
                        <MapPin size={13} strokeWidth={1.75} aria-hidden="true" />
                        {focusedJob.location}
                      </span>
                    )}
                    {focusedJob.type && (
                      <span className="zi-meta-chip">
                        <Briefcase size={13} strokeWidth={1.75} aria-hidden="true" />
                        {focusedJob.type}
                      </span>
                    )}
                    {focusedJob.salary > 0 && (
                      <span className="zi-meta-chip zi-meta-salary zi-tabular">
                        ${Number(focusedJob.salary).toLocaleString()}/yr
                      </span>
                    )}
                  </div>

                  {/* Clip-path Optical Lens Reveal */}
                  <div className="zi-focus-lens-panel" data-collapsed={!isZoomed ? 'true' : 'false'}>
                    {focusedJob.description && (
                      <p
                        style={{
                          fontSize: 'var(--text-sm)',
                          color: 'var(--text-secondary)',
                          lineHeight: 'var(--leading-normal)'
                        }}
                      >
                        {focusedJob.description.length > 130
                          ? `${focusedJob.description.slice(0, 127).trim()}...`
                          : focusedJob.description}
                      </p>
                    )}

                    {Array.isArray(focusedJob.requirements) && focusedJob.requirements.length > 0 && (
                      <div className="zi-job-card-skills" style={{ marginTop: '0.75rem' }}>
                        {focusedJob.requirements.slice(0, 5).map((req, idx) => (
                          <span key={`${req}-${idx}`} className="zi-skill-tag zi-skill-tag-matched">
                            {req}
                          </span>
                        ))}
                      </div>
                    )}

                    {focusedMatchPct !== null && (
                      <div style={{ marginTop: '0.85rem' }}>
                        <div className="zi-match-row">
                          <span className="zi-match-label">Your AI skill alignment</span>
                          <span className="zi-match-pct">{focusedMatchPct}%</span>
                        </div>
                        <div className="zi-match-track" style={{ marginTop: 4 }}>
                          <div
                            className="zi-match-fill"
                            style={{ transform: `scaleX(${focusedMatchPct / 100})` }}
                          />
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="zi-focus-footer">
                    <span
                      className={`zi-pill ${
                        focusedRemaining === 0 || focusedJob.status === 'closed'
                          ? 'zi-pill-danger'
                          : 'zi-pill-open'
                      } zi-tabular`}
                    >
                      <span className="zi-pill-dot" aria-hidden="true" />
                      {focusedRemaining === 0 || focusedJob.status === 'closed'
                        ? 'Capacity filled'
                        : `${focusedRemaining} of ${focusedJob.totalSlots || focusedRemaining} slots open`}
                    </span>

                    <button
                      type="button"
                      className="zi-btn zi-btn-sm zi-btn-secondary"
                      onClick={() => navigateWithTransition(navigate, `/jobs/${focusedJob._id}`)}
                    >
                      Inspect opening
                      <ArrowRight size={14} strokeWidth={1.75} aria-hidden="true" />
                    </button>
                  </div>
                </div>
              ) : (
                <div className="zi-focus-card">
                  <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)' }}>
                    No openings matched your current filter. Clear filters or browse the full directory to inspect live roles.
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Search Console */}
          <form onSubmit={handleSearch} className="zi-search-bar" role="search" aria-label="Search open positions">
            <div className="zi-search-cell">
              <label htmlFor="home-keyword" className="zi-search-label">Role or skill</label>
              <input
                id="home-keyword"
                type="text"
                className="zi-input"
                placeholder="Backend, React, Kubernetes"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
              />
            </div>

            <div className="zi-search-cell">
              <label htmlFor="home-location" className="zi-search-label">Location</label>
              <input
                id="home-location"
                type="text"
                className="zi-input"
                placeholder="Cairo, Berlin, Remote"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
              />
            </div>

            <div className="zi-search-cell">
              <CustomDropdown
                id="home-type"
                label="Employment type"
                options={TYPE_OPTIONS}
                value={type}
                onChange={(e) => setType(e.target.value)}
                placeholder="All types"
              />
            </div>

            <button type="submit" className="zi-btn zi-btn-primary">
              <Search size={16} strokeWidth={1.75} aria-hidden="true" />
              Search
            </button>
          </form>

          {/* Domain Filter Tabs (Zero animation on high-frequency clicks) */}
          <div className="zi-category-row" role="group" aria-label="Filter by engineering domain">
            {CATEGORIES.map((cat) => {
              const active = category === cat.id || (!category && cat.id === 'All');
              return (
                <button
                  key={cat.id}
                  type="button"
                  className="zi-cat-tab"
                  aria-pressed={active}
                  onClick={() => handleCategoryClick(cat.id)}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Section 2: Personalized AI Matches (Signed-in Candidates) */}
      {isAuthenticated && user?.role === 'jobSeeker' && (
        <section className="zi-section">
          <div className="zi-container">
            <div className="zi-section-head">
              <div>
                <h2 className="zi-section-title">Matched to your skills</h2>
                <p className="zi-section-sub">
                  Ranked by cosine similarity between your profile skills and active role requirements.
                </p>
              </div>
              <Link to="/profile" className="zi-btn zi-btn-sm zi-btn-secondary">
                Update profile skills
                <ArrowRight size={14} strokeWidth={1.75} aria-hidden="true" />
              </Link>
            </div>

            {loadingRec ? (
              <JobGridSkeleton count={2} />
            ) : recommended.length === 0 ? (
              <EmptyState
                icon={Focus}
                title="No personalized matches yet"
                description="Add technical skills or run AI bio extraction on your profile to rank matching roles."
                action={
                  <Link to="/profile" className="zi-btn zi-btn-primary">
                    Open profile skills
                  </Link>
                }
              />
            ) : (
              <div className="zi-jobs-grid">
                {recommended.slice(0, 4).map((job, idx) => (
                  <JobCard key={job._id} job={job} index={idx} />
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* Section 3: Open Positions Directory */}
      <section ref={jobsSectionRef} className="zi-section" id="open-positions">
        <div className="zi-container">
          <div className="zi-section-head">
            <div>
              <h2 className="zi-section-title">Open engineering positions</h2>
              <p className="zi-section-sub zi-tabular">
                {loadingJobs
                  ? 'Fetching verified roles...'
                  : `${total} ${total === 1 ? 'opening' : 'openings'} available`}
              </p>
            </div>
            <Link to="/jobs" className="zi-btn zi-btn-sm zi-btn-secondary">
              Full directory
              <ArrowRight size={14} strokeWidth={1.75} aria-hidden="true" />
            </Link>
          </div>

          {hasActiveFilters && (
            <div className="zi-filter-chips" aria-label="Active filters">
              {keyword.trim() && (
                <button type="button" className="zi-filter-chip" onClick={() => removeFilter('keyword')}>
                  Skill: {keyword.trim()} <X size={13} strokeWidth={2} />
                </button>
              )}
              {location.trim() && (
                <button type="button" className="zi-filter-chip" onClick={() => removeFilter('location')}>
                  Location: {location.trim()} <X size={13} strokeWidth={2} />
                </button>
              )}
              {type && (
                <button type="button" className="zi-filter-chip" onClick={() => removeFilter('type')}>
                  Type: {type} <X size={13} strokeWidth={2} />
                </button>
              )}
              {category && (
                <button type="button" className="zi-filter-chip" onClick={() => removeFilter('category')}>
                  Domain: {category} <X size={13} strokeWidth={2} />
                </button>
              )}
              <button type="button" className="zi-btn zi-btn-sm zi-btn-ghost" onClick={handleResetFilters}>
                Clear all
              </button>
            </div>
          )}

          <ErrorAlert message={jobsError} onRetry={() => fetchJobs()} />

          {loadingJobs ? (
            <JobGridSkeleton count={6} />
          ) : jobs.length === 0 ? (
            <EmptyState
              icon={Search}
              title="No matching openings found"
              description="Try widening your keyword, location, or domain filters to see more roles."
              action={
                hasActiveFilters ? (
                  <button type="button" className="zi-btn zi-btn-primary" onClick={handleResetFilters}>
                    Reset filters
                  </button>
                ) : (
                  <Link to="/register" className="zi-btn zi-btn-primary">
                    Get started
                  </Link>
                )
              }
            />
          ) : (
            <>
              <div className="zi-jobs-grid">
                {jobs.map((job, idx) => (
                  <JobCard key={job._id} job={job} index={idx} />
                ))}
              </div>

              {totalPages > 1 && (
                <div className="zi-pagination">
                  <span style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)' }} className="zi-tabular">
                    Page {page} of {totalPages}
                  </span>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button
                      type="button"
                      className="zi-btn zi-btn-sm zi-btn-secondary"
                      disabled={page <= 1}
                      onClick={() => handlePageChange(page - 1)}
                    >
                      <ChevronLeft size={15} strokeWidth={1.75} aria-hidden="true" />
                      Previous
                    </button>
                    <button
                      type="button"
                      className="zi-btn zi-btn-sm zi-btn-secondary"
                      disabled={page >= totalPages}
                      onClick={() => handlePageChange(page + 1)}
                    >
                      Next
                      <ChevronRight size={15} strokeWidth={1.75} aria-hidden="true" />
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </section>

      {/* Section 4: Asymmetric 2-Track Hiring Workflow Timeline (Distinct Layout Family) */}
      <section className="zi-section zi-section-alt">
        <div className="zi-container">
          <div className="zi-section-head">
            <div>
              <h2 className="zi-section-title">How ZoomIn works end to end</h2>
              <p className="zi-section-sub">
                Built around transparent candidate profiles and concurrency-safe hiring workflows.
              </p>
            </div>
          </div>

          <div className="zi-timeline-grid">
            <div className="zi-timeline-track">
              <h3 className="zi-timeline-track-title zi-timeline-track-title-accent">For candidates</h3>
              {CANDIDATE_STEPS.map((step) => (
                <div key={step.num} className="zi-timeline-step">
                  <span className="zi-step-num zi-tabular">{step.num}</span>
                  <div>
                    <h4 className="zi-step-heading">{step.title}</h4>
                    <p className="zi-step-desc">{step.desc}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="zi-timeline-track">
              <h3 className="zi-timeline-track-title">For hiring teams</h3>
              {RECRUITER_STEPS.map((step) => (
                <div key={step.num} className="zi-timeline-step">
                  <span className="zi-step-num zi-tabular">{step.num}</span>
                  <div>
                    <h4 className="zi-step-heading">{step.title}</h4>
                    <p className="zi-step-desc">{step.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Section 5: Compact Architecture Band */}
      <section className="zi-section">
        <div className="zi-container">
          <div className="zi-arch-band">
            <div>
              <h2>Inspect the ZoomIn engineering brief</h2>
              <p>
                Review the live API health probe, atomic slot concurrency design, and OpenAPI 3 specification.
              </p>
            </div>
            <Link to="/project-info" className="zi-btn zi-btn-secondary">
              Read system docs
              <ArrowRight size={16} strokeWidth={1.75} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
