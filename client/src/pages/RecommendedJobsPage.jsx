import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Focus, ArrowRight } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';
import JobCard from '../components/JobCard';
import ErrorAlert from '../components/ErrorAlert';
import EmptyState from '../components/EmptyState';
import PermissionNotice from '../components/PermissionNotice';
import { JobGridSkeleton } from '../components/Skeleton';

function RecommendedJobsPage() {
  const { isAuthenticated, user } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(Boolean(isAuthenticated && user?.role === 'jobSeeker'));
  const [error, setError] = useState('');

  const fetchRecommendedJobs = useCallback(async () => {
    try {
      const response = await api.get('/jobs/recommended');
      setJobs(Array.isArray(response.data?.jobs) ? response.data.jobs : []);
      setError('');
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to compute skill recommendations right now.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isAuthenticated && user?.role === 'jobSeeker') {
      Promise.resolve().then(() => fetchRecommendedJobs());
    }
  }, [isAuthenticated, user?.role, fetchRecommendedJobs]);

  if (!isAuthenticated) {
    return (
      <PermissionNotice
        mode="auth"
        title="Sign in to view AI matches"
        description="ZoomIn ranks open roles against your technical skills once you sign into your candidate account."
      />
    );
  }

  if (user?.role !== 'jobSeeker') {
    return (
      <PermissionNotice
        mode="role"
        title="Candidate workspace"
        description="AI skill recommendations are tailored for candidate accounts."
      />
    );
  }

  return (
    <div className="zi-page">
      <div className="zi-container">
        <div className="zi-page-header">
          <div>
            <h1 className="zi-page-title">AI skill matches</h1>
            <p className="zi-page-subtitle">
              Ranked by semantic similarity between your ZoomIn profile skills and open role requirements.
            </p>
          </div>
          <Link to="/profile" className="zi-btn zi-btn-sm zi-btn-secondary">
            Manage profile skills
            <ArrowRight size={14} strokeWidth={1.75} aria-hidden="true" />
          </Link>
        </div>

        <ErrorAlert message={error} onRetry={() => { setLoading(true); fetchRecommendedJobs(); }} />

        {loading ? (
          <JobGridSkeleton count={4} />
        ) : jobs.length === 0 ? (
          <EmptyState
            icon={Focus}
            title="No skill matches computed yet"
            description="Add technical skills to your profile or run Hugging Face bio extraction to generate ranked recommendations."
            action={
              <Link to="/profile" className="zi-btn zi-btn-primary">
                Update profile skills
              </Link>
            }
          />
        ) : (
          <>
            <p style={{ marginBottom: 'var(--space-4)', fontSize: 'var(--text-sm)', color: 'var(--text-secondary)' }} className="zi-tabular">
              Showing {jobs.length} {jobs.length === 1 ? 'role' : 'roles'} ordered by AI alignment
            </p>
            <div className="zi-jobs-grid">
              {jobs.map((job, idx) => (
                <JobCard key={job._id} job={job} index={idx} />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default RecommendedJobsPage;
