import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { open } from "./browser.mjs";
import { demoPath, jointPath, preview } from "../src/arm/motion.js";
import {
  preset,
  values,
  position,
  compile,
  sampler,
  inverse,
  rad,
} from "../src/arm/model.js";
import {
  parseDH,
  parseMatrices,
  dhCSV,
  parseProject,
  urdf,
} from "../src/arm/io.js";

function near(arr, target, eps = 1e-6) {
  assert.equal(arr.length, target.length);
  arr.forEach((x, i) =>
    assert.ok(Math.abs(x - target[i]) <= eps, `${arr} != ${target}`),
  );
}
const pos = (m, q = values(m)) => position(compile(m).evaluate(q)).toArray();
// Check limit behavior and TCP path geometry even when playback starts at a hard stop.
for (const name of ["scara", "five", "six", "seven", "plane"]) {
  const m = preset(name);
  m.rows.forEach((j, i) => (j.q = i % 2 ? j.lo : j.hi));
  const cycle = demoPath(m),
    transition = jointPath(
      m,
      m.rows.map((j, i) => (i % 2 ? j.hi : j.lo)),
    );
  near(cycle(0), values(m));
  near(cycle(1), values(m));
  near(transition.pose(0), values(m));
  near(
    transition.pose(1),
    m.rows.map((j, i) => (i % 2 ? j.hi : j.lo)),
  );
  for (const path of [cycle, transition.pose]) {
    const { points, bounds } = preview(compile(m), path, 96);
    points.forEach((p, i) => {
      const q = path(i / 96);
      assert.ok(q.every((v, j) => v >= m.rows[j].lo && v <= m.rows[j].hi));
      near(p.toArray(), pos(m, q));
      assert.ok(bounds.containsPoint(p));
    });
  }
}
const plane = preset("plane");
near(pos(plane, [0, 0]), [500, 0, 0]);
near(pos(plane, [90, 180]), [0, 100, 0]);
const sampled = sampler(plane, 4096).advance(1000).advance(5000);
assert.equal(sampled.progress, 1);
assert.ok(sampled.radius <= 500.00001 && sampled.radius > 499.9);
let min = Infinity;
for (let i = 0; i < sampled.count; i++) {
  const p = sampled.xyz.slice(i * 3, i * 3 + 3);
  near(p, pos(plane, sampled.pose(i)), 0.0001);
  min = Math.min(min, Math.hypot(...p));
}
assert.ok(min >= 99.999 && min < 100.1);
assert.ok(inverse(plane, [600, 0, 0]).error >= 99.999);
for (const key of ["scara", "five", "six", "seven"]) {
  const m = preset(key),
    goal = pos(m);
  near(pos(parseDH(dhCSV(m))), goal);
  m.rows.forEach((j) => (j.q = 0));
  const solution = inverse(m, goal);
  near(pos(m, solution.q), goal, 0.05);
  assert.ok(solution.q.every((v, i) => v >= m.rows[i].lo && v <= m.rows[i].hi));
}
near(
  pos(
    parseDH("a alpha theta d\n0.3 0 1.57079632679 0.2", {
      mm: 1000,
      deg: 1 / rad,
    }),
  ),
  [0, 300, 200],
);
near(pos(parseDH("90 20 40 90", { form: "mdh" })), [40, -20, 0]);
near(pos(parseDH("0 10 30 90 P 0 50 40;0 80 0 0 F")), [30, -80, 50]);
near(
  pos(
    parseMatrices(
      "0 -1 0 100 1 0 0 0 0 0 1 0 0 0 0 1\n1 0 0 250 0 1 0 0 0 0 1 40 0 0 0 1",
    ),
  ),
  [100, 250, 40],
);
assert.throws(() => parseMatrices("1 0 0 0 0 -1 0 0 0 0 1 0 0 0 0 1"));
for (const bad of [
  "",
  "NaN 1 0 0",
  "0,1,,0",
  "1 2 3",
  "1 2 3 4 R 90 10",
  "0 0 0 0\n".repeat(25),
])
  assert.throws(() => parseDH(bad));
