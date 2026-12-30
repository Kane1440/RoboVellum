import { Vector3 } from "three";
import { tracePoints } from "../src/catalog/probe.js";
import { open } from "./browser.mjs";
import { readFile } from "node:fs/promises";
import assert from "node:assert/strict";
import { frames } from "../src/catalog/preview.js";
import { robots } from "../src/platforms.js";

// A point one metre from the axis traces a quarter-circle; the pivot stays put.
const hinge = {
  joints: [[-1, "arm", "j", "R", [0, 0, 0], [0, 0, 0], [0, 0, 1]]],
};
const sweep = [[0], [Math.PI / 2]];
const arc = tracePoints(hinge, sweep, (q) => q, 0, new Vector3(1, 0, 0));
assert(Math.abs(arc.length - Math.PI / 2) < 0.002);
assert(arc.points.at(-1).distanceTo(new Vector3(0, 1, 0)) < 1e-6);
assert.equal(tracePoints(hinge, sweep, (q) => q, 0, new Vector3()).length, 0);
const data = async (name) =>
  JSON.parse(
    await readFile(
      new URL("../src/catalog/" + name + ".json", import.meta.url),
      "utf8",
    ),
  );
const [models, { repos }, trees] = await Promise.all(
  ["models", "sources", "trees"].map(data),
);
const [coverage, paths] = await Promise.all(
  ["coverage", "meshPaths"].map(data),
);
const files = new Set(),
  ids = new Set(),
  formats = new Set();
for (const m of models) {
  assert.match(m.id, /^[a-z0-9]+$/);
  assert(
    !ids.has(m.id) && !Object.hasOwn(robots, m.id) && m.id !== "lab",
    m.id,
  );
  ids.add(m.id);
  assert(m.files.length && m.maker && m.name && m.type);
  if (m.url) assert.equal(new URL(m.url).protocol, "https:");
  for (const [repo, path, fmt, rev] of [
    ...m.files,
    ...(m.image ? [m.image] : []),
  ]) {
    assert.match(repo, /^[\w.-]+\/[\w.-]+$/);
    assert(!path.split("/").includes(".."));
    assert.match(rev || repos[repo][0], /^[a-f0-9]{40}$/);
    assert(Number.isInteger(repos[repo][1]));
    if (!fmt) continue;
    const key = repo + "/" + path;
    assert(!files.has(key), key);
    files.add(key);
    formats.add(fmt);
  }
  const t = trees[m.id];
  if (!t) continue;
  assert.equal(m.files[t.file][2], "URDF");
  if (m.preferred != null) assert.equal(t.file, m.preferred);
  const [matched, total] = coverage[m.id];
  assert(matched >= 0 && matched <= total && total >= t.meshes, m.id);
  if (t.meshes) {
    const entry = paths[m.id][t.file];
    assert.equal((entry.paths || entry).length, t.meshes, m.id);
    if (matched === total) assert((entry.paths || entry).every(Boolean), m.id);
  }
  for (const entry of Object.values(paths[m.id] || {})) {
    if (!entry.paths) continue;
    assert.match(entry.repo, /^[\w.-]+\/[\w.-]+$/);
    assert.match(entry.commit, /^[a-f0-9]{40}$/);
    assert(entry.paths.every((p) => p && !p.split("/").includes("..")));
  }
  const links = new Set([t.root]),
    joints = new Set();
  for (const [i, [parent, link, joint, kind]] of t.joints.entries()) {
    assert(
      parent >= -1 && parent < i && !links.has(link) && !joints.has(joint),
      m.id,
    );
    assert(["R", "P", "C", "F"].includes(kind));
    links.add(link);
    joints.add(joint);
  }
  assert(
    frames(
      t,
      t.joints.map(() => 0.03),
    ).every((f) => f.elements.every(Number.isFinite)),
    m.id,
  );
}
assert(Object.keys(trees).every((id) => ids.has(id)));
assert.equal(formats.size, 6);
console.log(
  models.length,
  "models",
  files.size,
  "pinned files",
  Object.keys(trees).length,
  "kinematic trees",
);
const { page: p, browser } = await open(1440, 940);
const errors = [];
const base = process.env.URL || "http://127.0.0.1:4176/";
const layout = async () =>
  assert(
    await p.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth + 1,
    ),
  );
