/**
 * Motion tokens for GSAP, mirroring the CSS custom properties in tokens.css.
 * Keep the two in sync: CSS drives simple transitions, GSAP drives choreography.
 */

/** Seconds (GSAP's unit). */
export const duration = {
  instant: 0.09,
  fast: 0.16,
  base: 0.28,
  slow: 0.52,
  slower: 0.9,
} as const;

/** GSAP equivalents of the CSS easing curves. */
export const ease = {
  standard: 'power2.out',
  out: 'expo.out',
  inOut: 'power3.inOut',
  emphasis: 'back.out(1.7)',
  exit: 'power3.in',
} as const;

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  (window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
    // Dev-only: ?reducedMotion previews the reduced experience without changing OS settings.
    (import.meta.env.DEV && new URLSearchParams(location.search).has('reducedMotion')));
