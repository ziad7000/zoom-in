import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Users } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';
import ErrorAlert from '../components/ErrorAlert';
import CustomDropdown from '../components/CustomDropdown';
import EmptyState from '../components/EmptyState';
import PermissionNotice from '../components/PermissionNotice';
import Modal from '../components/Modal';
import { TableSkeleton } from '../components/Skeleton';
import { toast } from '../utils/toast';

const ROLE_OPTIONS = [
  { value: 'all', label: 'All roles' },
  { value: 'jobSeeker', label: 'Candidates' },
  { value: 'recruiter', label: 'Recruiters' },
  { value: 'admin', label: 'Admins' }
];

const STATUS_OPTIONS = [
  { value: 'all', label: 'All statuses' },
  { value: 'approved', label: 'Approved' },
  { value: 'pending', label: 'Pending' },
  { value: 'rejected', label: 'Rejected' }
];

function AdminUsersPage() {
  const { user, isAuthenticated } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(Boolean(isAuthenticated && user?.role === 'admin'));
  const [error, setError] = useState('');
  const [updating, setUpdating] = useState(null);
  const [roleFilter, setRoleFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [pendingDelete, setPendingDelete] = useState(null);

  const fetchUsers = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      if (roleFilter !== 'all') params.append('role', roleFilter);
      if (statusFilter !== 'all') params.append('status', statusFilter);
      const query = params.toString();
      const response = await api.get(`/admin/users${query ? `?${query}` : ''}`);
      setUsers(Array.isArray(response.data?.users) ? response.data.users : []);
      setError('');
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load users.');
    } finally {
      setLoading(false);
    }
  }, [roleFilter, statusFilter]);

  useEffect(() => {
    if (isAuthenticated && user?.role === 'admin') {
      Promise.resolve().then(() => fetchUsers());
    }
  }, [isAuthenticated, user?.role, fetchUsers]);

  if (!isAuthenticated) {
    return <PermissionNotice mode="auth" title="Sign in to manage users" />;
  }

  if (user?.role !== 'admin') {
    return <PermissionNotice mode="role" title="Administrator access required" />;
  }

  const updateStatus = async (userId, newStatus) => {
    setUpdating(userId);
    try {
      await api.patch(`/admin/users/${userId}/status`, { status: newStatus });
      setUsers((prev) => prev.map((u) => (u._id === userId ? { ...u, status: newStatus } : u)));
      toast.success('Account status updated');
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
      setUsers((prev) => prev.filter((u) => u._id !== targetId));
      toast.success('User removed');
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
            <h1 className="zi-page-title">Users</h1>
            <p className="zi-page-subtitle zi-tabular">
              {loading ? 'Loading directory...' : `${users.length} accounts shown`}
            </p>
          </div>
        </div>

        <ErrorAlert message={error} onRetry={() => { setLoading(true); fetchUsers(); }} />

        <div className="zi-toolbar">
          <div className="zi-toolbar-fixed">
            <CustomDropdown
              id="admin-role-filter"
              label="Role"
              options={ROLE_OPTIONS}
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
            />
          </div>
          <div className="zi-toolbar-fixed">
            <CustomDropdown
              id="admin-status-filter"
              label="Status"
              options={STATUS_OPTIONS}
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            />
          </div>
        </div>

        {loading ? (
          <TableSkeleton rows={6} cols={6} />
        ) : users.length === 0 ? (
          <EmptyState
            icon={Users}
            title="No users match these filters"
            description="Reset the role or status filter to view all accounts."
          />
        ) : (
          <div className="zi-table-wrap">
            <table className="zi-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Joined</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u._id}>
                    <td style={{ fontWeight: 600 }}>{u.name}</td>
                    <td style={{ color: 'var(--text-secondary)' }}>{u.email}</td>
                    <td>
                      <span className="zi-pill" style={{ textTransform: 'capitalize' }}>
                        {u.role === 'jobSeeker' ? 'Candidate' : u.role}
                      </span>
                    </td>
                    <td>
                      <span
                        className={`zi-pill ${
                          u.status === 'approved'
                            ? 'zi-pill-open'
                            : u.status === 'pending'
                              ? 'zi-pill-warn'
                              : 'zi-pill-danger'
                        }`}
                        style={{ textTransform: 'capitalize' }}
                      >
                        <span className="zi-pill-dot" aria-hidden="true" />
                        {u.status}
                      </span>
                    </td>
                    <td className="zi-mono zi-tabular" style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>
                      {new Date(u.createdAt).toLocaleDateString()}
                    </td>
                    <td>
                      <div className="zi-row-actions">
                        {u.role === 'recruiter' && u.status === 'pending' && (
                          <button
                            type="button"
                            className="zi-btn zi-btn-sm zi-btn-primary"
                            disabled={updating === u._id}
                            onClick={() => updateStatus(u._id, 'approved')}
                          >
                            Approve
                          </button>
                        )}
                        {u.role === 'recruiter' && u.status === 'approved' && (
                          <button
                            type="button"
                            className="zi-btn zi-btn-sm zi-btn-secondary"
                            disabled={updating === u._id}
                            onClick={() => updateStatus(u._id, 'rejected')}
                          >
                            Revoke
                          </button>
                        )}
                        <button
                          type="button"
                          className="zi-btn zi-btn-sm zi-btn-danger"
                          disabled={updating === u._id}
                          onClick={() => setPendingDelete(u)}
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
        title="Delete user account"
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

export default AdminUsersPage;