try {
  p.setDefaultTimeout(22000);
  p.on("pageerror", (e) => errors.push(String(e)));
  await p.addInitScript(() =>
    Object.defineProperty(navigator, "globalPrivacyControl", { value: true }),
  );
  await p.goto(base + "#/robots");
  await p.waitForSelector(".rcCard");
  assert((await p.innerText(".rcBar")).includes(String(models.length)));
  assert.equal(await p.locator(".rcCard").count(), 24);
  assert(await p.isHidden("[data-reset]"));
  await p.click("[data-preview=unitreeg1]");
  await p.waitForSelector(".rcPlaying .rcLive");
  assert.equal(await p.locator(".rcLive").count(), 1);
  await p.click("[data-preview=unitreeg1]");
  assert.equal(await p.locator(".rcLive").count(), 0);
  if (process.env.PHOTOS) await p.waitForSelector(".rcVisual.loaded img");
  for (const label of ["外观齐全", "外观缺件", "仅文件"]) {
    await p.selectOption('[name="appearance"]', label);
    assert((await p.locator(".rcBadge").count()) > 0);
    assert.equal(
      await p.locator(`.rcBadge:not([data-state="${label}"])`).count(),
      0,
    );
  }
  await p.click("[data-reset]");
  await p.click("[data-next]");
  assert((await p.innerText(".rcBar")).includes("25–48"));
  await p.selectOption('[name="order"]', "stars");
  const scores = await p
    .locator(".rcStars")
    .evaluateAll((els) =>
      els.map((el) => parseInt(el.textContent.trim().replaceAll(",", ""))),
    );
  assert(
    scores.every((n, i) => Number.isFinite(n) && (!i || n <= scores[i - 1])),
  );
  for (const key of ["maker", "type"]) {
    await p.selectOption('[name="order"]', key);
    assert(await p.locator(".rcGrid h2").count());
  }
  await p.selectOption('[name="order"]', "");
  await p.selectOption('[name="maker"]', "Unitree");
  await p.selectOption('[name="type"]', "人形");
  await p.selectOption('[name="format"]', "URDF");
  await p.check(".rcToggle input");
  await p.fill(".rcFilters input", "宇树 G1");
  assert.equal(
    await p.locator(".rcCard").first().getAttribute("href"),
    "#/robots/unitreeg1",
  );
  const [file] = await Promise.all([
    p.waitForEvent("download"),
    p.click("[data-export]"),
  ]);
  const result = JSON.parse(await readFile(await file.path(), "utf8"));
  assert(
    result.items.length &&
      result.items.every(
        (m) =>
          m.maker === "Unitree" &&
          m.files.length &&
          m.files.every((f) => f.format === "URDF" && f.raw.includes(f.sha)),
      ),
  );
  await p.fill(".rcFilters input", "not-a-robot-00000");
  assert.equal(await p.locator(".rcCard").count(), 0);
  await p.click("[data-reset]");
  await p.fill(".rcFilters input", "宇树 G1");
  await p.locator(".rcCard").first().click();
  await p.waitForSelector(".poseStage.isReady");
  await layout();
  assert.equal(
    await p.locator(".poseViewport").getAttribute("data-loaded"),
    "35",
  );
  assert.equal(await p.locator(".poseJoint").count(), 29);
  assert.match(await p.innerText(".poseId small"), /39 连杆/);
  const action = (k) => p.click(`[data-do="${k}"]`);
  const slider = (joint) =>
    p.locator(`input[type=range][aria-label="${joint}_joint"]`);
  const shoulder = slider("right_shoulder_pitch");
  await action("trace");
  await action("next");
  assert.equal(await p.inputValue(".poseSeek input"), "1");
  assert.match(await p.innerText(".probeReadout"), /路径/);
  assert(Number(await shoulder.inputValue()) < -10);
  await action("previous");
  assert.equal(Number(await shoulder.inputValue()), 0);
  await action("rig");
  await action("rig");
  await action("trace");
  await action("reset");
  await action("save");
  await shoulder.press("End");
  assert(Number(await shoulder.inputValue()) > 145);
  assert.equal(Number(await slider("left_hip_pitch").inputValue()), 0);
  await action("save");
  await action("reset");
  await action("play");
  await p.waitForSelector('[data-do="play"].playing', { state: "hidden" });
  assert(Number(await shoulder.inputValue()) > 145);
  await action("reset");
  assert.equal(Number(await shoulder.inputValue()), 0);
  await action("clips");
  await p.selectOption('.clipDialog [aria-label="播放速度"]', "2");
  await p.check(".clipDialog input[type=checkbox]");
  const [download] = await Promise.all([
    p.waitForEvent("download"),
    action("exportClip"),
  ]);
  const json = JSON.parse(await readFile(await download.path(), "utf8"));
  assert.equal(json.speed, 2);
  assert.equal(json.loop, true);
  assert.equal(json.frames.length, 2);
  const upload = (data) =>
    p.setInputFiles(".clipDialog input[type=file]", {
      name: "test.motion.json",
      mimeType: "application/json",
      buffer: Buffer.from(JSON.stringify(data)),
    });
  await upload({ ...json, model: "unrelated" });
  await p.waitForSelector('.clipDialog [role="status"]:has-text("配置不同")');
  assert(await p.isHidden('[data-do="replaceClip"]'));
  assert.equal(await p.locator(".poseSteps button").count(), 2);
  const invalid = structuredClone(json);
  invalid.frames[0][0] = 1e9;
  await upload(invalid);
  await p.waitForSelector('.clipDialog [role="status"]:has-text("越界")');
  await upload(json);
  await action("appendClip");
  assert.equal(await p.locator(".poseSteps button").count(), 4);
  await action("clips");
  await upload(json);
  await action("replaceClip");
  assert.equal(await p.locator(".poseSteps button").count(), 2);
  await action("play");
  await p.waitForTimeout(1550);
  assert(await p.isVisible('[data-do="play"].playing'));
  await action("play");
  assert(await p.isVisible('[data-do="play"].paused'));
  await action("play");
  await action("reset");
  await action("demo0");
  await p.waitForFunction(
    () =>
      Number(
        document.querySelector('input[aria-label="right_shoulder_pitch_joint"]')
          .value,
      ) < -15,
  );
  await action("reset");
  await action("clips");
  await action("copyDemo");
  assert.equal(await p.locator(".poseSteps button").count(), 9);
  await action("step2");
  await shoulder.press("Home");
  await p.waitForSelector(".jointHandle:visible");
  const initial = Number(await shoulder.inputValue());
  await action("plus");
  assert(Math.abs(Number(await shoulder.inputValue()) - initial - 1) < 1e-4);
  const grip = await p.locator("[data-do=drag]").boundingBox();
  await p.mouse.move(grip.x + 10, grip.y + 15);
  await p.mouse.down();
  await p.mouse.move(grip.x + 50, grip.y + 15, { steps: 4 });
  await p.mouse.up();
  const changed = Number(await shoulder.inputValue());
  assert(changed > initial + 15);
  await action("overwrite");
  await action("step0");
  await action("step2");
  assert(Math.abs(Number(await shoulder.inputValue()) - changed) < 1e-4);
  await action("reset");
  await action("files");
  await p.waitForSelector("dialog.poseDialog[open]");
  await action("close");
  assert.equal(
    await p.locator(".rcSources article").count(),
    models.find((m) => m.id === "unitreeg1").files.length,
  );
  await p.setViewportSize({ width: 320, height: 760 });
  await layout();
  await p.click(".rcBack");
  await p.waitForSelector(".rcCard");
  await layout();
  assert.equal(await p.inputValue(".rcFilters input"), "宇树 G1");
  await p.click("[data-reset]");
  await p.selectOption('[name="format"]', "SDF");
  await p.locator(".rcCard").first().click();
  await p.waitForSelector(".rcSources");
  await layout();
  assert.equal(await p.locator(".poseCanvas").count(), 0);
  await p.goto(base + "#/bench");
  await p.click('[data-act="import"]');
  const fileData = `<robot name="Demo">
   <link name="base"><visual><geometry><box size="0.5 0.5 0.1"/></geometry></visual></link>
   <link name="left"><visual><geometry><sphere radius="0.09"/></geometry></visual></link>
   <link name="right"><visual><geometry><mesh filename="package://test/meshes/part.obj"/></geometry></visual></link>
   <joint name="slide" type="prismatic"><parent link="base"/><child link="left"/><origin xyz="0.2 0 0.1"/><limit lower="0" upper="0.15"/></joint>
   <joint name="mirror" type="prismatic"><parent link="base"/><child link="right"/><origin xyz="-0.2 0 0.1"/><limit lower="-0.15" upper="0"/><mimic joint="slide" multiplier="-1"/></joint>
  </robot>`;
  await p.setInputFiles(".armFile input", [
    { name: "demo.urdf", mimeType: "text/xml", buffer: Buffer.from(fileData) },
    {
      name: "part.obj",
      mimeType: "text/plain",
      buffer: Buffer.from("v 0 0 0\nv .1 0 0\nv 0 .1 0\nf 1 2 3\n"),
    },
  ]);
  await p.click('[data-act="whole"]');
  await p.waitForSelector(".poseStage.isReady");
  assert.equal(
    await p.locator(".poseViewport").getAttribute("data-loaded"),
    "3",
  );
  assert.match(
    await p.innerText(".poseId small"),
    /3 连杆.*1 可调关节.*1 联动/,
  );
  await p.press('input[aria-label="slide"]', "End");
  assert.equal(await p.inputValue('input[aria-label="slide 数值"]'), "150");
  await p.goto(base + "#/robots/lab");
  await p.waitForSelector(".fleetCard");
  assert.equal(await p.locator(".fleetCard").count(), 40);
  assert.deepEqual(errors, []);
  console.log(
    "Catalog search, grouping, Stars, export, mobile, joint controls, bench import and labs passed",
  );
} finally {
  await browser.close();
}
