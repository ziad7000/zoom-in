import { useState, useEffect, useRef } from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { subscribeToasts } from '../utils/toast';

function ToastItem({ item, onDismiss }) {
  const [leaving, setLeaving] = useState(false);
  const timerRef = useRef(null);
  const remainingRef = useRef(item.duration);
  const startedAtRef = useRef(0);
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

export default function Toaster() {
  const [items, setItems] = useState([]);

  useEffect(() => {
    return subscribeToasts((newToast) => {
      setItems((prev) => [...prev.slice(-3), newToast]);
    });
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
