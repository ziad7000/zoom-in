import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldAlert, Lock } from 'lucide-react';

function PermissionNotice({
  mode = 'auth',
  title,
  description,
  primaryTo = '/login',
  primaryLabel = 'Sign in',
  secondaryTo = '/jobs',
  secondaryLabel = 'Browse openings'
}) {
  const Icon = mode === 'auth' ? Lock : ShieldAlert;
  return (
    <div className="zi-container-reading zi-page">
      <div className="zi-empty-state">
        <div className="zi-empty-icon" aria-hidden="true">
          <Icon size={22} strokeWidth={1.75} />
        </div>
        <h1 className="zi-empty-title" style={{ fontSize: 'var(--text-xl)' }}>
          {title || (mode === 'auth' ? 'Sign in required' : 'Access restricted')}
        </h1>
        <p className="zi-empty-desc">
          {description ||
            (mode === 'auth'
              ? 'Sign in to your ZoomIn account to view this page.'
              : 'Your current account role does not have permission to view this workspace.')}
        </p>
        <div className="zi-empty-action">
          <Link to={primaryTo} className="zi-btn zi-btn-primary">
            {primaryLabel}
          </Link>
          <Link to={secondaryTo} className="zi-btn zi-btn-secondary">
            {secondaryLabel}
          </Link>
        </div>
      </div>
    </div>
  );
}

export default PermissionNotice;
