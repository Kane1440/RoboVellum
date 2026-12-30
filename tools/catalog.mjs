import { open } from "./browser.mjs";
import { readFile } from "node:fs/promises";
import assert from "node:assert/strict";
import { frames } from "../src/catalog/preview.js";
import { robots } from "../src/platforms.js";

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
  if (process.env.PHOTOS) await p.waitForSelector(".rcVisual.loaded img");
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
  await p.waitForSelector(".rcOrbit");
  await layout();
  const output = await p.innerText(".rcControls output");
  await p.press(".rcControls input", "End");
  assert.notEqual(await p.innerText(".rcControls output"), output);
  await p.click(".rcControls button");
  assert.equal(await p.innerText(".rcControls output"), output);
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
  assert.equal(await p.locator(".rcOrbit").count(), 0);
  await p.goto(base + "#/robots/unitreeg1");
  await p.click("[data-work]");
  await p.waitForSelector(".armDialog textarea");
  assert.equal(await p.inputValue("[data-format]"), "xml");
  assert(
    (await p.inputValue(".armDialog textarea")).includes(
      "left_hip_pitch_joint",
    ),
  );
  await p.click('[data-act="load"]');
  await p.waitForSelector("dialog.armDialog", { state: "hidden" });
  assert((await p.locator(".armJog [data-row]").count()) > 0);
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
