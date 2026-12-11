import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, ArrowLeft } from 'lucide-react';
import api from '../services/api';
import ZoomInLogo from '../components/ZoomInLogo';
import ErrorAlert from '../components/ErrorAlert';

function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await api.post('/auth/forgot-password', { email });
      setSuccess(true);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to dispatch password reset instructions.');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="zi-auth-page">
        <div className="zi-auth-card">
          <div className="zi-auth-logo">
            <ZoomInLogo size="md" />
          </div>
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
          <h1 className="zi-auth-title">Reset link sent</h1>
          <p className="zi-auth-subtitle">
            Password recovery instructions have been sent to <strong>{email}</strong>. The link expires in 10 minutes.
          </p>
          <Link to="/login" className="zi-btn zi-btn-primary zi-btn-full">
            Return to sign in
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="zi-auth-page">
      <div className="zi-auth-card">
        <div className="zi-auth-logo">
          <Link to="/" aria-label="ZoomIn home">
            <ZoomInLogo size="md" />
          </Link>
        </div>

        <h1 className="zi-auth-title">Reset your password</h1>
        <p className="zi-auth-subtitle">
          Enter the email associated with your ZoomIn account to receive a reset link.
        </p>

        <ErrorAlert message={error} />

        <form onSubmit={handleSubmit} className="zi-form-stack">
          <div className="zi-field">
            <label htmlFor="forgot-email" className="zi-label">Email address</label>
            <input
              id="forgot-email"
              className="zi-input"
              type="email"
              autoComplete="email"
              placeholder="you@company.org"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <button type="submit" disabled={loading} className="zi-btn zi-btn-primary zi-btn-full">
            {loading ? 'Sending link...' : 'Send reset link'}
          </button>
        </form>

        <div className="zi-auth-foot">
          <Link to="/login" className="zi-inline-link" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <ArrowLeft size={14} strokeWidth={1.75} aria-hidden="true" />
            Back to sign in
          </Link>
        </div>
      </div>
    </div>
  );
}

export default ForgotPasswordPage;
