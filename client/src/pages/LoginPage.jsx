import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';
import ZoomInLogo from '../components/ZoomInLogo';
import ErrorAlert from '../components/ErrorAlert';
import { toast } from '../utils/toast';

function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await api.post('/auth/login', { email, password });
      login(response.data.token, response.data.user);
      toast.success(`Welcome back, ${response.data.user?.name?.split(' ')[0] || 'there'}`);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || err.response?.data?.detail || 'Invalid email or password');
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

        <h1 className="zi-auth-title">Sign in to ZoomIn</h1>
        <p className="zi-auth-subtitle">
          Access your applications, AI skill matches, and career profile.
        </p>

        <ErrorAlert message={error} />

        <form onSubmit={handleSubmit} className="zi-form-stack" noValidate>
          <div className="zi-field">
            <label htmlFor="login-email" className="zi-label">Email address</label>
            <input
              id="login-email"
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
            <label htmlFor="login-password" className="zi-label">
              <span>Password</span>
              <Link to="/forgot-password" className="zi-inline-link" style={{ fontSize: 'var(--text-xs)' }}>
                Forgot password?
              </Link>
            </label>
            <input
              id="login-password"
              className="zi-input"
              type="password"
              autoComplete="current-password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button type="submit" disabled={loading} className="zi-btn zi-btn-primary zi-btn-full">
            {loading ? 'Signing in...' : 'Sign in'}
          </button>
        </form>

        <div className="zi-auth-foot">
          New to ZoomIn?{' '}
          <Link to="/register" className="zi-inline-link">
            Get started
          </Link>
        </div>
      </div>
    </div>
  );
}

export default LoginPage;
