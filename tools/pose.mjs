import assert from "node:assert/strict";
import {
  angles,
  compile,
  frame,
  fromRotationVector,
  inverse,
  orientation,
  position,
  preset,
  rotationMatrix,
  rotationVector,
  unitQuaternion,
  values,
} from "../src/arm/model.js";
const distance = (a, b) =>
  (unitQuaternion(a).angleTo(unitQuaternion(b)) * 180) / Math.PI;
for (const rpy of [
  [0, 0, 0],
  [170, 90, -15],
  [10, -90, 25],
  [1, 89.9999, 10],
  [0, 0, 180],
  [45, 25, -160],
]) {
  const m = frame([0, 0, 0], rpy),
    q = orientation(m);
  assert.ok(distance(q, orientation(frame([0, 0, 0], angles(m)))) < 1e-5);
  assert.ok(distance(q, fromRotationVector(rotationVector(q))) < 1e-5);
  assert.ok(
    distance(q, orientation(rotationMatrix(q.map((x) => -5 * x)))) < 1e-5,
  );
}
assert.throws(() => unitQuaternion([0, 0, 0, 0]));
assert.throws(() => unitQuaternion([0, Infinity, 0, 0]));
const plane = preset("plane");
const point = position(compile(plane).evaluate(values(plane))).toArray();
assert.ok(inverse(plane, point).ok);
assert.equal(inverse(plane, point, [1, 0, 0, 0]).ok, false);

const wrist = preset("six"),
  q0 = values(wrist);
const fk = compile(wrist);
const atStart = fk.evaluate(q0).clone();
q0[5] += 80;
const flipped = orientation(fk.evaluate(q0)).map((x) => -3 * x);
const twist = inverse(wrist, position(atStart).toArray(), flipped);
assert.ok(twist.ok);
assert.ok(distance(orientation(fk.evaluate(twist.q)), flipped) < 0.1);
assert.ok(position(fk.evaluate(twist.q)).distanceTo(position(atStart)) < 0.1);

let seed = 107,
  maxPosition = 0,
  maxAngle = 0;
for (const key of ["scara", "five", "six", "seven"]) {
  const m = preset(key),
    fk = compile(m);
  for (let i = 0; i < 150; i++) {
    const q = m.rows.map(
      (j) =>
        j.lo +
        ((j.hi - j.lo) * (seed = (seed * 16807) % 2147483647)) / 2147483647,
    );
    const target = fk.evaluate(q),
      p = position(target),
      r = orientation(target);
    const result = inverse(m, p.toArray(), r);
    assert.ok(result.ok, key + " target " + i);
    assert.ok(result.q.every((v, j) => v >= m.rows[j].lo && v <= m.rows[j].hi));
    const reached = fk.evaluate(result.q);
    maxPosition = Math.max(maxPosition, p.distanceTo(position(reached)));
    maxAngle = Math.max(maxAngle, distance(r, orientation(reached)));
  }
}
assert.ok(maxPosition <= 0.1 && maxAngle <= 0.1);
console.log(
  "600 generated poses passed. Max position / orientation errors:",
  maxPosition,
  "mm",
  maxAngle,
  "deg",
);
