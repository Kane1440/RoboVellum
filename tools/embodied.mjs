import assert from "node:assert/strict";
import { fields, topics } from "../src/library.js";
import { cases } from "../src/cases/index.js";

const all = fields.flatMap((f) => f.slice(3)).sort();
assert.deepEqual(all, topics.map((t) => t.id).sort());
assert.deepEqual(
  fields.slice(6).map((f) => f[0]),
  ["人工智能", "具身智能"],
);
assert.deepEqual(fields[7].slice(3), [
  "vla",
  "wam",
  "foundation",
  "agent",
  "rua",
  "demos",
  "diffusion",
  "evaluation",
]);
const run = (id, ...v) => cases[id].run(...v);
assert.equal(run("vla", 0, 12, 18, 8).at(-1)[5], 13.5);
assert.deepEqual(
  run("wam", 8, 12, 2, 0).map((r) => r[4]),
  [0, 0, 4, 12, 16, 16, 16, 16, 16],
);
assert.equal(run("foundation", 60, 85, 40)[0][0], "向侧方换位");
assert.equal(run("foundation", 65, 85, 40)[0][0], "直接抓杯");
assert.ok(Math.abs(run("agent", 95, 80, 0.04)[2][3] - 0.91) < 1e-9);
for (const [capture, err, expected] of [
  [240, 4, false],
  [260, 4, false],
  [280, 6, true],
  [280, 7, false],
]) {
  const row = run("rua", 260, capture, err, 6).at(-1);
  assert.equal(row[3], "通过");
  assert.equal(row[4] === "通过", expected);
}
const data = run("demos", 200, 10, 30, -40);
assert.equal(data[0][3], data[1][3]);
assert.equal(data[1][4], -8);
const paths = run("diffusion", 60, 32, 50);
assert.ok(paths[0][2] > 0 && paths[1][2] > 0 && paths[2][2] === -32);
const [a, b] = run("evaluation", 85, 30, 45, 75);
assert.ok(a[1] > b[1] && a[2] < b[2]);
console.log("Eight embodied AI cases passed reference checks");
