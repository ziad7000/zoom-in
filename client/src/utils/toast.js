// Lightweight pub/sub toast bus (Sonner pattern: call toast.success() anywhere)
const listeners = new Set();
let toastCounter = 0;

function emit(payload) {
  listeners.forEach((fn) => fn(payload));
}

export function subscribeToasts(handler) {
  listeners.add(handler);
  return () => listeners.delete(handler);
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
