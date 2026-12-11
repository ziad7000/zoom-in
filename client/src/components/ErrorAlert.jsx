import React from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';

function ErrorAlert({ message, onRetry = null }) {
  if (!message) return null;

  return (
    <div className="zi-alert" role="alert">
      <div className="zi-alert-content">
        <AlertCircle size={18} strokeWidth={1.75} style={{ flexShrink: 0, marginTop: 1 }} aria-hidden="true" />
        <span>{message}</span>
      </div>
      {onRetry && (
        <button
          type="button"
          className="zi-btn zi-btn-sm zi-btn-secondary"
          onClick={onRetry}
        >
          <RefreshCw size={14} strokeWidth={1.75} aria-hidden="true" />
          Retry
        </button>
      )}
    </div>
  );
}

export default ErrorAlert;
