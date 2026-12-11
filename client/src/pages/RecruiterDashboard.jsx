import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Plus,
  Clock,
  MapPin,
  Briefcase,
  Users,
  Layers,
  Edit3,
  ArrowRight
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';
import CategoryBadge from '../components/CategoryBadge';
import ErrorAlert from '../components/ErrorAlert';
import EmptyState from '../components/EmptyState';
import PermissionNotice from '../components/PermissionNotice';
import { JobGridSkeleton } from '../components/Skeleton';

function RecruiterDashboard() {
  const { user, isAuthenticated } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(Boolean(isAuthenticated && user?.role === 'recruiter' && user?.status !== 'pending'));
  const [error, setError] = useState('');
  const [applicantCounts, setApplicantCounts] = useState({});

  const fetchMyJobs = useCallback(async () => {
    try {
      const response = await api.get('/jobs/my-jobs');
      const list = Array.isArray(response.data?.jobs) ? response.data.jobs : [];
      setJobs(list);
      setError('');

      const counts = {};
      await Promise.all(
        list.map(async (job) => {
          try {
            const appsRes = await api.get(`/jobs/${job._id}/applicants`);
            counts[job._id] = Array.isArray(appsRes.data?.applications)
              ? appsRes.data.applications.length
              : 0;
          } catch {
            counts[job._id] = 0;
          }
        })
      );
      setApplicantCounts(counts);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load your published openings.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isAuthenticated && user?.role === 'recruiter' && user?.status !== 'pending') {
      Promise.resolve().then(() => fetchMyJobs());
    }
  }, [isAuthenticated, user?.role, user?.status, fetchMyJobs]);

  if (!isAuthenticated) {
    return (
      <PermissionNotice
        mode="auth"
        title="Sign in to access Recruiter Console"
        description="Publish openings, monitor slot capacity, and review applicants on ZoomIn."
      />
    );
  }

  if (user?.role !== 'recruiter') {
    return (
      <PermissionNotice
        mode="role"
        title="Recruiter workspace"
        description="This dashboard is restricted to verified recruiter accounts."
      />
    );
  }

  if (user?.status === 'pending') {
    return (
      <div className="zi-page">
        <div className="zi-container-reading">
          <div className="zi-surface-padded">
            <span className="zi-pill zi-pill-warn" style={{ marginBottom: 'var(--space-4)' }}>
              <Clock size={13} strokeWidth={1.75} aria-hidden="true" />
              Verification in progress
            </span>
            <h1 className="zi-page-title" style={{ fontSize: 'var(--text-2xl)' }}>
              Recruiter account pending approval
            </h1>
            <p style={{ marginTop: 'var(--space-3)', color: 'var(--text-secondary)' }}>
              An administrator is reviewing your recruiter credentials. Once approved, you will be able to publish openings and manage candidate pipelines.
            </p>
          </div>
        </div>
      </div>
    );
  }

  const totalApplicants = Object.values(applicantCounts).reduce((sum, n) => sum + n, 0);
  const openRolesCount = jobs.filter((j) => j.status === 'open').length;
  const openSlotsTotal = jobs.reduce((sum, j) => sum + (j.remainingSlots ?? j.totalSlots ?? 0), 0);

  return (
    <div className="zi-page">
      <div className="zi-container">
        <div className="zi-page-header">
          <div>
            <h1 className="zi-page-title">Recruiter dashboard</h1>
            <p className="zi-page-subtitle">
              Manage published openings, remaining slot capacity, and incoming candidate applications.
            </p>
          </div>
          <Link to="/recruiter/jobs/create" className="zi-btn zi-btn-primary">
            <Plus size={16} strokeWidth={2} aria-hidden="true" />
            Post opening
          </Link>
        </div>

        {!loading && jobs.length > 0 && (
          <div className="zi-kpi-strip">
            <div className="zi-kpi-cell">
              <span className="zi-kpi-label">Published roles</span>
              <span className="zi-kpi-value">{jobs.length}</span>
            </div>
            <div className="zi-kpi-cell">
              <span className="zi-kpi-label">Active listings</span>
              <span className="zi-kpi-value zi-kpi-value-accent">{openRolesCount}</span>
            </div>
            <div className="zi-kpi-cell">
              <span className="zi-kpi-label">Open slots remaining</span>
              <span className="zi-kpi-value">{openSlotsTotal}</span>
            </div>
            <div className="zi-kpi-cell">
              <span className="zi-kpi-label">Total applicants</span>
              <span className="zi-kpi-value">{totalApplicants}</span>
            </div>
          </div>
        )}

        <ErrorAlert message={error} onRetry={() => { setLoading(true); fetchMyJobs(); }} />

        {loading ? (
          <JobGridSkeleton count={3} />
        ) : jobs.length === 0 ? (
          <EmptyState
            icon={Briefcase}
            title="No openings published yet"
            description="Create your first engineering opening to start receiving applications on ZoomIn."
            action={
              <Link to="/recruiter/jobs/create" className="zi-btn zi-btn-primary">
                <Plus size={16} strokeWidth={2} aria-hidden="true" />
                Post opening
              </Link>
            }
          />
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
            {jobs.map((job, idx) => {
              const applicants = applicantCounts[job._id] || 0;
              const remaining = job.remainingSlots ?? job.totalSlots;
              return (
                <article
                  key={job._id}
                  className="zi-surface-padded zi-stagger-item"
                  style={{ '--stagger-i': idx }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 'var(--space-4)', flexWrap: 'wrap' }}>
                    <div>
                      <h2 style={{ fontSize: 'var(--text-lg)', fontWeight: 600 }}>{job.title}</h2>
                      <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)', marginTop: 2 }}>
                        {job.company}
                      </p>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap' }}>
                      <CategoryBadge category={job.category} />
                      <span className={`zi-pill ${job.status === 'open' ? 'zi-pill-open' : 'zi-pill-danger'}`}>
                        <span className="zi-pill-dot" aria-hidden="true" />
                        {job.status === 'open' ? 'Open' : 'Closed'}
                      </span>
                    </div>
                  </div>

                  <div className="zi-job-card-meta" style={{ marginTop: 'var(--space-4)' }}>
                    <span className="zi-meta-chip">
                      <MapPin size={13} strokeWidth={1.75} aria-hidden="true" />
                      {job.location}
                    </span>
                    <span className="zi-meta-chip">
                      <Briefcase size={13} strokeWidth={1.75} aria-hidden="true" />
                      {job.type}
                    </span>
                    <span className="zi-meta-chip zi-tabular">
                      <Users size={13} strokeWidth={1.75} aria-hidden="true" />
                      {applicants} {applicants === 1 ? 'applicant' : 'applicants'}
                    </span>
                    <span className="zi-meta-chip zi-tabular">
                      <Layers size={13} strokeWidth={1.75} aria-hidden="true" />
                      {remaining} / {job.totalSlots} slots open
                    </span>
                  </div>

                  <div
                    style={{
                      marginTop: 'var(--space-4)',
                      paddingTop: 'var(--space-4)',
                      borderTop: '1px solid var(--border-subtle)',
                      display: 'flex',
                      gap: '0.6rem',
                      flexWrap: 'wrap'
                    }}
                  >
                    <Link to={`/recruiter/jobs/${job._id}/applicants`} className="zi-btn zi-btn-sm zi-btn-primary">
                      Review applicants ({applicants})
                      <ArrowRight size={14} strokeWidth={1.75} aria-hidden="true" />
                    </Link>
                    <Link to={`/recruiter/jobs/${job._id}/edit`} className="zi-btn zi-btn-sm zi-btn-secondary">
                      <Edit3 size={14} strokeWidth={1.75} aria-hidden="true" />
                      Edit listing
                    </Link>
                    <Link to={`/jobs/${job._id}`} className="zi-btn zi-btn-sm zi-btn-ghost">
                      View public page
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default RecruiterDashboard;
