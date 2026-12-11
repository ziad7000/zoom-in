import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ShieldCheck } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';
import ErrorAlert from '../components/ErrorAlert';
import EmptyState from '../components/EmptyState';
import PermissionNotice from '../components/PermissionNotice';
import Modal from '../components/Modal';
import { TableSkeleton } from '../components/Skeleton';
import { toast } from '../utils/toast';

function AdminRecruitersPage() {
  const { user, isAuthenticated } = useAuth();
  const [recruiters, setRecruiters] = useState([]);
  const [loading, setLoading] = useState(Boolean(isAuthenticated && user?.role === 'admin'));
  const [error, setError] = useState('');
  const [updating, setUpdating] = useState(null);
  const [pendingDelete, setPendingDelete] = useState(null);

  const fetchRecruiters = useCallback(async () => {
    try {
      const response = await api.get('/admin/users?role=recruiter');
      setRecruiters(Array.isArray(response.data?.users) ? response.data.users : []);
      setError('');
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load recruiter queue.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isAuthenticated && user?.role === 'admin') {
      Promise.resolve().then(() => fetchRecruiters());
    }
  }, [isAuthenticated, user?.role, fetchRecruiters]);

  if (!isAuthenticated) {
    return <PermissionNotice mode="auth" title="Sign in to review recruiters" />;
  }

  if (user?.role !== 'admin') {
    return <PermissionNotice mode="role" title="Administrator access required" />;
  }

  const updateStatus = async (userId, newStatus) => {
    setUpdating(userId);
    try {
      await api.patch(`/admin/users/${userId}/status`, { status: newStatus });
      setRecruiters((prev) =>
        prev.map((r) => (r._id === userId ? { ...r, status: newStatus } : r))
      );
      toast.success(newStatus === 'approved' ? 'Recruiter approved' : 'Recruiter access revoked');
    } catch (err) {
      toast.error('Update failed', err.response?.data?.message || 'Please try again.');
    } finally {
      setUpdating(null);
    }
  };

  const confirmDelete = async () => {
    if (!pendingDelete) return;
    const targetId = pendingDelete._id;
    setUpdating(targetId);
    try {
      await api.delete(`/admin/users/${targetId}`);
      setRecruiters((prev) => prev.filter((r) => r._id !== targetId));
      toast.success('Recruiter removed');
    } catch (err) {
      toast.error('Delete failed', err.response?.data?.message || 'Please try again.');
    } finally {
      setUpdating(null);
      setPendingDelete(null);
    }
  };

  return (
    <div className="zi-page">
      <div className="zi-container">
        <Link to="/admin/dashboard" className="zi-back-link">
          <ArrowLeft size={16} strokeWidth={1.75} aria-hidden="true" />
          Back to overview
        </Link>

        <div className="zi-page-header">
          <div>
            <h1 className="zi-page-title">Recruiter verification</h1>
            <p className="zi-page-subtitle">
              Approve or revoke recruiter publishing privileges across ZoomIn.
            </p>
          </div>
        </div>

        <ErrorAlert message={error} onRetry={() => { setLoading(true); fetchRecruiters(); }} />

        {loading ? (
          <TableSkeleton rows={5} cols={5} />
        ) : recruiters.length === 0 ? (
          <EmptyState
            icon={ShieldCheck}
            title="No recruiter accounts found"
            description="New employer registrations will appear here for approval."
          />
        ) : (
          <div className="zi-table-wrap">
            <table className="zi-table">
              <thead>
                <tr>
                  <th>Recruiter</th>
                  <th>Email</th>
                  <th>Status</th>
                  <th>Registered</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {recruiters.map((recruiter) => (
                  <tr key={recruiter._id}>
                    <td style={{ fontWeight: 600 }}>{recruiter.name}</td>
                    <td style={{ color: 'var(--text-secondary)' }}>{recruiter.email}</td>
                    <td>
                      <span
                        className={`zi-pill ${
                          recruiter.status === 'approved'
                            ? 'zi-pill-open'
                            : recruiter.status === 'pending'
                              ? 'zi-pill-warn'
                              : 'zi-pill-danger'
                        }`}
                      >
                        <span className="zi-pill-dot" aria-hidden="true" />
                        {recruiter.status === 'approved'
                          ? 'Approved'
                          : recruiter.status === 'pending'
                            ? 'Pending review'
                            : 'Rejected'}
                      </span>
                    </td>
                    <td className="zi-mono zi-tabular" style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>
                      {new Date(recruiter.createdAt).toLocaleDateString()}
                    </td>
                    <td>
                      <div className="zi-row-actions">
                        {recruiter.status === 'pending' && (
                          <button
                            type="button"
                            className="zi-btn zi-btn-sm zi-btn-primary"
                            disabled={updating === recruiter._id}
                            onClick={() => updateStatus(recruiter._id, 'approved')}
                          >
                            Approve
                          </button>
                        )}
                        {recruiter.status === 'approved' && (
                          <button
                            type="button"
                            className="zi-btn zi-btn-sm zi-btn-secondary"
                            disabled={updating === recruiter._id}
                            onClick={() => updateStatus(recruiter._id, 'rejected')}
                          >
                            Revoke
                          </button>
                        )}
                        <button
                          type="button"
                          className="zi-btn zi-btn-sm zi-btn-danger"
                          disabled={updating === recruiter._id}
                          onClick={() => setPendingDelete(recruiter)}
                        >
                          Delete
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
        title="Delete recruiter account"
        description={
          pendingDelete
            ? `Permanently delete ${pendingDelete.name} (${pendingDelete.email})? This cannot be undone.`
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
            disabled={updating === pendingDelete?._id}
            onClick={confirmDelete}
          >
            Delete account
          </button>
        </div>
      </Modal>
    </div>
  );
}

export default AdminRecruitersPage;
