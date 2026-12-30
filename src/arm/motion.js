// Rest-to-rest quintic time scaling. Velocity and acceleration vanish at both ends.
export function smooth(t) {
  return t * t * t * (10 + t * (6 * t - 15));
}

export const reducedMotion = () =>
  matchMedia("(prefers-reduced-motion: reduce)").matches;
