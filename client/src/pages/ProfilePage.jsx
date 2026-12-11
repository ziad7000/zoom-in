import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, Edit3, KeyRound } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';
import ErrorAlert from '../components/ErrorAlert';
import SkillChip from '../components/SkillChip';
import PermissionNotice from '../components/PermissionNotice';
import { DetailSkeleton } from '../components/Skeleton';
import { toast } from '../utils/toast';

function ProfilePage() {
  const { isAuthenticated } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(Boolean(isAuthenticated));
  const [error, setError] = useState('');
  const [extracting, setExtracting] = useState(false);
  const [extractError, setExtractError] = useState('');

  const fetchProfile = useCallback(async () => {
    try {
      const response = await api.get('/profile');
      setProfile(response.data.user);
      setError('');
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load your profile.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      Promise.resolve().then(() => fetchProfile());
    }
  }, [isAuthenticated, fetchProfile]);

  const handleExtractSkills = async () => {
    setExtracting(true);
    setExtractError('');
    try {
      const response = await api.post('/profile/extract-skills');
      const nextSkills = response.data.skills || [];
      setProfile((prev) => (prev ? { ...prev, skills: nextSkills } : prev));
      toast.success('Skills extracted', `${nextSkills.length} competencies synced from your bio.`);
    } catch (err) {
      const msg = err.response?.data?.detail || err.response?.data?.message || 'Failed to extract skills.';
      setExtractError(msg);
      toast.error('Extraction failed', msg);
    } finally {
      setExtracting(false);
    }
  };

  if (!isAuthenticated) {
    return (
      <PermissionNotice
        mode="auth"
        title="Sign in to view your profile"
        description="Manage your bio, technical skills, and AI matching preferences on ZoomIn."
      />
    );
  }

  if (loading) return <DetailSkeleton />;

  if (!profile) {
    return (
      <div className="zi-container-reading zi-page">
        <ErrorAlert message={error || 'Profile unavailable.'} onRetry={() => { setLoading(true); fetchProfile(); }} />
      </div>
    );
  }

  return (
    <div className="zi-page">
      <div className="zi-container">
        <div className="zi-page-header">
          <div>
            <h1 className="zi-page-title">Profile</h1>
            <p className="zi-page-subtitle">
              Your engineering bio and indexed skills drive AI role recommendations across ZoomIn.
            </p>
          </div>
          <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
            <Link to="/profile/edit" className="zi-btn zi-btn-primary">
              <Edit3 size={15} strokeWidth={1.75} aria-hidden="true" />
              Edit profile
            </Link>
            <Link to="/profile/change-password" className="zi-btn zi-btn-secondary">
              <KeyRound size={15} strokeWidth={1.75} aria-hidden="true" />
              Change password
            </Link>
          </div>
        </div>

        <div className="zi-profile-grid">
          {/* Identity Summary */}
          <section className="zi-surface-padded">
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)' }}>
              {profile.profilePicture ? (
                <img
                  src={profile.profilePicture}
                  alt={profile.name}
                  style={{
                    width: 64,
                    height: 64,
                    borderRadius: 'var(--radius-card)',
                    objectFit: 'cover',
                    border: '1px solid var(--border-subtle)'
                  }}
                />
              ) : (
                <div
                  style={{
                    width: 64,
                    height: 64,
                    borderRadius: 'var(--radius-card)',
                    background: 'var(--accent)',
                    color: '#FFFFFF',
                    fontFamily: 'var(--font-display)',
                    fontSize: 'var(--text-2xl)',
                    fontWeight: 700,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0
                  }}
                  aria-hidden="true"
                >
                  {profile.name?.charAt(0).toUpperCase() || 'U'}
                </div>
              )}
              <div style={{ minWidth: 0 }}>
                <h2 style={{ fontSize: 'var(--text-xl)', fontWeight: 700 }}>{profile.name}</h2>
                <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)', wordBreak: 'break-word' }}>
                  {profile.email}
                </p>
                <div style={{ marginTop: '0.5rem', display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
                  <span className="zi-pill zi-pill-open" style={{ textTransform: 'capitalize' }}>
                    {profile.role === 'jobSeeker' ? 'Candidate' : profile.role}
                  </span>
                  {profile.status && (
                    <span className="zi-pill" style={{ textTransform: 'capitalize' }}>
                      {profile.status}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div style={{ marginTop: 'var(--space-6)', paddingTop: 'var(--space-5)', borderTop: '1px solid var(--border-subtle)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                <h3 style={{ fontSize: 'var(--text-base)', fontWeight: 600 }}>Bio</h3>
                <Link to="/profile/edit" className="zi-action-link" style={{ fontSize: 'var(--text-xs)' }}>
                  Edit bio
                </Link>
              </div>
              <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)', lineHeight: 'var(--leading-relaxed)', whiteSpace: 'pre-line' }}>
                {profile.bio || 'No bio added yet. Document your technical experience in Edit Profile to enable AI skill extraction.'}
              </p>
            </div>
          </section>

          {/* Skills & Hugging Face AI Extraction */}
          <section className="zi-surface-padded">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 'var(--space-4)', flexWrap: 'wrap', marginBottom: 'var(--space-4)' }}>
              <div>
                <h2 style={{ fontSize: 'var(--text-lg)', fontWeight: 600 }}>Indexed technical skills</h2>
                <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', marginTop: 2 }}>
                  Matched via cosine similarity against open engineering roles.
                </p>
              </div>
              <button
                type="button"
                className="zi-btn zi-btn-sm zi-btn-subtle"
                onClick={handleExtractSkills}
                disabled={extracting}
              >
                <Sparkles size={14} strokeWidth={1.75} aria-hidden="true" />
                {extracting ? 'Extracting...' : 'Extract from bio'}
              </button>
            </div>

            <ErrorAlert message={extractError} />

            {Array.isArray(profile.skills) && profile.skills.length > 0 ? (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
                {profile.skills.map((skill, idx) => (
                  <SkillChip key={`${skill}-${idx}`} skill={skill} matched />
                ))}
              </div>
            ) : (
              <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)' }}>
                No skills indexed yet. Add skills manually in Edit Profile or extract them from your bio.
              </p>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}

export default ProfilePage;
