import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bookmark } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import API from '../services/api';
import { toast } from './Toaster';
import Tooltip from './Tooltip';

function SaveJobButton({ jobId, initialSaved = false, onToggle = null }) {
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();
  const [isSaved, setIsSaved] = useState(Boolean(initialSaved));
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setIsSaved(Boolean(initialSaved));
  }, [initialSaved]);

  const handleSave = async (e) => {
    e.stopPropagation();
    e.preventDefault();

    if (loading) return;

    if (!isAuthenticated) {
      toast.info('Sign in to save openings', 'Create or sign into a candidate account to bookmark roles.');
      navigate('/login');
      return;
    }

    if (user?.role !== 'jobSeeker') {
      toast.info('Candidate feature', 'Saving openings is available on candidate accounts.');
      return;
    }

    const previousState = isSaved;
    setIsSaved(!previousState);
    setLoading(true);

    try {
      const res = await API.post(`/jobs/${jobId}/save`);
      const nextSaved = Boolean(res.data?.saved);
      setIsSaved(nextSaved);
      if (onToggle) onToggle(nextSaved);
      toast.success(nextSaved ? 'Saved opening' : 'Removed from saved');
    } catch (err) {
      setIsSaved(previousState);
      toast.error('Could not update saved state', err.response?.data?.message || 'Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const label = isSaved ? 'Remove from saved openings' : 'Save opening';

  return (
    <Tooltip content={isSaved ? 'Saved' : 'Save role'}>
      <button
        type="button"
        className="zi-save-btn"
        onClick={handleSave}
        disabled={loading}
        aria-pressed={isSaved}
        aria-label={label}
      >
        <Bookmark
          size={18}
          strokeWidth={1.75}
          fill={isSaved ? 'currentColor' : 'none'}
          aria-hidden="true"
        />
      </button>
    </Tooltip>
  );
}

export default SaveJobButton;
