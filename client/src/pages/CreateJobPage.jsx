import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Clock } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';
import ErrorAlert from '../components/ErrorAlert';
import CustomDropdown from '../components/CustomDropdown';
import PermissionNotice from '../components/PermissionNotice';
import { toast } from '../utils/toast';

const TYPE_OPTIONS = [
  { value: 'full-time', label: 'Full-time' },
  { value: 'part-time', label: 'Part-time' },
  { value: 'internship', label: 'Internship' }
];

function CreateJobPage() {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const [formData, setFormData] = useState({
    title: '',
    company: '',
    description: '',
    requirements: '',
    location: '',
    type: 'full-time',
    salary: '',
    totalSlots: 1
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!isAuthenticated) {
    return <PermissionNotice mode="auth" title="Sign in to post an opening" />;
  }

  if (user?.role !== 'recruiter') {
    return (
      <PermissionNotice
        mode="role"
        title="Recruiter access required"
        description="Only verified recruiter accounts can publish new openings."
      />
    );
  }

  if (user?.status === 'pending') {
    return (
      <div className="zi-page">
        <div className="zi-container-reading">
          <div className="zi-surface-padded">
            <span className="zi-pill zi-pill-warn" style={{ marginBottom: 'var(--space-4)' }}>
              <Clock size={13} strokeWidth={1.75} aria-hidden="true" />
              Pending verification
            </span>
            <h1 className="zi-page-title" style={{ fontSize: 'var(--text-2xl)' }}>
              Account pending approval
            </h1>
            <p style={{ marginTop: 'var(--space-3)', color: 'var(--text-secondary)' }}>
              Your recruiter account must be approved by an administrator before publishing openings.
            </p>
            <div style={{ marginTop: 'var(--space-5)' }}>
              <Link to="/recruiter/dashboard" className="zi-btn zi-btn-secondary">
                Return to dashboard
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const requirementsArray = formData.requirements
      .split(',')
      .map((r) => r.trim())
      .filter(Boolean);

    try {
      const response = await api.post('/jobs', {
        ...formData,
        requirements: requirementsArray,
        salary: formData.salary ? parseInt(formData.salary, 10) : undefined,
        totalSlots: formData.totalSlots ? parseInt(formData.totalSlots, 10) : 1
      });
      toast.success('Opening published', 'Zero-shot domain classification complete.');
      navigate(`/jobs/${response.data.job._id}`);
    } catch (err) {
      const problemDetail = err.response?.data?.detail;
      const validationErrors = err.response?.data?.invalidParams
        ?.map((p) => `${p.name}: ${p.reason}`)
        .join(', ');
      setError(validationErrors || problemDetail || err.response?.data?.message || 'Unable to publish opening.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="zi-page">
      <div className="zi-container-reading">
        <Link to="/recruiter/dashboard" className="zi-back-link">
          <ArrowLeft size={16} strokeWidth={1.75} aria-hidden="true" />
          Back to dashboard
        </Link>

        <div className="zi-page-header">
          <div>
            <h1 className="zi-page-title">Post a new opening</h1>
            <p className="zi-page-subtitle">
              ZoomIn automatically classifies the engineering domain from your role description.
            </p>
          </div>
        </div>

        <div className="zi-surface-padded">
          <ErrorAlert message={error} />

          <form onSubmit={handleSubmit} className="zi-form-stack">
            <div className="zi-field">
              <label htmlFor="job-title" className="zi-label">Position title</label>
              <input
                id="job-title"
                className="zi-input"
                name="title"
                placeholder="Senior Distributed Systems Engineer"
                value={formData.title}
                onChange={handleChange}
                required
              />
            </div>

            <div className="zi-form-grid">
              <div className="zi-field">
                <label htmlFor="job-company" className="zi-label">Company</label>
                <input
                  id="job-company"
                  className="zi-input"
                  name="company"
                  placeholder="Helios Systems"
                  value={formData.company}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="zi-field">
                <label htmlFor="job-location" className="zi-label">Location</label>
                <input
                  id="job-location"
                  className="zi-input"
                  name="location"
                  placeholder="Berlin, Germany or Remote"
                  value={formData.location}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="zi-form-grid">
              <CustomDropdown
                id="job-type"
                label="Employment type"
                options={TYPE_OPTIONS}
                value={formData.type}
                onChange={(e) => setFormData((prev) => ({ ...prev, type: e.target.value }))}
              />

              <div className="zi-field">
                <label htmlFor="job-salary" className="zi-label">
                  <span>Annual salary (USD)</span>
                  <span className="zi-label-hint">Optional</span>
                </label>
                <input
                  id="job-salary"
                  className="zi-input zi-tabular"
                  type="number"
                  min="0"
                  name="salary"
                  placeholder="120000"
                  value={formData.salary}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="zi-form-grid">
              <div className="zi-field">
                <label htmlFor="job-slots" className="zi-label">Open capacity slots</label>
                <input
                  id="job-slots"
                  className="zi-input zi-tabular"
                  type="number"
                  min="1"
                  name="totalSlots"
                  value={formData.totalSlots}
                  onChange={handleChange}
                  required
                />
                <span className="zi-field-help">
                  Protected by atomic database decrements to prevent oversubscription.
                </span>
              </div>

              <div className="zi-field">
                <label htmlFor="job-reqs" className="zi-label">
                  <span>Required skills</span>
                  <span className="zi-label-hint">Comma-separated</span>
                </label>
                <input
                  id="job-reqs"
                  className="zi-input"
                  name="requirements"
                  placeholder="Node.js, MongoDB, Docker, Redis"
                  value={formData.requirements}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="zi-field">
              <label htmlFor="job-desc" className="zi-label">Role description</label>
              <textarea
                id="job-desc"
                className="zi-textarea"
                rows={6}
                name="description"
                placeholder="Outline the technical scope, systems the engineer will own, and team collaboration."
                value={formData.description}
                onChange={handleChange}
                required
              />
            </div>

            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', paddingTop: 'var(--space-2)' }}>
              <button type="submit" disabled={loading} className="zi-btn zi-btn-primary">
                {loading ? 'Publishing...' : 'Publish opening'}
              </button>
              <Link to="/recruiter/dashboard" className="zi-btn zi-btn-secondary">
                Cancel
              </Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default CreateJobPage;
