import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Clock } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';
import ZoomInLogo from '../components/ZoomInLogo';
import ErrorAlert from '../components/ErrorAlert';
import { toast } from '../utils/toast';

function RegisterPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('jobSeeker');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [pendingMessage, setPendingMessage] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await api.post('/auth/register', { name, email, password, role });
      if (role === 'recruiter') {
        setPendingMessage(true);
        toast.info('Recruiter account submitted for review');
      } else {
        login(response.data.token, response.data.user);
        toast.success('Welcome to ZoomIn');
        navigate('/');
      }
    } catch (err) {
      setError(err.response?.data?.message || err.response?.data?.detail || 'Registration failed. Please check your details.');
    } finally {
      setLoading(false);
    }
  };

  if (pendingMessage) {
    return (
      <div className="zi-auth-page">
        <div className="zi-auth-card">
          <div className="zi-auth-logo">
            <ZoomInLogo size="md" />
          </div>
          <span className="zi-pill zi-pill-warn" style={{ marginBottom: 'var(--space-4)' }}>
            <Clock size={13} strokeWidth={1.75} aria-hidden="true" />
            Pending admin review
          </span>
          <h1 className="zi-auth-title">Recruiter account submitted</h1>
          <p className="zi-auth-subtitle">
            Your recruiter profile has been queued for administrator verification. Once approved, you can sign in and publish openings.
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

        <h1 className="zi-auth-title">Create your ZoomIn account</h1>
        <p className="zi-auth-subtitle">
          Join as a candidate for AI-matched openings or as a recruiter to manage engineering roles.
        </p>

        <ErrorAlert message={error} />

        <form onSubmit={handleSubmit} className="zi-form-stack">
          <div className="zi-field">
            <label htmlFor="reg-name" className="zi-label">Full name</label>
            <input
              id="reg-name"
              className="zi-input"
              type="text"
              autoComplete="name"
              placeholder="Ziad Islam"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div className="zi-field">
            <label htmlFor="reg-email" className="zi-label">Email address</label>
            <input
              id="reg-email"
              className="zi-input"
              type="email"
              autoComplete="email"
              placeholder="you@company.org"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="zi-field">
            <label htmlFor="reg-password" className="zi-label">
              <span>Password</span>
              <span className="zi-label-hint">Min. 6 characters</span>
            </label>
            <input
              id="reg-password"
              className="zi-input"
              type="password"
              autoComplete="new-password"
              placeholder="Create a secure password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              minLength={6}
              required
            />
          </div>

          <div className="zi-field">
            <span className="zi-label">Account type</span>
            <div className="zi-role-group" role="group" aria-label="Choose account type">
              <button
                type="button"
                className="zi-role-btn"
                aria-pressed={role === 'jobSeeker'}
                onClick={() => setRole('jobSeeker')}
              >
                <strong style={{ fontSize: 'var(--text-sm)', color: 'inherit' }}>Candidate</strong>
                <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>
                  Match &amp; apply to roles
                </span>
              </button>
              <button
                type="button"
                className="zi-role-btn"
                aria-pressed={role === 'recruiter'}
                onClick={() => setRole('recruiter')}
              >
                <strong style={{ fontSize: 'var(--text-sm)', color: 'inherit' }}>Recruiter</strong>
                <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>
                  Post &amp; review talent
                </span>
              </button>
            </div>
          </div>

          {role === 'recruiter' && (
            <div className="zi-alert zi-alert-warn" style={{ marginBottom: 0 }}>
              <span>Recruiter accounts require administrator approval before publishing openings.</span>
            </div>
          )}

          <button type="submit" disabled={loading} className="zi-btn zi-btn-primary zi-btn-full">
            {loading ? 'Creating account...' : 'Get started'}
          </button>
        </form>

        <div className="zi-auth-foot">
          Already have an account?{' '}
          <Link to="/login" className="zi-inline-link">
            Sign in
          </Link>
        </div>
      </div>
    </div>
  );
}

export default RegisterPage;
