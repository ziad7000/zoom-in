import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';
import ErrorAlert from '../components/ErrorAlert';
import PermissionNotice from '../components/PermissionNotice';
import { toast } from '../utils/toast';

function ChangePasswordPage() {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isAuthenticated) {
    return <PermissionNotice mode="auth" title="Sign in to update your password" />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (newPassword !== confirmPassword) {
      setError('New passwords do not match.');
      return;
    }
    if (newPassword.length < 6) {
      setError('New password must be at least 6 characters.');
      return;
    }
    setLoading(true);
    try {
      await api.patch('/profile/change-password', { currentPassword, newPassword });
      toast.success('Password updated');
      navigate('/profile');
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to update password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="zi-page">
      <div className="zi-container-reading" style={{ maxWidth: 560 }}>
        <Link to="/profile" className="zi-back-link">
          <ArrowLeft size={16} strokeWidth={1.75} aria-hidden="true" />
          Back to profile
        </Link>

        <div className="zi-page-header">
          <div>
            <h1 className="zi-page-title">Change password</h1>
            <p className="zi-page-subtitle">Update the password for your ZoomIn account.</p>
          </div>
        </div>

        <div className="zi-surface-padded">
          <ErrorAlert message={error} />

          <form onSubmit={handleSubmit} className="zi-form-stack">
            <div className="zi-field">
              <label htmlFor="pw-current" className="zi-label">Current password</label>
              <input
                id="pw-current"
                className="zi-input"
                type="password"
                autoComplete="current-password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                required
              />
            </div>

            <div className="zi-field">
              <label htmlFor="pw-new" className="zi-label">
                <span>New password</span>
                <span className="zi-label-hint">Min. 6 characters</span>
              </label>
              <input
                id="pw-new"
                className="zi-input"
                type="password"
                autoComplete="new-password"
                minLength={6}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
              />
            </div>

            <div className="zi-field">
              <label htmlFor="pw-confirm" className="zi-label">Confirm new password</label>
              <input
                id="pw-confirm"
                className="zi-input"
                type="password"
                autoComplete="new-password"
                minLength={6}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
            </div>

            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', paddingTop: 'var(--space-2)' }}>
              <button type="submit" disabled={loading} className="zi-btn zi-btn-primary">
                {loading ? 'Updating...' : 'Update password'}
              </button>
              <Link to="/profile" className="zi-btn zi-btn-secondary">
                Cancel
              </Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default ChangePasswordPage;
