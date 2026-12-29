import { plot } from "../src/plots.js";
import { cases } from "../src/cases/index.js";
import { topics } from "../src/library.js";
import { sample } from "../src/analysis.js";
import assert from "node:assert/strict";
assert.deepEqual(Object.keys(cases).sort(), topics.map((t) => t.id).sort());
let count = 0;
for (let t of topics) {
  let id = t.id,
    c = cases[id];
  assert.ok(["CFLM", "CLMS"].includes([...c.order].sort().join("")), id);
  const vals = c.params.map((p) => p.val);
  const candidates = [vals];
  c.params.forEach(({ min, max, val, step }, i) => {
    for (const v of [min, max, val]) {
      const k = (v - min) / step;
      assert.ok(
        v >= min && v <= max && Math.abs(k - Math.round(k)) < 1e-6,
        id + " " + JSON.stringify(c.params[i]),
      );
      candidates.push(vals.map((x, j) => (i === j ? v : x)));
    }
  });
  for (let mask = 0; mask < 2 ** vals.length; mask++)
    candidates.push(c.params.map((p, j) => (mask & (1 << j) ? p.min : p.max)));
  for (const v of candidates) {
    const result = c.run(...v);
    const visual = plot(id, c, v, result);
    assert.ok(
      visual && !/NaN|Infinity|undefined|width="-|height="-/.test(visual),
      id + " plot " + v,
    );
    assert.ok(result.length > 0, id);
    for (const row of result) {
      assert.ok(
        row.length === c.head.length &&
          row.every(
            (s) =>
              Number.isFinite(s) ||
              (typeof s === "string" && !/NaN|undefined|Infinity/.test(s)),
          ),
        id + " " + v + " : " + row,
      );
    }
    count++;
  }
  t.params.forEach((p, i) => {
    const r = sample(
      t,
      t.params.map((p) => p.val),
      0.5,
      i,
    );
    assert.ok(
      r.length >= 2 &&
        r.every(
          ({ stats }) =>
            stats.length === 4 && !/NaN|undefined|Infinity/.test(stats.join()),
        ),
      id,
    );
  });
}
const normal = (id) => cases[id].run(...cases[id].params.map((p) => p.val));
assert.deepEqual(
  normal("gear")
    .filter((r) => r[4] === "通过")
    .map((r) => r[0]),
  ["19 / 45"],
);
assert.deepEqual(
  normal("step")
    .filter((r) => r[4] === "满足")
    .map((r) => r[0]),
  [8],
);
assert.equal(normal("astar").at(-1)[2], 5);
assert.equal(cases.astar.run(3, 5, 3).at(-1)[2], 9);
assert.equal(normal("pipeline")[3][4], 80);
console.log(
  topics.length +
    " case studies · " +
    count +
    " settings and all parameter scans passed",
);

// Check physical invariants and reference cases separately from rendering.
const near = (x, y, epsilon = 1e-8) =>
  assert.ok(Math.abs(x - y) < epsilon, x + " ≠ " + y);
for (const [pair, i, speed, torque] of normal("gear")) {
  const [a, b] = pair.split("/").map(Number);
  assert.equal((1.5 * (a + b)) / 2, 48);
  near(speed * torque, 90 * 0.8 * 0.9);
  near(i, b / a);
}
assert.equal(
  cases.gear.run(90, 0.8, 1.6, 84).filter((r) => r[4] === "通过").length,
  0,
);
for (const [m, pitch, rate] of normal("step")) near(pitch * rate, 120);
for (const [volt, , amps, mech, loss] of normal("motor"))
  near(volt * amps, mech + loss);
for (const row of cases.force.run(1.2, 1.5, 0)) near(row[4], 0);
for (const row of normal("qos")) assert.equal(row[1] + row[2], 25);
const mis = normal("state").find((r) => r[2] !== r[3]);
assert.deepEqual(mis, [260, "确认 1", "搬运", "等待 2"]);
for (const [width, cap] of [
  [0.25, 0.2],
  [0.45, 0.8],
  [0.8, 1.5],
]) {
  const path = cases.drive.run(width, cap);
  for (const [, l, r] of path)
    assert.ok(Math.max(Math.abs(l), Math.abs(r)) <= cap + 1e-9);
  const [x, y, a] = path.at(-1).slice(-3);
  near(x, 2.6);
  near(y, 1.8);
  near(a, 0);
}
for (const temp of [0.25, 1, 3])
  for (const score of [-3, 3, 5]) {
    const r = cases.attention.run(score, temp);
    const total = ([, a, b, c]) => a + b + c;
    for (const row of r.slice(0, 3)) near(total(row), 100);
    near(total(r[3]), 100 - r[0][1]);
    near(r[1][4], r[3][4]);
    near(r[1][5], r[3][5]);
    const ratio = Math.exp(1 / temp);
    near(r[2][4], (ratio - 1) / (ratio + 1));
    near(r[2][5], (ratio + 2) / (ratio + 1));
  }
for (const row of normal("pipeline"))
  near(row[5], 60 + (row[0] === 3 ? 90 : 0) + row[4]);
near(normal("extrinsic").at(-1)[4], 0);
assert.equal(normal("rrt").at(-1)[1], 0);
console.log(
  "Energy, timing, kinematics, calibration, attention and replay checks passed",
);
