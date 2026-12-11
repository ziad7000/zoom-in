import { flushSync } from 'react-dom';

/**
 * Smoothly navigates between routes using the native View Transitions API
 * when supported and the user has not requested reduced motion.
 * Optionally tags a clicked source element with `zoomin-job-focus` for a
 * shared-element zoom morph into the destination header.
 */
export function navigateWithTransition(navigate, to, options = {}) {
  const { sourceEl = null, ...navOptions } = options || {};
  const prefersReduced =
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (
    typeof document !== 'undefined' &&
    typeof document.startViewTransition === 'function' &&
    !prefersReduced
  ) {
    if (sourceEl) {
      sourceEl.style.viewTransitionName = 'zoomin-job-focus';
    }
    const transition = document.startViewTransition(() => {
      flushSync(() => {
        navigate(to, navOptions);
      });
    });
    transition.finished.finally(() => {
      if (sourceEl) {
        sourceEl.style.viewTransitionName = '';
      }
    });
  } else {
    navigate(to, navOptions);
  }
}
