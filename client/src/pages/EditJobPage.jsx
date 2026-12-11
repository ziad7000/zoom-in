import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';
import ErrorAlert from '../components/ErrorAlert';
import CustomDropdown from '../components/CustomDropdown';
import PermissionNotice from '../components/PermissionNotice';
import { DetailSkeleton } from '../components/Skeleton';
import { toast } from '../utils/toast';

const TYPE_OPTIONS = [
  { value: 'full-time', label: 'Full-time' },
  { value: 'part-time', label: 'Part-time' },
  { value: 'internship', label: 'Internship' }
];

const STATUS_OPTIONS = [
  { value: 'open', label: 'Open (accepting applications)' },
  { value: 'closed', label: 'Closed' }
];

function EditJobPage() {
  const { id } = useParams();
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
    totalSlots: 1,
    status: 'open'
  });
  const [loading, setLoading] = useState(Boolean(isAuthenticated && user?.role === 'recruiter'));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isAuthenticated || user?.role !== 'recruiter') return;
    let active = true;
    (async () => {
      try {
        const response = await api.get(`/jobs/${id}`);
        if (!active) return;
        const job = response.data.job;
        setFormData({
          title: job.title || '',
          company: job.company || '',
          description: job.description || '',
          requirements: Array.isArray(job.requirements) ? job.requirements.join(', ') : '',
          location: job.location || '',
          type: job.type || 'full-time',
          salary: job.salary || '',
          totalSlots: job.totalSlots || 1,
          status: job.status || 'open'
        });
      } catch (err) {
        if (active) setError(err.response?.data?.message || 'Unable to load opening.');
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => { active = false; };
  }, [id, isAuthenticated, user?.role]);

  if (!isAuthenticated) {
    return <PermissionNotice mode="auth" title="Sign in to edit this opening" />;
  }

  if (user?.role !== 'recruiter') {
    return <PermissionNotice mode="role" title="Recruiter access required" />;
  }

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');

    const requirementsArray = formData.requirements
      .split(',')
      .map((r) => r.trim())
      .filter(Boolean);

    try {
      await api.patch(`/jobs/${id}`, {
        ...formData,
        requirements: requirementsArray,
        salary: formData.salary ? parseInt(formData.salary, 10) : undefined
      });
      toast.success('Opening updated');
      navigate(`/jobs/${id}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to save opening changes.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <DetailSkeleton />;

  return (
    <div className="zi-page">
      <div className="zi-container-reading">
        <Link to="/recruiter/dashboard" className="zi-back-link">
          <ArrowLeft size={16} strokeWidth={1.75} aria-hidden="true" />
          Back to dashboard
        </Link>

        <div className="zi-page-header">
          <div>
            <h1 className="zi-page-title">Edit opening</h1>
            <p className="zi-page-subtitle">Update position details, skills, or open status.</p>
          </div>
        </div>

        <div className="zi-surface-padded">
          <ErrorAlert message={error} />

          <form onSubmit={handleSubmit} className="zi-form-stack">
            <div className="zi-field">
              <label htmlFor="edit-job-title" className="zi-label">Position title</label>
              <input
                id="edit-job-title"
                className="zi-input"
                name="title"
                value={formData.title}
                onChange={handleChange}
                required
              />
            </div>

            <div className="zi-form-grid">
              <div className="zi-field">
                <label htmlFor="edit-job-company" className="zi-label">Company</label>
                <input
                  id="edit-job-company"
                  className="zi-input"
                  name="company"
                  value={formData.company}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="zi-field">
                <label htmlFor="edit-job-location" className="zi-label">Location</label>
                <input
                  id="edit-job-location"
                  className="zi-input"
                  name="location"
                  value={formData.location}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="zi-form-grid">
              <CustomDropdown
                id="edit-job-type"
                label="Employment type"
                options={TYPE_OPTIONS}
                value={formData.type}
                onChange={(e) => setFormData((prev) => ({ ...prev, type: e.target.value }))}
              />

              <CustomDropdown
                id="edit-job-status"
                label="Listing status"
                options={STATUS_OPTIONS}
                value={formData.status}
                onChange={(e) => setFormData((prev) => ({ ...prev, status: e.target.value }))}
              />
            </div>

            <div className="zi-form-grid">
              <div className="zi-field">
                <label htmlFor="edit-job-salary" className="zi-label">Annual salary (USD)</label>
                <input
                  id="edit-job-salary"
                  className="zi-input zi-tabular"
                  type="number"
                  min="0"
                  name="salary"
                  value={formData.salary}
                  onChange={handleChange}
                />
              </div>

              <div className="zi-field">
                <label htmlFor="edit-job-reqs" className="zi-label">
                  <span>Required skills</span>
                  <span className="zi-label-hint">Comma-separated</span>
                </label>
                <input
                  id="edit-job-reqs"
                  className="zi-input"
                  name="requirements"
                  value={formData.requirements}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="zi-field">
              <label htmlFor="edit-job-desc" className="zi-label">Role description</label>
              <textarea
                id="edit-job-desc"
                className="zi-textarea"
                rows={6}
                name="description"
                value={formData.description}
                onChange={handleChange}
                required
              />
            </div>

            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', paddingTop: 'var(--space-2)' }}>
              <button type="submit" disabled={saving} className="zi-btn zi-btn-primary">
                {saving ? 'Saving...' : 'Save changes'}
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

export default EditJobPage;
