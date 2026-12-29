import { stages, projects } from "../src/road.js";
import { guides } from "../src/guide.js";
import { paint } from "../src/lab.js";
import { topics, fields, sources, routes, byId } from "../src/library.js";
import assert from "node:assert/strict";
const c = new Proxy(
  {},
  {
    get:
      (obj, k) =>
      (...args) => {
        for (const a of args)
          assert.ok(typeof a !== "number" || isFinite(a), k);
      },
  },
);
assert.equal(new Set(topics.map((t) => t.id)).size, 72);
assert.deepEqual(stages.flatMap((s) => s.ids).sort(), Object.keys(byId).sort());
assert.deepEqual(Object.keys(guides).sort(), Object.keys(byId).sort());
assert.equal(projects.length, routes.length);
for (let r of routes) for (let id of r.ids) assert.ok(byId[id]);
for (const t of topics) {
  assert.ok(
    t.cat >= 0 &&
      t.body &&
      t.formula &&
      sources[t.source] &&
      fields[t.cat].includes(t.id),
    t.id,
  );
  const guide = guides[t.id];
  assert.equal(guide.links.length, 3);
  for (const id of guide.links) assert.ok(byId[id] && id !== t.id);
  assert.equal(guide.values.length, t.params.length);
  t.params.forEach(({ min, max, val, step }, i) => {
    for (const x of [val, guide.values[i]]) {
      assert.ok(x >= min && x <= max, t.id);
      const raw = (x - min) / step;
      assert.ok(Math.abs(Math.round(raw) - raw) < 1e-7, t.id);
    }
  });
  for (let r of ["min", "max", "val", "preset"])
    for (let j = 0; j <= 10; j++) {
      let res = paint(
        c,
        t.id,
        r === "preset" ? guide.values : t.params.map((p) => p[r]),
        j / 10,
      );
      assert.equal(res.length, 4, t.id);
      assert.ok(!/NaN|undefined|Infinity/.test(res.join("")), t.id);
    }
}
console.log(
  `${topics.length} experiments passed · ${topics.length * 44} parameter/time combinations`,
);

for (const [id, expected] of Object.entries({
  gear: "-15 rpm",
  jacobian: "78 mm/s",
  foc: "3 A",
  tf: "3 m",
  qos: "36 帧",
  kalman: "1.198 m",
  dijkstra: "26 / 26 步",
  pipeline: "300 ms",
  occupancy: "50%",
  extrinsic: "69.8 mm",
}))
  assert.ok(paint(c, id, guides[id].values, 1).includes(expected), id);
