import { open } from "./browser.mjs";
import assert from "node:assert/strict";
const { page: p, browser } = await open();
try {
  p.setDefaultTimeout(10000);
  await p.addInitScript(() => {
    const get = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (t, ...args) {
      return t.includes("webgl") ? null : get.call(this, t, ...args);
    };
  });
  await p.goto((process.env.URL || "http://127.0.0.1:4176/") + "#/bench");
  await p.waitForSelector(".armNote:visible");
  assert.match(await p.innerText(".armNote"), /WebGL/);
  await p.click('[data-act="tab:space"]');
  await p.waitForSelector(".armStats");
  await p.click(".armCut");
  await p.waitForSelector(".scene.unavailable");
  const check = async () =>
    assert.equal(
      await p.evaluate(async () => {
        const img = new Image();
        img.src = document
          .querySelector(".deskBg")
          .style.backgroundImage.slice(5, -2);
        await img.decode();
        return img.naturalWidth;
      }),
      1260,
    );
  await check();
  await p.click('.callout[data-part="2"]');
  for (let i = 0; i < 5; i++) {
    await check();
    const range = p.locator(".component input");
    const before = await p.textContent(".computed");
    await range.press("ArrowRight");
    assert.notEqual(before, await p.textContent(".computed"));
    await p.click("[data-op=next]");
  }
  await p.click(".lessonLinks a:first-of-type");
  await p.waitForSelector(".panel canvas");
  await p.evaluate(() => (location.hash = "/robots/planet"));
  await p.waitForSelector(".rig .preview.staticView");
  assert.equal(await p.locator(".partPin:visible").count(), 0);
  assert.equal(await p.locator(".signalList dt").count(), 3);
  await p.click('[data-part="1"]');
  assert.ok((await p.locator(".partInfo").innerText()).includes("摇臂"));
  const initial = await p.innerText(".instruments");
  await p.click("[data-case]");
  assert.notEqual(await p.innerText(".instruments"), initial);
  await p.click(".choosePeer");
  await p.waitForSelector('.robotMenu [aria-current][href="#/robots/tread"]', {
    state: "attached",
  });
  console.log(
    "All static sections, metrics and lesson access passed with WebGL disabled",
  );
} finally {
  await browser.close();
}
