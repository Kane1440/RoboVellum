import { Box3 } from "three";
import { clamp, position, values } from "./model.js";

// Rest-to-rest quintic time scaling. Velocity and acceleration vanish at both ends.
export function smooth(t) {
  return t * t * t * (10 + t * (6 * t - 15));
}

export const reducedMotion = () =>
  matchMedia("(prefers-reduced-motion: reduce)").matches;

export function demoPath(model) {
  const joints = model.rows.map((j, i) => {
    if (j.kind === "F" || j.lo === j.hi) return () => j.q;
    const half = Math.min((j.hi - j.lo) * 0.155, j.kind === "R" ? 38 : 80);
    // Stagger the axes so coupled joints sweep an area instead of retracing a single arc.
    const stagger = [0, 0.72, -0.48, 0.56, 0.3, -0.67, 0.18][i % 7];
    const center = clamp(j.q - half * stagger, j.lo + half, j.hi - half);
    // Put the current pose on a sine wave wholly inside the limits.
    const phase = Math.asin(clamp((j.q - center) / half, -1, 1));
    const turns = [1, -1, 2, -2, 1, -2, 2][i % 7];
    return (t) =>
      clamp(
        center + half * Math.sin(phase + 2 * Math.PI * turns * t),
        j.lo,
        j.hi,
      );
  });
  return (t) => joints.map((f) => f(t));
}

export function jointPath(model, goal) {
  const from = values(model);
  const to = model.rows.map((j, i) =>
    j.kind === "F" ? 0 : clamp(goal[i], j.lo, j.hi),
  );
  // Interpolate joint variables, including multi-turn axes, instead of a straight TCP line.
  const magnitude = Math.max(
    0,
    ...to.map(
      (v, i) =>
        Math.abs(v - from[i]) / (model.rows[i].kind === "P" ? 160 : 135),
    ),
  );
  return {
    duration: magnitude < 1e-7 ? 0 : Math.min(1150, 360 + 400 * magnitude),
    pose: (t) =>
      t >= 1 ? to : from.map((v, i) => v + (to[i] - v) * smooth(t)),
  };
}

// Recompute the entire kinematic chain along the same path used for playback.
export function preview(fk, path, steps = 160) {
  const bounds = new Box3(),
    points = [];
  for (let i = 0; i <= steps; i++) {
    const trace = [];
    const tcp = position(fk.evaluate(path(i / steps), trace));
    points.push(tcp);
    bounds.expandByPoint(tcp);
    for (const joint of trace) {
      bounds.expandByPoint(position(joint.pivot));
      bounds.expandByPoint(position(joint.end));
    }
  }
  return { bounds, points };
}
