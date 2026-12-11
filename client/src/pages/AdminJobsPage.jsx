import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Briefcase } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';
import CategoryBadge from '../components/CategoryBadge';
import ErrorAlert from '../components/ErrorAlert';
import EmptyState from '../components/EmptyState';
import PermissionNotice from '../components/PermissionNotice';
import Modal from '../components/Modal';
import { TableSkeleton } from '../components/Skeleton';
import { toast } from '../utils/toast';

function AdminJobsPage() {
  const { user, isAuthenticated } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(Boolean(isAuthenticated && user?.role === 'admin'));
  const [error, setError] = useState('');
  const [deleting, setDeleting] = useState(null);
  const [filter, setFilter] = useState('all');
  const [pendingDelete, setPendingDelete] = useState(null);

  const fetchJobs = useCallback(async () => {
    try {
      const response = await api.get('/jobs?limit=100');
      setJobs(Array.isArray(response.data?.jobs) ? response.data.jobs : []);
      setError('');
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load platform openings.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isAuthenticated && user?.role === 'admin') {
      Promise.resolve().then(() => fetchJobs());
    }
  }, [isAuthenticated, user?.role, fetchJobs]);

  if (!isAuthenticated) {
    return <PermissionNotice mode="auth" title="Sign in to manage openings" />;
  }

  if (user?.role !== 'admin') {
    return <PermissionNotice mode="role" title="Administrator access required" />;
  }

  const confirmDelete = async () => {
    if (!pendingDelete) return;
    const jobId = pendingDelete._id;
    setDeleting(jobId);
    try {
      await api.delete(`/jobs/${jobId}`);
      setJobs((prev) => prev.filter((j) => j._id !== jobId));
      toast.success('Opening deleted');
    } catch (err) {
      toast.error('Delete failed', err.response?.data?.message || 'Please try again.');
    } finally {
      setDeleting(null);
      setPendingDelete(null);
    }
  };

  const filteredJobs = jobs.filter((job) => (filter === 'all' ? true : job.status === filter));
  const openCount = jobs.filter((j) => j.status === 'open').length;
  const closedCount = jobs.filter((j) => j.status === 'closed').length;

  return (
    <div className="zi-page">
      <div className="zi-container">
        <Link to="/admin/dashboard" className="zi-back-link">
          <ArrowLeft size={16} strokeWidth={1.75} aria-hidden="true" />
          Back to overview
        </Link>

        <div className="zi-page-header">
          <div>
            <h1 className="zi-page-title">Platform openings</h1>
            <p className="zi-page-subtitle">
              Audit active and closed job listings, capacity slots, and employer compliance.
            </p>
          </div>
        </div>

        <ErrorAlert message={error} onRetry={() => { setLoading(true); fetchJobs(); }} />

        {/* Instant Zero-Animation Status Filter Tabs */}
        <div className="zi-category-row" style={{ marginTop: 0, marginBottom: 'var(--space-5)' }} role="group" aria-label="Filter openings by status">
          <button
            type="button"
            className="zi-cat-tab zi-tabular"
            aria-pressed={filter === 'all'}
            onClick={() => setFilter('all')}
          >
            All ({jobs.length})
          </button>
          <button
            type="button"
            className="zi-cat-tab zi-tabular"
            aria-pressed={filter === 'open'}
            onClick={() => setFilter('open')}
          >
            Open ({openCount})
          </button>
          <button
            type="button"
            className="zi-cat-tab zi-tabular"
            aria-pressed={filter === 'closed'}
            onClick={() => setFilter('closed')}
          >
            Closed ({closedCount})
          </button>
        </div>

        {loading ? (
          <TableSkeleton rows={6} cols={7} />
        ) : filteredJobs.length === 0 ? (
          <EmptyState
            icon={Briefcase}
            title="No openings match this filter"
            description="Switch status tabs to inspect other platform listings."
          />
        ) : (
          <div className="zi-table-wrap">
            <table className="zi-table">
              <thead>
                <tr>
                  <th>Position</th>
                  <th>Company</th>
                  <th>Domain</th>
                  <th>Location</th>
                  <th>Status</th>
                  <th>Slots</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredJobs.map((job) => (
                  <tr key={job._id}>
                    <td style={{ fontWeight: 600 }}>
                      <Link to={`/jobs/${job._id}`} className="zi-inline-link">
                        {job.title}
                      </Link>
                    </td>
                    <td style={{ color: 'var(--text-secondary)' }}>{job.company}</td>
                    <td>
                      <CategoryBadge category={job.category} />
                    </td>
                    <td style={{ color: 'var(--text-secondary)' }}>{job.location}</td>
                    <td>
                      <span className={`zi-pill ${job.status === 'open' ? 'zi-pill-open' : 'zi-pill-danger'}`}>
                        <span className="zi-pill-dot" aria-hidden="true" />
                        {job.status === 'open' ? 'Open' : 'Closed'}
                      </span>
                    </td>
                    <td className="zi-mono zi-tabular">
                      {job.remainingSlots ?? job.totalSlots} / {job.totalSlots}
                    </td>
                    <td>
                      <div className="zi-row-actions">
                        <Link to={`/jobs/${job._id}`} className="zi-btn zi-btn-sm zi-btn-secondary">
                          View
                        </Link>
                        <button
                          type="button"
                          className="zi-btn zi-btn-sm zi-btn-danger"
                          disabled={deleting === job._id}
                          onClick={() => setPendingDelete(job)}
                        >
                          {deleting === job._id ? 'Deleting...' : 'Delete'}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal
        open={Boolean(pendingDelete)}
        onClose={() => setPendingDelete(null)}
        title="Delete job opening"
        description={
          pendingDelete
            ? `Permanently delete "${pendingDelete.title}" at ${pendingDelete.company}? This cannot be undone.`
            : ''
        }
      >
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.6rem' }}>
          <button type="button" className="zi-btn zi-btn-secondary" onClick={() => setPendingDelete(null)}>
            Cancel
          </button>
          <button
            type="button"
            className="zi-btn zi-btn-danger-solid"
            disabled={deleting === pendingDelete?._id}
            onClick={confirmDelete}
          >
            Delete opening
          </button>
        </div>
      </Modal>
    </div>
  );
}

export default AdminJobsPage;
