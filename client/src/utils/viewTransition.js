/**
 * Smoothly navigates between routes using the native View Transitions API
 * when supported and the user has not requested reduced motion.
 */
export function navigateWithTransition(navigate, to, options) {
  const prefersReduced =
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (
    typeof document !== 'undefined' &&
    typeof document.startViewTransition === 'function' &&
    !prefersReduced
  ) {
    document.startViewTransition(() => {
      navigate(to, options);
    });
  } else {
    navigate(to, options);
  }
}
