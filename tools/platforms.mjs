import { selection } from "../src/atlas/selection.js";
import { manual } from "../src/atlas/manual.js";
import { byId } from "../src/library.js";
import { robots } from "../src/platforms.js";
import {
  parameters,
  defaults,
  forward,
  solve,
  deltaAngles,
} from "../src/kinematics.js";
import { robot } from "../src/machine.js";
import { open } from "./browser.mjs";
import * as T from "three";
import assert from "node:assert/strict";
global.document = {
  createElement: () => ({
    getContext: () => new Proxy({}, { get: () => () => {} }),
  }),
};
const arm = robot(new T.Group());
delete global.document;
const close = (x, y) => assert.ok(Math.abs(x - y) < 1e-7, x + " != " + y);
for (let k = 0; k < 100; k++) {
  const pose = (id) =>
    parameters[id].map(([, lo, hi, x], i) =>
      k === 0 ? x : lo + ((hi - lo) * ((31 * k + i * 47) % 101)) / 100,
    );
  const q = pose("six");
  arm.articulate(q);
  const pos = arm.tcp.getWorldPosition(new T.Vector3());
  const { R, p } = forward(q);
  [(pos.x - 0.84) * 200, -pos.z * 200, pos.y * 200].forEach((x, i) =>
    close(x, p[i]),
  );
  const signs = [1, -1, 1],
    axes = [0, 2, 1];
  R.forEach((r, i) =>
    r.forEach((x, j) =>
      close(
        x,
        arm.tcp.matrixWorld.elements[axes[j] * 4 + axes[i]] *
          signs[i] *
          signs[j],
      ),
    ),
  );
  const [x, y, h] = pose("delta");
  deltaAngles([x, y, h]).forEach((t, i) => {
    assert.notEqual(t, null);
    const u = (i * 2 * Math.PI) / 3;
    close(
      Math.hypot(
        x * Math.cos(u) + y * Math.sin(u) - 150 - 190 * Math.cos(t),
        y * Math.cos(u) - x * Math.sin(u),
        h - 190 * Math.sin(t),
      ),
      460,
    );
  });
}
console.log(
  "100 six-axis poses agree with the rendered tool transform and 100 Delta poses close all three links",
);
const ids = Object.keys(robots);
assert.equal(ids.length, 40);
assert.equal(new Set(ids.map((k) => robots[k].code)).size, ids.length);
assert.equal(new Set(ids.map((k) => robots[k].group)).size, 8);
assert.deepEqual(Object.keys(manual).sort(), ids.slice().sort());
for (const id of ids) {
  const [overview, peer, tradeoff] = selection[id];
  assert.ok(overview && robots[peer] && peer !== id && tradeoff, id);
  const { parts, loop, control, fault } = manual[id];
  assert.equal(parts.length, 3, id);
  assert.ok(
    parts.every((p) => Object.values(p).every(Boolean)),
    id,
  );
  assert.equal(loop.length, 5, id);
  assert.ok(control && fault, id);
  const { values, refs, links } = robots[id];
  assert.ok(
    refs.length &&
      refs.every(([title, url]) => title && url.startsWith("https://")),
    id,
  );
  assert.ok(links.length && links.every((k) => byId[k]), id);
  assert.equal(values.length, parameters[id].length, id);
  parameters[id].forEach(([key, lo, hi, initial, step], i) => {
    for (const x of [initial, values[i], hi]) {
      assert.ok(x >= lo && x <= hi, id + " " + key);
      close((x - lo) / step, Math.round((x - lo) / step));
    }
  });
  for (let k = 0; k < 2 ** parameters[id].length; k++) {
    const inputs = parameters[id].map((p, i) => p[1 + ((k >> i) & 1)]);
    const rows = solve(id, inputs).metrics;
    assert.equal(rows.length, 4, id);
    assert.doesNotMatch(
      JSON.stringify(rows),
      /NaN|Infinity|null|undefined/,
      id,
    );
  }
}
const { page: p, browser } = await open(1366, 900);
const errors = [];
p.on("pageerror", (e) => errors.push(e.message));
try {
  p.setDefaultTimeout(18000);
  await p.goto((process.env.URL || "http://127.0.0.1:4176/") + "#/robots/lab");
  await p.waitForSelector(".fleetCard");
  assert.equal(await p.locator(".fleetCard").count(), ids.length);
  const query = p.locator(".fleetSearch input");
  await query.fill("管道 弹簧");
  assert.equal(await p.locator(".fleetCard:visible").count(), 1);
  await query.fill("abc-no-such-model");
  assert.ok(await p.locator(".fleetEmpty").isVisible());
  await p.click("[data-clear]");
  assert.equal(await p.locator(".fleetCard:visible").count(), ids.length);
  await p.click(".filters a:nth-child(2)");
  await p.waitForSelector(".filters a:nth-child(2).on");
  assert.equal(await p.locator(".fleetCard").count(), 7);
  for (const width of [1366, 390, 320]) {
    await p.setViewportSize({ width, height: 900 });
    for (const [id, b] of Object.entries(robots)) {
      await p.evaluate((id) => (location.hash = "/robots/" + id), id);

      await p.waitForFunction(
        (title) =>
          document.querySelector(".modelText h1")?.textContent === title,
        b.name,
      );
      await p.waitForSelector(".rig .preview.live");
      assert.equal(
        await p.locator(".choosePeer").getAttribute("href"),
        "#/robots/" + selection[id][1],
      );
      assert.equal(await p.locator(".partPin:visible").count(), 3, id);
      assert.deepEqual(
        await p.locator(".signalList dt").allTextContents(),
        manual[id].parts.map((p) => p.name),
      );
      assert.equal(await p.locator(".controlPath li").count(), 5);
      const read = () => p.locator(".instruments b").allTextContents();
      const expected = (v) => solve(id, v).metrics.map((r) => String(r[1]));
      assert.deepEqual(await read(), expected(defaults(id)), id);
      assert.equal(await p.locator("[data-rig]").count(), defaults(id).length);
      if (width === 1366) {
        await p.locator(".partPin").nth(1).click();
        assert.ok(
          (await p.locator(".partInfo:visible").innerText()).includes(
            manual[id].parts[1].signal,
          ),
          id,
        );
        await p.click(".partInfo button");
        await p.evaluate(() => {
          let r = document.querySelector("[data-rig]");
          r.value = r.max;
          r.dispatchEvent(new Event("input"));
        });
        const a = defaults(id);
        a[0] = parameters[id][0][2];
        assert.deepEqual(await read(), expected(a), id + " dial");
        await p.click("[data-case]");
        assert.deepEqual(await read(), expected(b.values), id + " preset");
        await p.click("[data-home]");
        assert.deepEqual(await read(), expected(defaults(id)), id + " reset");
        await p.click('[data-view="play"]');
        await p.waitForSelector('[aria-label="暂停动画"][data-view]');
        await p.click('[data-view="reset"]');
      }
      if (
        await p.evaluate(
          () => document.documentElement.scrollWidth > innerWidth + 1,
        )
      )
        errors.push(width + " " + id + " overflow");
    }
    console.log(ids.length + " platform views passed at " + width);
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
