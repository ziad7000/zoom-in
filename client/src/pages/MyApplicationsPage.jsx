import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { FileText, MapPin, Briefcase, Calendar, ArrowRight } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';
import CategoryBadge from '../components/CategoryBadge';
import ErrorAlert from '../components/ErrorAlert';
import EmptyState from '../components/EmptyState';
import PermissionNotice from '../components/PermissionNotice';
import { JobGridSkeleton } from '../components/Skeleton';

const STATUS_META = {
  pending: { className: 'zi-pill zi-pill-warn', label: 'Under review' },
  shortlisted: { className: 'zi-pill zi-pill-open', label: 'Shortlisted' },
  rejected: { className: 'zi-pill zi-pill-danger', label: 'Not selected' }
};

function MyApplicationsPage() {
  const { isAuthenticated, user } = useAuth();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(Boolean(isAuthenticated && user?.role === 'jobSeeker'));
  const [error, setError] = useState('');

  const fetchApplications = useCallback(async () => {
    try {
      const response = await api.get('/applications/my');
      setApplications(Array.isArray(response.data?.applications) ? response.data.applications : []);
      setError('');
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load your applications.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isAuthenticated && user?.role === 'jobSeeker') {
      Promise.resolve().then(() => fetchApplications());
    }
  }, [isAuthenticated, user?.role, fetchApplications]);

  if (!isAuthenticated) {
    return (
      <PermissionNotice
        mode="auth"
        title="Sign in to track applications"
        description="Sign into your candidate account to review application statuses and timelines."
      />
    );
  }

  if (user?.role !== 'jobSeeker') {
    return (
      <PermissionNotice
        mode="role"
        title="Candidate workspace"
        description="Application tracking is available on candidate accounts."
      />
    );
  }

  const shortlistedCount = applications.filter((a) => a.status === 'shortlisted').length;
  const pendingCount = applications.filter((a) => a.status === 'pending').length;

  return (
    <div className="zi-page">
      <div className="zi-container-reading">
        <div className="zi-page-header">
          <div>
            <h1 className="zi-page-title">My applications</h1>
            <p className="zi-page-subtitle">
              Track live employer review decisions for every role you have applied to on ZoomIn.
            </p>
          </div>
          <Link to="/jobs" className="zi-btn zi-btn-sm zi-btn-secondary">
            Explore open roles
          </Link>
        </div>

        {!loading && applications.length > 0 && (
          <div className="zi-kpi-strip">
            <div className="zi-kpi-cell">
              <span className="zi-kpi-label">Total submitted</span>
              <span className="zi-kpi-value">{applications.length}</span>
            </div>
            <div className="zi-kpi-cell">
              <span className="zi-kpi-label">Under review</span>
              <span className="zi-kpi-value">{pendingCount}</span>
            </div>
            <div className="zi-kpi-cell">
              <span className="zi-kpi-label">Shortlisted</span>
              <span className="zi-kpi-value zi-kpi-value-accent">{shortlistedCount}</span>
            </div>
          </div>
        )}

        <ErrorAlert message={error} onRetry={() => { setLoading(true); fetchApplications(); }} />

        {loading ? (
          <JobGridSkeleton count={3} />
        ) : applications.length === 0 ? (
          <EmptyState
            icon={FileText}
            title="No applications submitted yet"
            description="Browse open positions and submit an application to track your status here."
            action={
              <Link to="/jobs" className="zi-btn zi-btn-primary">
                Explore open roles
              </Link>
            }
          />
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
            {applications.map((app, idx) => {
              const badge = STATUS_META[app.status] || STATUS_META.pending;
              return (
                <article
                  key={app._id}
                  className="zi-surface-padded zi-stagger-item"
                  style={{ '--stagger-i': idx }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 'var(--space-4)', flexWrap: 'wrap' }}>
                    <div>
                      <h2 style={{ fontSize: 'var(--text-lg)', fontWeight: 600 }}>
                        {app.job?.title || 'Position unavailable'}
                      </h2>
                      <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)', marginTop: 2 }}>
                        {app.job?.company || 'Employer'}
                      </p>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap' }}>
                      {app.job?.category && <CategoryBadge category={app.job.category} />}
                      <span className={badge.className}>
                        <span className="zi-pill-dot" aria-hidden="true" />
                        {badge.label}
                      </span>
                    </div>
                  </div>

                  <div className="zi-job-card-meta" style={{ marginTop: 'var(--space-4)' }}>
                    {app.job?.location && (
                      <span className="zi-meta-chip">
                        <MapPin size={13} strokeWidth={1.75} aria-hidden="true" />
                        {app.job.location}
                      </span>
                    )}
                    {app.job?.type && (
                      <span className="zi-meta-chip">
                        <Briefcase size={13} strokeWidth={1.75} aria-hidden="true" />
                        {app.job.type}
                      </span>
                    )}
                    <span className="zi-meta-chip zi-tabular">
                      <Calendar size={13} strokeWidth={1.75} aria-hidden="true" />
                      Applied{' '}
                      {new Date(app.appliedAt || app.createdAt).toLocaleDateString(undefined, {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric'
                      })}
                    </span>
                  </div>

                  {app.job?._id && (
                    <div style={{ marginTop: 'var(--space-4)', paddingTop: 'var(--space-4)', borderTop: '1px solid var(--border-subtle)' }}>
                      <Link to={`/jobs/${app.job._id}`} className="zi-btn zi-btn-sm zi-btn-secondary">
                        View opening
                        <ArrowRight size={14} strokeWidth={1.75} aria-hidden="true" />
                      </Link>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default MyApplicationsPage;
