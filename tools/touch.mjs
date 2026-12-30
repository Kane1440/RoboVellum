import { open } from "./browser.mjs";
import assert from "node:assert/strict";
const { browser } = await open();
try {
  const p = await browser.newPage({
    viewport: { width: 390, height: 840 },
    isMobile: true,
    hasTouch: true,
  });
  p.setDefaultTimeout(12000);
  await p.goto((process.env.URL || "http://127.0.0.1:4176/") + "#/bench/inspect");
  await p.waitForSelector(".scene.ready");
  await p.evaluate(() => document.fonts.ready);
  const c = await p.context().newCDPSession(p);
  async function gesture(points) {
    for (let i = 0; i <= 9; i++) {
      await c.send("Input.dispatchTouchEvent", {
        type: i === 0 ? "touchStart" : i === 9 ? "touchEnd" : "touchMove",
        touchPoints: i === 9 ? [] : points(i / 8),
      });
      await p.waitForTimeout(32);
    }
  }
  const anchor = '.anchor[data-part="2"]';
  const x = (await p.locator(anchor).boundingBox()).x;
  await gesture((t) => [{ id: 1, x: 130 + t * 125, y: 423 }]);
  await p.waitForFunction(
    ([s, x]) =>
      Math.abs(document.querySelector(s).getBoundingClientRect().x - x) > 8,
    [anchor, x],
  );
  assert.equal(await p.evaluate(() => scrollY), 0);
  await p.tap("[data-op=reset]");
  await gesture((t) =>
    [1, 2].map((id) => ({
      id,
      x: 195 + (id === 1 ? -1 : 1) * (40 + 36 * t),
      y: 416,
    })),
  );
  assert.ok(parseInt(await p.textContent(".magnify output")) > 140);
  await p.tap("[data-op=reset]");
  await p.tap('.callout[data-part="2"]');
  await p.waitForSelector(".component h2");
  assert.equal(await p.textContent(".component h2"), "肘部减速器");
  await gesture((t) => [{ id: 1, x: 160, y: 780 - 210 * t }]);
  await p.waitForFunction(
    () => document.querySelector(".component").scrollTop > 30,
  );
  await p.setViewportSize({ width: 844, height: 390 });
  await p.waitForFunction(
    () => document.querySelector(".scene").clientHeight >= 380,
  );
  await p.tap("[data-op=back]");
  await p.waitForSelector(".component", { state: "hidden" });
  console.log(
    "Mobile rotation, pinch zoom, component scrolling and landscape passed",
  );
} finally {
  await browser.close();
}
