import assert from "node:assert/strict";
import { open } from "./browser.mjs";
import {
  compile,
  values,
  orientation,
  position,
  preset,
  unitQuaternion,
} from "../src/arm/model.js";
const { browser, page: p } = await open(1420, 870);
const errors = [];
const base = (process.env.URL || "http://127.0.0.1:4176/") + "#/bench";
const act = (k) => p.click('[data-act="' + k + '"]:visible');
const mode = (k) => p.selectOption("[data-ik-mode]", k);
const field = (k) => p.locator('.armSolve [name="' + k + '"]');
const fill = (k, v) => field(k).fill(String(v));
const xyz = () =>
  p
    .locator(".armReadout b")
    .evaluateAll((els) => els.slice(0, 3).map((el) => Number(el.textContent)));
const quat = async () =>
  unitQuaternion(
    (await p.inputValue(".armLiveQuat")).trim().split(/\s+/).map(Number),
  );
const stats = () => p.innerText(".armSolveInfo");
const wait = () => p.waitForSelector(".armStage:not(.moving):not(.reframing)");
const solve = async () => {
  await p.click(".armSolve .orange");
  await wait();
};
const near = (a, b, eps = 0.02) =>
  assert.ok(
    a.every((x, i) => Math.abs(x - b[i]) < eps),
    a + " expected " + b,
  );
const center = async (page) => {
  const box = await page
    .locator('[data-grip="center"] circle:last-child')
    .boundingBox();
  return [box.x + box.width / 2, box.y + box.height / 2];
};
const drag = async ([x, y], dx, dy) => {
  await p.mouse.move(x, y);
  await p.mouse.down();
  await p.mouse.move(x + dx, y + dy, { steps: 5 });
  await p.mouse.up();
};
const quiet = async (page) => {
  page.on("pageerror", (e) => errors.push(e.message));
  page.setDefaultTimeout(12000);
  await page.addInitScript(() =>
    Object.defineProperty(navigator, "globalPrivacyControl", { value: true }),
  );
  await page.goto(base);
  await page.waitForSelector(".armStage.ready");
  await page.click('[data-act="tab:ik"]');
  await page.waitForSelector(".armStage:not(.reframing)");
  await page.waitForSelector(".armGizmo:visible");
};
try {
  await quiet(p);
  const initial = await xyz();
  await drag(await center(p), -28, -8);
  assert.match(await stats(), /已到达/);
  assert.ok((await xyz())[0] < initial[0] - 12);
  await act("undo");
  await wait();
  near(await xyz(), initial);
  await act("view:front");
  await wait();
  const [x, y] = await center(p);
  await drag([x + 83, y], -30, 6);
  const linear = await xyz();
  assert.ok(linear[0] < initial[0] - 15);
  near(linear.slice(1), initial.slice(1));
  await act("undo");
  await wait();
  near(await xyz(), initial);
  await act("view:top");
  await wait();
  const [u, v] = await center(p),
    r = 64 / Math.sqrt(2);
  const startQ = await quat();
  await drag([u + r, v - r], -9, -8);
  assert.equal(await p.inputValue("[data-ik-mode]"), "rpy");
  assert.match(await stats(), /已到达/);
  near(await xyz(), initial);
  assert.ok((await quat()).angleTo(startQ) > 0.12);
  await act("undo");
  await wait();
  near(await xyz(), initial);
  await mode("rpy");
  await fill("goal0", 418);
  await fill("rpy2", 32);
  await solve();
  assert.match(await stats(), /已到达.*姿态/);
  near(await xyz(), [418, initial[1], initial[2]]);
  const solvedQ = await quat();
  await mode("quat");
  await p.selectOption("[data-quat-order]", "wxyz");
  assert.equal(
    await p.locator(".armQuat input").first().getAttribute("name"),
    "quat3",
  );
  for (let i = 0; i < 4; i++) await fill("quat" + i, 0);
  await solve();
  assert.match(await stats(), /不能为零/);
  near(await xyz(), [418, initial[1], initial[2]]);
  const m = preset(),
    fk = compile(m),
    joints = values(m);
  joints[5] += 38;
  const desired = fk.evaluate(joints),
    targetQ = orientation(desired),
    targetP = position(desired).toArray();
  for (let i = 0; i < 4; i++) await fill("quat" + i, -3 * targetQ[i]);
  for (let i = 0; i < 3; i++) await fill("goal" + i, targetP[i]);
  await solve();
  assert.match(await stats(), /已到达/);
  assert.ok((await quat()).angleTo(unitQuaternion(targetQ)) < 0.002);
  near(await xyz(), targetP);
  assert.ok((await quat()).angleTo(solvedQ) > 0.1);
  for (const k of ["rotvec", "matrix", "rpy", "quat"]) {
    await mode(k);
    await solve();
    assert.match(await stats(), /已到达/);
    assert.ok((await quat()).angleTo(unitQuaternion(targetQ)) < 0.002);
  }
  await mode("matrix");
  await fill("transform", "1 2 3");
  await solve();
  assert.match(await stats(), /局部变换/);
  await act("here");
  await solve();
  assert.match(await stats(), /已到达/);
  await p.selectOption("#gripMode", "off");
  await p.waitForSelector(".armGizmo", { state: "hidden" });
  await p.selectOption("#gripMode", "tool");
  await p.waitForSelector(".armGizmo:visible");
  await p.selectOption(".armChooser select", "plane");
  await act("tab:ik");
  await wait();
  await mode("rpy");
  await fill("rpy0", 90);
  const planar = await xyz();
  await solve();
  assert.match(await stats(), /未收敛/);
  near(await xyz(), planar);
  await act("here");
  await act("view:front");
  await wait();
  await drag(await center(p), 0, -40);
  assert.match(await stats(), /未收敛/);
  near(await xyz(), planar);
  console.log(
    "XYZ drag, axial translation, rotation, undo, impossible pose, conversions and full IK passed",
  );
  const phone = await browser.newPage({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  });
  await quiet(phone);
  const [cx, cy] = await center(phone);
  const c = await phone.context().newCDPSession(phone);
  for (let i = 0; i <= 7; i++) {
    await c.send("Input.dispatchTouchEvent", {
      type: i === 0 ? "touchStart" : i === 7 ? "touchEnd" : "touchMove",
      touchPoints: i === 7 ? [] : [{ id: 1, x: cx - 4 * i, y: cy }],
    });
    await phone.waitForTimeout(38);
  }
  await phone.waitForFunction(() =>
    document.querySelector(".armSolveInfo").textContent.includes("已到达"),
  );
  assert.ok(
    Number(await phone.locator(".armReadout b").first().textContent()) <
      initial[0] - 10,
  );
  assert.equal(
    await phone.evaluate(() => document.documentElement.scrollWidth),
    390,
  );
  assert.deepEqual(errors, []);
  console.log("Mobile touchscreen TCP drag passed");
} finally {
  await browser.close();
}
