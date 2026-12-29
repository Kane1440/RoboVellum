import { open } from "./browser.mjs";
import { fields, byId } from "../src/library.js";
import assert from "node:assert/strict";
const { page: p, browser } = await open(1320, 840);
const errors = [];
p.on("pageerror", (e) => errors.push(e.message));
p.on("requestfailed", (r) => errors.push(r.url().slice(0, 120)));
p.setDefaultTimeout(12000);
async function checkRepoLink() {
  const link = p.locator(".repoLink:visible");
  await link.waitFor();
  assert.equal(await link.count(), 1);
  assert.equal(
    await link.getAttribute("href"),
    "https://github.com/Kane1440/RoboVellum",
  );
  assert.equal(await link.getAttribute("target"), "_blank");
  assert.match(await link.innerText(), /Star/);
}
try {
  await p.goto(process.env.URL || "http://127.0.0.1:4176/");
  await checkRepoLink();
  assert.equal(await p.locator('.rail a[href="#/projects"]').count(), 0);
  await p.setViewportSize({ width: 1320, height: 480 });
  const star = p.locator(".rail .repoLink");
  const top = (await star.boundingBox()).y;
  assert.ok(top < 100);
  const scroll = await p.locator(".railInner").evaluate((rail) => {
    rail.scrollTop = rail.scrollHeight;
    return rail.scrollTop;
  });
  assert.ok(scroll > 0);
  assert.equal((await star.boundingBox()).y, top);
  await p.setViewportSize({ width: 1320, height: 840 });
  const base = p.url().split("#")[0];
  for (const hash of ["#/paths", "#/path/start", "#/"]) {
    await p.goto(base + hash);
    await p.waitForURL(base + "#/paths");
    await p.waitForSelector(".atlas");
    assert.equal(await p.locator(".band").count(), fields.length);
    assert.equal(await p.locator('a[href="#/path/start"]').count(), 0);
  }
  await p.goto(base + "#/read/gear/start");
  await p.waitForURL(base + "#/read/gear");
  await p.waitForSelector(".lessonHead");
  await p.click(".rail .brand");
  await p.click('.railList a[href="#/path/0"]');
  await p.click(".pageTitle a.primary");
  await p.waitForSelector(".lessonHead");
  await p.click('.lessonHead [aria-label="下一节"]');
  await p.waitForURL(/#\/read\/[a-z0-9]+\/0$/);
  await p.click(".rail .brand");
  for (const [idx, f] of fields.entries()) {
    await p.click('[data-layer="' + idx + '"] .layerText');
    await p.waitForSelector(".preview.live");
    assert.equal(await p.textContent(".course h1"), byId[f[3]].name);
    assert.equal(await p.locator(".railList a").count(), f.length - 3);
    assert.ok(
      await p.evaluate(() => {
        const box = (s) => document.querySelector(s).getBoundingClientRect();
        return (
          box(".preview").bottom <= box("article").top &&
          box(".rail").right <= box("article").left &&
          box(".chapter").top < innerHeight
        );
      }),
    );
    await p.click('[data-view="play"]');
    await p.waitForSelector('[aria-label="暂停动画"][data-view]');
    await p.click('[data-view="reset"]');
    if (!idx) {
      await p.click('[data-view="expand"]');
      await p.waitForSelector(".preview.full");
      await p.keyboard.press("Escape");
      await p.waitForSelector(".preview:not(.full)");
      await p.click(".focusPart");
      await p.waitForSelector(".scene.ready");
      assert.equal(await p.textContent(".component h2"), "肘部减速器");
      await p.goBack();
      await p.waitForSelector(".preview.live");
    }
    await p.click(".rail .brand");
  }
  for (const width of [320, 390, 768, 960, 1280, 1920]) {
    await p.setViewportSize({ width, height: 820 });
    assert.ok(
      await p.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
  }
  await p.setViewportSize({ width: 390, height: 844 });
  await checkRepoLink();
  await p.click(".mobileBar button[data-cmd=rail]");
  await p.waitForSelector('.drawer .rail a[href="#/labs"]');
  await checkRepoLink();
  await p.keyboard.press("Escape");
  await p.click('[data-layer="5"]');
  await p.waitForSelector(".preview.live");
  await p.click(".mobileBar button[data-cmd=rail]");
  await p.click('.railList a[href="#/read/slam"]');
  await p.waitForSelector(".preview.live");
  await p.click(".focusPart");
  await p.waitForFunction(() => scrollY > 100);
  await p.click(".mobileBar button[data-cmd=rail]");
  await p.selectOption("[data-choose]", { value: "#/read/gear" });
  await p.waitForSelector('.preview.live[data-pin="2"]');
  assert.deepEqual(errors, []);
  console.log(
    "Stack, robot previews, section links, mobile drawer and lesson switching passed",
  );
} finally {
  await browser.close();
}
