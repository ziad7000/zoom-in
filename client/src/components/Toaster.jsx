import React, { useState, useEffect, useRef } from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

// Lightweight pub/sub toast store (Sonner pattern: call toast.success() from anywhere)
const listeners = new Set();
let toastCounter = 0;

function emit(payload) {
  listeners.forEach((fn) => fn(payload));
}

export const toast = {
  success(title, description = '') {
    emit({ id: ++toastCounter, type: 'success', title, description, duration: 3600 });
  },
  error(title, description = '') {
    emit({ id: ++toastCounter, type: 'error', title, description, duration: 4800 });
  },
  info(title, description = '') {
    emit({ id: ++toastCounter, type: 'info', title, description, duration: 3600 });
  }
};

function ToastItem({ item, onDismiss }) {
  const [leaving, setLeaving] = useState(false);
  const timerRef = useRef(null);
  const remainingRef = useRef(item.duration);
  const startedAtRef = useRef(Date.now());
  const pausedRef = useRef(false);

  const triggerDismiss = () => {
    setLeaving(true);
    setTimeout(() => onDismiss(item.id), 160);
  };

  const startTimer = () => {
    startedAtRef.current = Date.now();
    timerRef.current = setTimeout(triggerDismiss, remainingRef.current);
  };

  const pauseTimer = () => {
    if (pausedRef.current) return;
    pausedRef.current = true;
    clearTimeout(timerRef.current);
    remainingRef.current = Math.max(400, remainingRef.current - (Date.now() - startedAtRef.current));
  };

  const resumeTimer = () => {
    if (!pausedRef.current) return;
    pausedRef.current = false;
    startTimer();
  };

  useEffect(() => {
    startTimer();
    const handleVisibility = () => {
      if (document.hidden) pauseTimer();
      else resumeTimer();
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      clearTimeout(timerRef.current);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const Icon = item.type === 'success' ? CheckCircle2 : item.type === 'error' ? AlertCircle : Info;

  return (
    <div
      className={`zi-toast zi-toast-${item.type}`}
      data-leaving={leaving ? 'true' : 'false'}
      role={item.type === 'error' ? 'alert' : 'status'}
      aria-live="polite"
      onMouseEnter={pauseTimer}
      onMouseLeave={resumeTimer}
    >
      <Icon className="zi-toast-icon" size={18} strokeWidth={1.75} aria-hidden="true" />
      <div className="zi-toast-body">
        <div className="zi-toast-title">{item.title}</div>
        {item.description && <div className="zi-toast-desc">{item.description}</div>}
      </div>
      <button
        type="button"
        className="zi-toast-close"
        onClick={triggerDismiss}
        aria-label="Dismiss notification"
      >
        <X size={15} strokeWidth={1.75} />
      </button>
    </div>
  );
}

export function Toaster() {
  const [items, setItems] = useState([]);

  useEffect(() => {
    const handler = (newToast) => {
      setItems((prev) => [...prev.slice(-3), newToast]);
    };
    listeners.add(handler);
    return () => listeners.delete(handler);
  }, []);

  const handleDismiss = (id) => {
    setItems((prev) => prev.filter((t) => t.id !== id));
  };

  if (items.length === 0) return null;

  return (
    <div className="zi-toaster" aria-label="Notifications">
      {items.map((item) => (
        <ToastItem key={item.id} item={item} onDismiss={handleDismiss} />
      ))}
    </div>
  );
}

export default Toaster;
