import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';
import ZoomInLogo from '../components/ZoomInLogo';
import ErrorAlert from '../components/ErrorAlert';
import { toast } from '../utils/toast';

function ResetPasswordPage() {
  const { token } = useParams();
  const navigate = useNavigate();
  const { login } = useAuth();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const res = await api.patch(`/auth/reset-password/${token}`, { password });
      if (res.data?.token && res.data?.user) {
        login(res.data.token, res.data.user);
      }
      setSuccess(true);
      toast.success('Password updated');
      setTimeout(() => navigate('/'), 1800);
    } catch (err) {
      setError(err.response?.data?.message || 'This reset link is invalid or has expired.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="zi-auth-page">
      <div className="zi-auth-card">
        <div className="zi-auth-logo">
          <Link to="/" aria-label="ZoomIn home">
            <ZoomInLogo size="md" />
          </Link>
        </div>

        {success ? (
          <>
            <div
              style={{
                width: 44,
                height: 44,
                borderRadius: 'var(--radius-control)',
                background: 'var(--accent-soft)',
                color: 'var(--accent)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: 'var(--space-4)'
              }}
              aria-hidden="true"
            >
              <CheckCircle2 size={22} strokeWidth={1.75} />
            </div>
            <h1 className="zi-auth-title">Password updated</h1>
            <p className="zi-auth-subtitle">Redirecting you to ZoomIn...</p>
          </>
        ) : (
          <>
            <h1 className="zi-auth-title">Set a new password</h1>
            <p className="zi-auth-subtitle">Choose a strong password for your ZoomIn account.</p>

            <ErrorAlert message={error} />

            <form onSubmit={handleSubmit} className="zi-form-stack">
              <div className="zi-field">
                <label htmlFor="reset-password" className="zi-label">
                  <span>New password</span>
                  <span className="zi-label-hint">Min. 6 characters</span>
                </label>
                <input
                  id="reset-password"
                  className="zi-input"
                  type="password"
                  autoComplete="new-password"
                  placeholder="Enter new password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  minLength={6}
                  required
                />
              </div>

              <div className="zi-field">
                <label htmlFor="reset-confirm" className="zi-label">Confirm new password</label>
                <input
                  id="reset-confirm"
                  className="zi-input"
                  type="password"
                  autoComplete="new-password"
                  placeholder="Re-enter new password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  minLength={6}
                  required
                />
              </div>

              <button type="submit" disabled={loading} className="zi-btn zi-btn-primary zi-btn-full">
                {loading ? 'Updating password...' : 'Save new password'}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}

export default ResetPasswordPage;
