import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';
import ErrorAlert from '../components/ErrorAlert';
import PermissionNotice from '../components/PermissionNotice';
import { DetailSkeleton } from '../components/Skeleton';
import { toast } from '../utils/toast';

function EditProfilePage() {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [bio, setBio] = useState('');
  const [skills, setSkills] = useState('');
  const [profilePicture, setProfilePicture] = useState('');
  const [loading, setLoading] = useState(Boolean(isAuthenticated));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isAuthenticated) return;
    let active = true;
    (async () => {
      try {
        const response = await api.get('/profile');
        if (!active) return;
        const u = response.data.user;
        setName(u.name || '');
        setBio(u.bio || '');
        setSkills(Array.isArray(u.skills) ? u.skills.join(', ') : '');
        setProfilePicture(u.profilePicture || '');
      } catch (err) {
        if (active) setError(err.response?.data?.detail || 'Unable to load your profile.');
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => { active = false; };
  }, [isAuthenticated]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      await api.patch('/profile', { name, bio, skills, profilePicture });
      toast.success('Profile updated');
      navigate('/profile');
    } catch (err) {
      setError(err.response?.data?.detail || err.response?.data?.message || 'Unable to save profile changes.');
    } finally {
      setSaving(false);
    }
  };

  if (!isAuthenticated) {
    return <PermissionNotice mode="auth" title="Sign in to edit your profile" />;
  }

  if (loading) return <DetailSkeleton />;

  return (
    <div className="zi-page">
      <div className="zi-container-reading">
        <Link to="/profile" className="zi-back-link">
          <ArrowLeft size={16} strokeWidth={1.75} aria-hidden="true" />
          Back to profile
        </Link>

        <div className="zi-page-header">
          <div>
            <h1 className="zi-page-title">Edit profile</h1>
            <p className="zi-page-subtitle">
              Keep your bio and skills current so ZoomIn surfaces your strongest role matches.
            </p>
          </div>
        </div>

        <div className="zi-surface-padded">
          <ErrorAlert message={error} />

          <form onSubmit={handleSubmit} className="zi-form-stack">
            <div className="zi-field">
              <label htmlFor="edit-name" className="zi-label">Full name</label>
              <input
                id="edit-name"
                className="zi-input"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div className="zi-field">
              <label htmlFor="edit-bio" className="zi-label">Professional bio</label>
              <textarea
                id="edit-bio"
                className="zi-textarea"
                rows={5}
                placeholder="Describe your engineering focus, systems shipped, and core technologies."
                value={bio}
                onChange={(e) => setBio(e.target.value)}
              />
              <span className="zi-field-help">
                Hugging Face NLP extraction parses this bio on your profile page to suggest skills.
              </span>
            </div>

            <div className="zi-field">
              <label htmlFor="edit-skills" className="zi-label">
                <span>Technical skills</span>
                <span className="zi-label-hint">Comma-separated</span>
              </label>
              <input
                id="edit-skills"
                className="zi-input"
                type="text"
                placeholder="React, Node.js, TypeScript, PostgreSQL, Docker"
                value={skills}
                onChange={(e) => setSkills(e.target.value)}
              />
            </div>

            <div className="zi-field">
              <label htmlFor="edit-avatar" className="zi-label">
                <span>Profile photo URL</span>
                <span className="zi-label-hint">Optional</span>
              </label>
              <input
                id="edit-avatar"
                className="zi-input"
                type="url"
                placeholder="https://..."
                value={profilePicture}
                onChange={(e) => setProfilePicture(e.target.value)}
              />
            </div>

            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', paddingTop: 'var(--space-2)' }}>
              <button type="submit" disabled={saving} className="zi-btn zi-btn-primary">
                {saving ? 'Saving...' : 'Save changes'}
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

export default EditProfilePage;
