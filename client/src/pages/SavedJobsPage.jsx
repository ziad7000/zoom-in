import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';
import JobCard from '../components/JobCard';
import ErrorAlert from '../components/ErrorAlert';
import EmptyState from '../components/EmptyState';
import PermissionNotice from '../components/PermissionNotice';
import { JobGridSkeleton } from '../components/Skeleton';

function SavedJobsPage() {
  const { isAuthenticated, user } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(Boolean(isAuthenticated && user?.role === 'jobSeeker'));
  const [error, setError] = useState('');

  const fetchSavedJobs = useCallback(async () => {
    try {
      const response = await api.get('/jobs/saved');
      const list = Array.isArray(response.data?.jobs) ? response.data.jobs : [];
      setJobs(list.map((j) => ({ ...j, isSaved: true })));
      setError('');
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load saved openings.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isAuthenticated && user?.role === 'jobSeeker') {
      Promise.resolve().then(() => fetchSavedJobs());
    }
  }, [isAuthenticated, user?.role, fetchSavedJobs]);

  if (!isAuthenticated) {
    return (
      <PermissionNotice
        mode="auth"
        title="Sign in to view saved roles"
        description="Bookmark openings while browsing ZoomIn to compare and apply when ready."
      />
    );
  }

  if (user?.role !== 'jobSeeker') {
    return (
      <PermissionNotice
        mode="role"
        title="Candidate workspace"
        description="Saved roles are available on candidate accounts."
      />
    );
  }

  const handleUnsave = (jobId, stillSaved) => {
    if (!stillSaved) {
      setJobs((prev) => prev.filter((j) => j._id !== jobId));
    }
  };

  return (
    <div className="zi-page">
      <div className="zi-container">
        <div className="zi-page-header">
          <div>
            <h1 className="zi-page-title">Saved openings</h1>
            <p className="zi-page-subtitle zi-tabular">
              {loading
                ? 'Loading bookmarks...'
                : `${jobs.length} bookmarked ${jobs.length === 1 ? 'position' : 'positions'}`}
            </p>
          </div>
          <Link to="/jobs" className="zi-btn zi-btn-sm zi-btn-secondary">
            Browse all openings
          </Link>
        </div>

        <ErrorAlert message={error} onRetry={() => { setLoading(true); fetchSavedJobs(); }} />

        {loading ? (
          <JobGridSkeleton count={4} />
        ) : jobs.length === 0 ? (
          <EmptyState
            icon={Bookmark}
            title="No saved openings yet"
            description="Select the bookmark icon on any opening to keep track of it here."
            action={
              <Link to="/jobs" className="zi-btn zi-btn-primary">
                Explore open roles
              </Link>
            }
          />
        ) : (
          <div className="zi-jobs-grid">
            {jobs.map((job, idx) => (
              <JobCard
                key={job._id}
                job={job}
                index={idx}
                onSaveToggle={(saved) => handleUnsave(job._id, saved)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default SavedJobsPage;
