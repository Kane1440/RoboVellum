import assert from "node:assert/strict";
import { arc, mecanum, steering, struts } from "../src/atlas/variants.js";
import { solve } from "../src/kinematics.js";

function close(a, b, tolerance = 1e-7) {
  assert.ok(Math.abs(a - b) < tolerance, `${a} differs from ${b}`);
}
const numbers = (id, ...args) =>
  solve(id, args).metrics.map(([, value]) => parseFloat(value));

// Recover the instantaneous turning centre from each front wheel.
assert.deepEqual(steering(0), [0, 0]);
for (const angle of [-38, -10, 1, 20, 38]) {
  const [l, r] = steering(angle);
  const radius = (a) => 1.2 / Math.tan((a * Math.PI) / 180);
  close(radius(l) + 0.4, radius(r) - 0.4);
  close(radius(l) + 0.4, radius(angle));
}
for (const [x, y, w] of [
  [1, 0, 0],
  [0, 0.8, -0.2],
  [-0.1, 0.3, 1],
]) {
  const [fl, fr, rl, rr] = mecanum(x, y, w);
  close((fl + fr + rl + rr) / 4, x);
  close((-fl + fr + rl - rr) / 4, y);
  close((-fl + fr - rl + rr) / 1.6, w);
}
// Rigid platform motion preserves all fifteen distances between upper joints.
const distance = (p, q) => Math.hypot(...p.map((v, i) => v - q[i]));
const neutral = struts(355, 0, 0);
const tilted = struts(500, 16, -13);
for (let i = 0; i < 6; i++) {
  close(distance(...neutral[i]), distance(...neutral[0]));
  for (let j = 0; j < i; j++)
    close(
      distance(neutral[i][1], neutral[j][1]),
      distance(tilted[i][1], tilted[j][1]),
    );
}
assert.deepEqual(arc(100, 0), [0, 100]);
arc(100, 90).forEach((v) => close(v, 200 / Math.PI));

// Support reactions and angular momentum must balance after display rounding.
for (const e of [-200, 0, 180]) {
  const [a, b, total] = numbers("twin", 420, 12, e);
  close(a + b, total, 0.016);
  close(210 * (b - a), total * e, 2.2);
}
const [body, arm] = numbers("orbit", 70, 0.8, 0.15);
close(0.8 * body + 0.15 * arm, 0, 0.006);
close(arm - body, 70, 0.011);
close(numbers("pipe", 340, 0.7, 0)[0], 0);
close(numbers("cobot", 680, 60, 0)[0], 0);
close(numbers("soft", 0, 1, 40)[3], 48);
for (const [reach, count] of [
  [1.4, 0],
  [1.5, 2],
  [2, 3],
])
  assert.equal(numbers("swarm", 4, 1, reach)[1], count);
console.log(
  "Steering, wheel speeds, rigid links, bending, statics, momentum and network thresholds passed",
);
