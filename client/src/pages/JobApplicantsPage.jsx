import { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Users, Calendar } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';
import ErrorAlert from '../components/ErrorAlert';
import CustomDropdown from '../components/CustomDropdown';
import SkillChip from '../components/SkillChip';
import EmptyState from '../components/EmptyState';
import PermissionNotice from '../components/PermissionNotice';
import { JobGridSkeleton } from '../components/Skeleton';
import { toast } from '../utils/toast';

const STATUS_OPTIONS = [
  { value: 'pending', label: 'Under review' },
  { value: 'shortlisted', label: 'Shortlisted' },
  { value: 'rejected', label: 'Not selected' }
];

function JobApplicantsPage() {
  const { jobId } = useParams();
  const { user, isAuthenticated } = useAuth();
  const [job, setJob] = useState(null);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(Boolean(isAuthenticated && user?.role === 'recruiter'));
  const [error, setError] = useState('');
  const [updating, setUpdating] = useState(null);

  const fetchJobAndApplicants = useCallback(async () => {
    try {
      const [jobRes, appsRes] = await Promise.all([
        api.get(`/jobs/${jobId}`),
        api.get(`/jobs/${jobId}/applicants`)
      ]);
      setJob(jobRes.data?.job || null);
      setApplications(Array.isArray(appsRes.data?.applications) ? appsRes.data.applications : []);
      setError('');
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load applicants for this opening.');
    } finally {
      setLoading(false);
    }
  }, [jobId]);

  useEffect(() => {
    if (isAuthenticated && user?.role === 'recruiter') {
      Promise.resolve().then(() => fetchJobAndApplicants());
    }
  }, [isAuthenticated, user?.role, fetchJobAndApplicants]);

  if (!isAuthenticated) {
    return <PermissionNotice mode="auth" title="Sign in to review applicants" />;
  }

  if (user?.role !== 'recruiter') {
    return <PermissionNotice mode="role" title="Recruiter access required" />;
  }

  const updateStatus = async (applicationId, newStatus) => {
    setUpdating(applicationId);
    try {
      await api.patch(`/applications/${applicationId}/status`, { status: newStatus });
      setApplications((prev) =>
        prev.map((app) => (app._id === applicationId ? { ...app, status: newStatus } : app))
      );
      toast.success('Applicant status updated');
    } catch (err) {
      toast.error('Update failed', err.response?.data?.message || 'Please try again.');
    } finally {
      setUpdating(null);
    }
  };

  return (
    <div className="zi-page">
      <div className="zi-container-reading">
        <Link to="/recruiter/dashboard" className="zi-back-link">
          <ArrowLeft size={16} strokeWidth={1.75} aria-hidden="true" />
          Back to dashboard
        </Link>

        <div className="zi-page-header">
          <div>
            <h1 className="zi-page-title">
              {job ? `Applicants for ${job.title}` : 'Applicants'}
            </h1>
            <p className="zi-page-subtitle zi-tabular">
              {loading
                ? 'Loading candidate submissions...'
                : `${applications.length} ${applications.length === 1 ? 'submission' : 'submissions'}${job?.company ? ` at ${job.company}` : ''}`}
            </p>
          </div>
        </div>

        <ErrorAlert message={error} onRetry={() => { setLoading(true); fetchJobAndApplicants(); }} />

        {loading ? (
          <JobGridSkeleton count={3} />
        ) : applications.length === 0 ? (
          <EmptyState
            icon={Users}
            title="No applications received yet"
            description="Candidate submissions for this opening will appear here automatically."
          />
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
            {applications.map((app, idx) => (
              <article
                key={app._id}
                className="zi-surface-padded zi-stagger-item"
                style={{ '--stagger-i': idx }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 'var(--space-4)', flexWrap: 'wrap' }}>
                  <div style={{ display: 'flex', gap: '0.85rem', alignItems: 'flex-start', minWidth: 0 }}>
                    <div className="zi-company-mark" aria-hidden="true">
                      {app.user?.name?.charAt(0).toUpperCase() || 'C'}
                    </div>
                    <div style={{ minWidth: 0 }}>
                      <h2 style={{ fontSize: 'var(--text-lg)', fontWeight: 600 }}>
                        {app.user?.name || 'Candidate'}
                      </h2>
                      <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)', wordBreak: 'break-word' }}>
                        {app.user?.email}
                      </p>
                      {Array.isArray(app.user?.skills) && app.user.skills.length > 0 && (
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem', marginTop: '0.6rem' }}>
                          {app.user.skills.slice(0, 6).map((skill, i) => (
                            <SkillChip key={`${skill}-${i}`} skill={skill} />
                          ))}
                          {app.user.skills.length > 6 && (
                            <span className="zi-skill-tag zi-tabular">+{app.user.skills.length - 6}</span>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  <div style={{ minWidth: 185 }}>
                    <CustomDropdown
                      label="Review status"
                      options={STATUS_OPTIONS}
                      value={app.status}
                      onChange={(e) => updateStatus(app._id, e.target.value)}
                    />
                    {updating === app._id && (
                      <span style={{ display: 'block', marginTop: 4, fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>
                        Saving...
                      </span>
                    )}
                  </div>
                </div>

                {app.coverLetter && (
                  <div
                    style={{
                      marginTop: 'var(--space-4)',
                      padding: 'var(--space-4)',
                      background: 'var(--bg-canvas)',
                      border: '1px solid var(--border-subtle)',
                      borderRadius: 'var(--radius-control)'
                    }}
                  >
                    <h3 style={{ fontSize: 'var(--text-xs)', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '0.35rem' }}>
                      Cover letter
                    </h3>
                    <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)', whiteSpace: 'pre-line' }}>
                      {app.coverLetter}
                    </p>
                  </div>
                )}

                <div style={{ marginTop: 'var(--space-4)', fontSize: 'var(--text-xs)', color: 'var(--text-muted)', display: 'inline-flex', alignItems: 'center', gap: 5 }} className="zi-tabular">
                  <Calendar size={13} strokeWidth={1.75} aria-hidden="true" />
                  Submitted{' '}
                  {new Date(app.appliedAt || app.createdAt).toLocaleDateString(undefined, {
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric'
                  })}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default JobApplicantsPage;
