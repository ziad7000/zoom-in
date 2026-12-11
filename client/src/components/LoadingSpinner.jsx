import React from 'react';

function LoadingSpinner({ label = 'Loading' }) {
  return (
    <div className="zi-spinner-wrap" role="status" aria-label={label}>
      <div className="zi-spinner" />
      <span className="sr-only">{label}</span>
    </div>
  );
}

export default LoadingSpinner;
