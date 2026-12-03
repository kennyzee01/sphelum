/** Breakpoints in px, mirroring the media queries documented in tokens.css. */
export const breakpoints = {
  sm: 640,
  md: 768,
  lg: 1024,
  xl: 1280,
  '2xl': 1440,
} as const;

export const atLeast = (bp: keyof typeof breakpoints) =>
  window.matchMedia(`(min-width: ${breakpoints[bp]}px)`).matches;
