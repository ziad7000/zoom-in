import React, { useEffect, useRef } from 'react';
import { X } from 'lucide-react';

function Modal({ open, onClose, title, description, children }) {
  const dialogRef = useRef(null);
  const previousFocusRef = useRef(null);

  useEffect(() => {
    if (!open) return;

    previousFocusRef.current = document.activeElement;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);

    // Move focus inside dialog
    requestAnimationFrame(() => {
      const focusable = dialogRef.current?.querySelector(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      );
      if (focusable) focusable.focus();
    });

    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = prevOverflow;
      if (previousFocusRef.current && typeof previousFocusRef.current.focus === 'function') {
        previousFocusRef.current.focus();
      }
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="zi-modal-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="presentation"
    >
      <div
        ref={dialogRef}
        className="zi-modal-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="zi-modal-heading"
      >
        <div className="zi-modal-header">
          <div>
            <h2 id="zi-modal-heading" className="zi-modal-title">{title}</h2>
            {description && (
              <p style={{ marginTop: '0.25rem', fontSize: 'var(--text-sm)', color: 'var(--text-secondary)' }}>
                {description}
              </p>
            )}
          </div>
          <button
            type="button"
            className="zi-modal-close"
            onClick={onClose}
            aria-label="Close modal"
          >
            <X size={18} strokeWidth={1.75} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export default Modal;
