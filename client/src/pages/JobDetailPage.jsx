import { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  MapPin,
  Briefcase,
  Check,
  CheckCircle2,
  Sparkles,
  Send
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';
import ErrorAlert from '../components/ErrorAlert';
import CategoryBadge from '../components/CategoryBadge';
import SaveJobButton from '../components/SaveJobButton';
import Modal from '../components/Modal';
import { DetailSkeleton } from '../components/Skeleton';
import { toast } from '../utils/toast';

function JobDetailPage() {
  const { id } = useParams();
  const { user, isAuthenticated } = useAuth();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [applying, setApplying] = useState(false);
  const [applicationStatus, setApplicationStatus] = useState(null);
  const [coverLetter, setCoverLetter] = useState('');
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [hasApplied, setHasApplied] = useState(false);
  const [generatingCoverLetter, setGeneratingCoverLetter] = useState(false);
  const [coverLetterError, setCoverLetterError] = useState('');

  const fetchJob = useCallback(async () => {
    try {
      const response = await api.get(`/jobs/${id}`);
      setJob(response.data?.job || null);
      setError('');
    } catch (err) {
      setError(err.response?.data?.detail || err.response?.data?.message || 'Opening not found.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  const checkApplicationStatus = useCallback(async () => {
    try {
      const response = await api.get('/applications/my');
      const apps = Array.isArray(response.data?.applications) ? response.data.applications : [];
      const app = apps.find((a) => a.job?._id === id);
      setHasApplied(Boolean(app));
      if (app) setApplicationStatus(app.status);
    } catch {
      // Ignore optional status check failure
    }
  }, [id]);

  useEffect(() => {
    Promise.resolve().then(() => fetchJob());
    if (isAuthenticated && user?.role === 'jobSeeker') {
      Promise.resolve().then(() => checkApplicationStatus());
    }
  }, [fetchJob, checkApplicationStatus, isAuthenticated, user?.role]);

  const handleApply = async (e) => {
    e.preventDefault();
    setApplying(true);
    try {
      await api.post(`/jobs/${id}/apply`, { coverLetter });
      setHasApplied(true);
      setApplicationStatus('pending');
      setShowApplyModal(false);
      setCoverLetter('');
      setJob((prev) =>
        prev
          ? {
              ...prev,
              remainingSlots: Math.max(0, (prev.remainingSlots ?? prev.totalSlots ?? 1) - 1)
            }
          : prev
      );
      toast.success('Application submitted', `Your submission for ${job?.title} is now under review.`);
    } catch (err) {
      toast.error(
        'Application failed',
        err.response?.data?.detail || err.response?.data?.message || 'Please try again.'
      );
    } finally {
      setApplying(false);
    }
  };

  const handleGenerateCoverLetter = async () => {
    setGeneratingCoverLetter(true);
    setCoverLetterError('');
    try {
      const response = await api.post(`/jobs/${id}/cover-letter`);
      setCoverLetter(response.data.coverLetter || '');
      toast.success('Draft generated', 'Review and tailor your cover letter before submitting.');
    } catch (err) {
      setCoverLetterError(err.response?.data?.message || 'Could not generate a draft right now. Please try again.');
    } finally {
      setGeneratingCoverLetter(false);
    }
  };

  if (loading) return <DetailSkeleton />;

  if (error || !job) {
    return (
      <div className="zi-container-reading zi-page">
        <Link to="/jobs" className="zi-back-link">
          <ArrowLeft size={16} strokeWidth={1.75} aria-hidden="true" />
          Back to open positions
        </Link>
        <ErrorAlert message={error || 'Opening not found.'} onRetry={() => { setLoading(true); fetchJob(); }} />
      </div>
    );
  }

  const remaining = job.remainingSlots !== undefined ? job.remainingSlots : job.totalSlots;
  const isFilled = remaining === 0 || job.status === 'closed';

  return (
    <div className="zi-page">
      <div className="zi-container">
        <Link to="/jobs" className="zi-back-link">
          <ArrowLeft size={16} strokeWidth={1.75} aria-hidden="true" />
          Back to open positions
        </Link>

        <div className="zi-detail-grid">
          {/* Primary Specification Document */}
          <article className="zi-surface-padded">
            <div className="zi-detail-header">
              <div className="zi-job-card-company-wrap">
                <div className="zi-company-mark" style={{ width: 52, height: 52, fontSize: 'var(--text-xl)' }} aria-hidden="true">
                  {job.company?.[0]?.toUpperCase() || 'Z'}
                </div>
                <div>
                  <h1 style={{ fontSize: 'var(--text-3xl)', fontWeight: 700, lineHeight: 1.15 }}>
                    {job.title}
                  </h1>
                  <p style={{ marginTop: 4, fontSize: 'var(--text-base)', color: 'var(--text-secondary)', fontWeight: 500 }}>
                    {job.company}
                  </p>
                </div>
              </div>
              <SaveJobButton jobId={job._id} initialSaved={job.isSaved} />
            </div>

            <section style={{ marginBottom: 'var(--space-8)' }}>
              <h2 style={{ fontSize: 'var(--text-lg)', fontWeight: 600, marginBottom: 'var(--space-3)' }}>
                Role overview
              </h2>
              <p
                style={{
                  color: 'var(--text-secondary)',
                  lineHeight: 'var(--leading-relaxed)',
                  whiteSpace: 'pre-line',
                  maxWidth: '68ch'
                }}
              >
                {job.description}
              </p>
            </section>

            {Array.isArray(job.requirements) && job.requirements.length > 0 && (
              <section>
                <h2 style={{ fontSize: 'var(--text-lg)', fontWeight: 600 }}>
                  Required skills &amp; competencies
                </h2>
                <ul className="zi-req-list">
                  {job.requirements.map((req, i) => (
                    <li key={`${req}-${i}`} className="zi-req-item">
                      <Check size={15} strokeWidth={2} style={{ color: 'var(--accent)', flexShrink: 0 }} aria-hidden="true" />
                      <span>{req}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </article>

          {/* Sticky Right Specification & Apply Rail */}
          <aside className="zi-detail-rail">
            <div className="zi-surface-padded">
              <h2 style={{ fontSize: 'var(--text-base)', fontWeight: 600, marginBottom: 'var(--space-4)' }}>
                Position specifications
              </h2>

              <div className="zi-spec-list">
                <div className="zi-spec-item">
                  <span className="zi-spec-label">Domain</span>
                  <div>
                    <CategoryBadge category={job.category} emphasis />
                  </div>
                </div>

                <div className="zi-spec-item">
                  <span className="zi-spec-label">Capacity</span>
                  <div>
                    <span className={`zi-pill ${isFilled ? 'zi-pill-danger' : 'zi-pill-open'} zi-tabular`}>
                      <span className="zi-pill-dot" aria-hidden="true" />
                      {isFilled ? 'Filled' : `${remaining}/${job.totalSlots || remaining} open`}
                    </span>
                  </div>
                </div>

                <div className="zi-spec-item">
                  <span className="zi-spec-label">Location</span>
                  <span className="zi-spec-value" style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                    <MapPin size={14} strokeWidth={1.75} aria-hidden="true" />
                    {job.location}
                  </span>
                </div>

                <div className="zi-spec-item">
                  <span className="zi-spec-label">Employment</span>
                  <span className="zi-spec-value" style={{ display: 'inline-flex', alignItems: 'center', gap: 5, textTransform: 'capitalize' }}>
                    <Briefcase size={14} strokeWidth={1.75} aria-hidden="true" />
                    {job.type}
                  </span>
                </div>

                {job.salary > 0 && (
                  <div className="zi-spec-item" style={{ gridColumn: '1 / -1' }}>
                    <span className="zi-spec-label">Annual compensation</span>
                    <span className="zi-spec-value zi-mono" style={{ fontSize: 'var(--text-lg)', color: 'var(--accent)' }}>
                      ${Number(job.salary).toLocaleString()}/yr
                    </span>
                  </div>
                )}
              </div>

              {/* Application Action */}
              {isAuthenticated ? (
                user?.role === 'jobSeeker' ? (
                  hasApplied ? (
                    <div className="zi-alert zi-alert-success" style={{ marginBottom: 0 }}>
                      <div className="zi-alert-content">
                        <CheckCircle2 size={18} strokeWidth={1.75} style={{ flexShrink: 0, marginTop: 1 }} aria-hidden="true" />
                        <div>
                          <div style={{ fontWeight: 600 }}>Application on file</div>
                          <div style={{ fontSize: 'var(--text-xs)', marginTop: 2 }}>
                            Current status: <strong style={{ textTransform: 'capitalize' }}>{applicationStatus || 'Pending'}</strong>
                          </div>
                        </div>
                      </div>
                    </div>
                  ) : isFilled ? (
                    <div className="zi-alert" style={{ marginBottom: 0 }}>
                      <span>All slots for this position have been filled.</span>
                    </div>
                  ) : (
                    <button
                      type="button"
                      className="zi-btn zi-btn-primary zi-btn-full"
                      onClick={() => setShowApplyModal(true)}
                    >
                      <Send size={16} strokeWidth={1.75} aria-hidden="true" />
                      Apply for this role
                    </button>
                  )
                ) : (
                  <div className="zi-alert zi-alert-warn" style={{ marginBottom: 0 }}>
                    <span>Signed in as <strong>{user?.role}</strong>. Applications are limited to candidate accounts.</span>
                  </div>
                )
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                  <Link to="/login" className="zi-btn zi-btn-primary zi-btn-full">
                    Sign in to apply
                  </Link>
                  <Link to="/register" className="zi-btn zi-btn-secondary zi-btn-full">
                    Get started
                  </Link>
                </div>
              )}
            </div>
          </aside>
        </div>
      </div>

      {/* Centered Application Modal */}
      <Modal
        open={showApplyModal}
        onClose={() => setShowApplyModal(false)}
        title={`Apply for ${job.title}`}
        description={`${job.company} · ${job.location}`}
      >
        <form onSubmit={handleApply} className="zi-form-stack">
          <div className="zi-field">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
              <label htmlFor="apply-cover-letter" className="zi-label">
                Cover letter (optional)
              </label>
              <button
                type="button"
                className="zi-btn zi-btn-sm zi-btn-subtle"
                onClick={handleGenerateCoverLetter}
                disabled={generatingCoverLetter}
              >
                <Sparkles size={14} strokeWidth={1.75} aria-hidden="true" />
                {generatingCoverLetter ? 'Drafting...' : 'Draft with AI'}
              </button>
            </div>
            <textarea
              id="apply-cover-letter"
              className="zi-textarea"
              rows={7}
              placeholder="Summarize your relevant engineering experience and why this role fits your background."
              value={coverLetter}
              onChange={(e) => setCoverLetter(e.target.value)}
            />
            {coverLetterError && <span className="zi-field-error">{coverLetterError}</span>}
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.6rem', flexWrap: 'wrap' }}>
            <button
              type="button"
              className="zi-btn zi-btn-secondary"
              onClick={() => setShowApplyModal(false)}
            >
              Cancel
            </button>
            <button type="submit" className="zi-btn zi-btn-primary" disabled={applying}>
              <Send size={15} strokeWidth={1.75} aria-hidden="true" />
              {applying ? 'Submitting...' : 'Submit application'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

export default JobDetailPage;