console.log(
  "FK, IK, DH, MDH and 4096 replayed samples passed. Planar radii",
  min,
  sampled.radius,
);
const { browser, page: p } = await open(1440, 900);
const errors = [];
p.on("pageerror", (e) => errors.push(e.message));
p.setDefaultTimeout(9000);
const act = (k) => p.click('[data-act="' + k + '"]:visible');
const choose = (k) => p.selectOption(".armChooser select", k);
const input = async (sel, n) => {
  const node = p.locator(sel);
  await node.fill(String(n));
  await node.blur();
};
const field = (k, n) => input('.armBody [name="' + k + '"]', n);
const q = (k, n) => input('input[type=number][data-q="' + k + '"]', n);
const tcp = async () =>
  p
    .locator(".armReadout b")
    .evaluateAll((els) => els.slice(0, 3).map((el) => Number(el.textContent)));
const text = (sel) => p.locator(sel).innerText();
async function output(k) {
  const [file] = await Promise.all([p.waitForEvent("download"), act(k)]);
  return readFile(await file.path(), "utf8");
}
const paste = async (fmt, contents) => {
  await act("import");
  await p.selectOption("[data-format]", fmt);
  if (contents) await p.fill(".armDialog textarea", contents);
  else await act("example");
};
const load = async () => {
  await act("load");
  await p.waitForSelector("dialog.armDialog", { state: "hidden" });
};
try {
  await p.addInitScript(() =>
    Object.defineProperty(navigator, "globalPrivacyControl", { value: true }),
  );
  await p.goto((process.env.URL || "http://127.0.0.1:4176/") + "#/bench");
  await p.waitForSelector(".armStage.ready");
  for (const [i, k] of ["scara", "five", "six", "seven"].entries()) {
    await choose(k);
    assert.equal(await p.locator(".armJog [data-row]").count(), i + 4);
    near(await tcp(), pos(preset(k)), 0.01);
  }
  await choose("six");
  await p.selectOption("[data-speed]", "2");
  await act("play");
  const firstAngle = 'input[type=number][data-q="0"]';
  await p.waitForFunction(
    (sel) => Math.abs(+document.querySelector(sel).value - 10) > 0.2,
    firstAngle,
  );
  await act("play");
  const paused = await tcp();
  await p.waitForTimeout(200);
  near(await tcp(), paused);
  await act("play");
  await p.waitForFunction(
    (x) =>
      Math.abs(+document.querySelector(".armReadout b").textContent - x) > 0.02,
    paused[0],
  );
  await act("play");
  await act("undo");
  near(await tcp(), pos(preset("six")), 0.01);
  await p.emulateMedia({ reducedMotion: "reduce" });
  await act("view:side");
  await act("reset");
  assert.equal(
    await p.locator(".armStage.moving,.armStage.reframing").count(),
    0,
  );
  near(await tcp(), pos(preset("six"), Array(6).fill(0)), 0.01);
  await p.emulateMedia({ reducedMotion: "no-preference" });
  await p.selectOption("[data-speed]", "1");
  await choose("plane");
  await act("reset");
  await p.waitForSelector(".armStage:not(.moving)");
  near(await tcp(), [500, 0, 0]);
  await q(0, 90);
  near(await tcp(), [0, 500, 0]);
  await act("undo");
  near(await tcp(), [500, 0, 0]);
  await act("redo");
  near(await tcp(), [0, 500, 0]);
  await act("tab:ik");
  await act("view:top");
  await p.waitForSelector(".armStage:not(.reframing)");
  await act("pick");
  const rect = await p.locator(".armCanvas").boundingBox();
  await p.mouse.click(rect.x + rect.width / 2, rect.y + rect.height / 2);
  assert.equal(
    await p.locator(".armPick").getAttribute("aria-pressed"),
    "false",
  );
  near(
    [
      Number(await p.inputValue('[name="goal0"]')),
      Number(await p.inputValue('[name="goal1"]')),
    ],
    [0, 250],
    1,
  );
  await field("goal0", 260);
  await field("goal1", 175);
  await p.click(".armSolve .orange");
  await p.waitForSelector(".armStage:not(.moving)");
  near(await tcp(), [260, 175, 0], 0.1);
  const prev = await tcp();
  await field("goal0", 600);
  await p.click(".armSolve .orange");
  assert.match(await text(".armSolveInfo"), /未收敛/);
  near(await tcp(), prev);
  await act("tab:space");
  await act("view:top");
  await p.waitForSelector(".armStage:not(.reframing)");
  await p.mouse.click(
    rect.x + rect.width / 2 - rect.height * 0.2,
    rect.y + rect.height / 2,
  );
  await p.waitForSelector(".armNote:visible");
  assert.match(await text(".armNote"), /已回放样本/);
  await p.selectOption("#pointQty", "100000");
  await p.waitForSelector(".armStats");
  assert.match(await text(".armPointCount"), /100,000/);
  await p.check("[data-slice]");
  await field("z", 100);
  await field("width", 10);
  assert.equal(await text(".armSliceCount"), "0");
  await p.selectOption("#pointQty", "4000");
  await p.waitForSelector(".armStats");
  const csv = (await output("cloudCSV")).trim().split("\n");
  assert.equal(csv.length, 4001);
  const a = csv[2].split(",").map(Number);
  near(a.slice(0, 3), pos(plane, a.slice(3)), 0.001);
  await choose("blank");
  await act("add");
  await field("a", 220);
  await p.click(".armEditForm button");
  near(await tcp(), [220, 0, 0]);
  await act("add");
  await p.selectOption('[name="form"]', "xyz");
  await p.selectOption('[name="kind"]', "P");
  await field("axis2", 0);
  await p.click(".armEditForm button");
  assert.match(await text(".armEditForm .armErr"), /零向量/);
  await field("axis1", 2);
  await field("q", 60);
  await p.click(".armEditForm button");
  await field("tcp2", 75);
  await p.click(".armTCP button");
  near(await tcp(), [220, 60, 75]);
  await act("up");
  await act("drop");
  near(await tcp(), [220, 0, 75]);
  await act("undo");
  await act("down");
  await p.reload();
  await p.waitForSelector(".armStage.ready");
  near(await tcp(), [220, 60, 75]);
  await act("export");
  const json = await output("json");
  near(pos(parseProject(json)), [220, 60, 75]);
  const xml = await output("urdf");
  await act("close");
  await paste("xml", xml);
  await load();
  near(await tcp(), [220, 0, 75], 0.01);
  await paste("dh");
  await load();
  near(await tcp(), [309.32, 209.47, 165], 0.02);
  await paste("matrix");
  await load();
  near(await tcp(), [240, 0, 180]);
  await paste("json", json);
  await load();
  near(await tcp(), [220, 60, 75]);
  const m = preset("six");
  m.rows.forEach((j) => (j.q = 0));
  await paste("xml", urdf(m));
  await load();
  near(await tcp(), pos(m), 0.01);
  await paste("xml");
  await p.selectOption("[data-base]", "turn");
  await load();
  near(await tcp(), [310, 0, 0]);
  const branch =
    '<robot name="branch"><link name="root"/><link name="a"/><link name="b"><visual><geometry><mesh filename="package://test/cap.stl"/></geometry></visual></link><joint name="fixed" type="fixed"><parent link="root"/><child link="a"/></joint><joint name="slide" type="prismatic"><parent link="root"/><child link="b"/><origin xyz="0.1 0 0.07" rpy="0 0 1.57079632679"/><axis xyz="1 0 0"/><limit lower="0" upper="0.2"/></joint></robot>';
  await act("import");
  const file = (name, s) => ({
    name,
    mimeType: "application/octet-stream",
    buffer: Buffer.from(s),
  });
  await p.setInputFiles(".armDialog input[type=file]", [
    file("model.urdf", branch),
    file(
      "cap.stl",
      "solid cap\nfacet normal 0 0 1\nouter loop\nvertex 0 0 0\nvertex .1 0 0\nvertex 0 .1 0\nendloop\nendfacet\nendsolid cap",
    ),
  ]);
  await p.selectOption("[data-tip]", "b");
  await load();
  await q(0, 250);
  near(await tcp(), [100, 200, 70]);
  await act("flag:visual");
  await paste("xml", branch.replace('type="fixed"', 'type="floating"'));
  await p.selectOption("[data-tip]", "a");
  await act("load");
  assert.match(await text(".armDialog .armErr"), /floating/);
  await act("close");
  await choose("scara");
  await p.setViewportSize({ width: 390, height: 844 });
  await act("tab:space");
  await p.check("[data-slice]");
  await act("tab:build");
  await act("add");
  await act("tab:jog");
  assert.equal(
    await p.evaluate(() => document.documentElement.scrollWidth),
    390,
  );
  assert.deepEqual(errors, []);
  console.log(
    "Browser workbench, local files, history, reload, limits, slice, exports and mobile passed",
  );
} finally {
  await browser.close();
}
