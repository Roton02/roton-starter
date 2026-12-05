// Mirrors the breakpoints in src/styles/tokens.css. Use with useMediaQuery() when
// behaviour (not just layout) depends on the screen size. Otherwise prefer Tailwind classes.
export const breakpoints = {
  xs: 480,
  sm: 640,
  md: 768,
  lg: 1024,
  xl: 1280,
} as const;

export type Breakpoint = keyof typeof breakpoints;

export const mediaUp = (bp: Breakpoint) => `(min-width: ${breakpoints[bp]}px)`;
export const mediaDown = (bp: Breakpoint) => `(max-width: ${breakpoints[bp] - 1}px)`;
