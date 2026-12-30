import "./embodied.mjs";
import "./atlas.mjs";
import "./engineering.mjs";
import { verifyCase } from "./verify-cases.mjs";
import "./sweep.mjs";
import { stages } from "../src/road.js";
import { open } from "./browser.mjs";
import { topics } from "../src/library.js";
import assert from "node:assert/strict";
const base = process.env.URL || "http://127.0.0.1:4176/";
const { page, browser } = await open(1366, 900);
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
page.on("response", (r) => {
  if (r.status() >= 400) errors.push(r.status() + ": " + r.url());
});
page.setDefaultTimeout(20000);
try {
  await page.goto(base);
  await page.waitForSelector(".strata");
  assert.equal(await page.locator(".band").count(), 8);
  await page.click('.rail a[href="#/bench"]');
  await page.waitForSelector(".armStage.ready");
  await page.click('.armCut');
  await page.waitForSelector(".scene.ready");
  assert.equal(await page.locator(".callout:visible").count(), 5);
  const op = (cmd) => page.click('[data-op="' + cmd + '"]');
  const cap = () => page.locator(".viewport").screenshot();
  await op("tags");
  assert.equal(await page.locator(".callout:visible").count(), 0);
  const body = await cap();
  await op("play");
  await page.waitForTimeout(380);
  await op("play");
  assert.notDeepEqual(body, await cap());
  await op("reset");
  await op("explode");
  await page.waitForTimeout(720);
  assert.notDeepEqual(body, await cap());
  await op("plus");
  await page.waitForSelector('.magnify output:has-text("115%")');
  await op("reset");
  const anchor = await page.locator('.anchor[data-part="2"]').boundingBox();
  await op("tags");
  await page.mouse.click(anchor.x + 17, anchor.y + 17);
  await page.waitForSelector('.component h2:has-text("肘部减速器")');
  await page.keyboard.press("Escape");
  for (let i = 0; i < 5; i++) {
    await page.click('.callout[data-part="' + i + '"]');
    await page.waitForSelector(".component input");
    assert.equal(await page.locator(".lessonLinks a").count(), 3);
    const change = await page.evaluate(() => {
      const r = document.querySelector(".component input");
      const c = document.querySelector(".computed");
      const text = c.textContent;
      r.value = r.max;
      r.dispatchEvent(new Event("input"));
      return text !== c.textContent;
    });
    assert.ok(change);
    await op("play");
    await op("explode");
    await page.waitForTimeout(175);
    await op("reset");
    await op("back");
  }
  await page.click('.benchMenu [data-cmd="contents"]');
  await page.click('.tocBody a[href="#/projects"]');
  await page.click('.projectIndex a[href="#/paths/5"]');
  await page.click(".projectFold summary");
  await page.click('[data-check="5-0"]');
  await page.reload();
  await page.click(".projectFold summary");
  await page.waitForSelector('[data-check="5-0"]:checked');
  await page.click(".stageTitle a");
  await page.waitForSelector('[data-mark="camera"]');
  await page.click(".parentLink");
  await page.waitForSelector(".projectFold");
  for (const w of [1440, 1024, 768, 600, 390, 320]) {
    await page.setViewportSize({
      width: w,
      height: w === 768 ? 1024 : w < 701 ? 820 : 900,
    });
    for (const stage of stages) {
      await go(
        "paths/" + stage.key,
        '[data-code="' + stage.key + '"]',
        "attached",
      );
      await page.evaluate(() =>
        document.querySelectorAll(".fold").forEach((el) => (el.open = true)),
      );
      if (
        await page.evaluate(
          () => document.documentElement.scrollWidth > innerWidth + 1,
        )
      )
        errors.push(w + " stage " + stage.key + " overflow");
    }
  }
  console.log(
    "CAD views, sections, controls, projects and lesson navigation passed",
  );
  await page.setViewportSize({ width: 1366, height: 900 });
  await go("library", ".cards");
  await page.click('[data-cmd="list"]');
  assert.equal(await page.locator(".listed .card").count(), 8);
  await page.click('[data-cmd="grid"]');
  await page.click(".searchBtn");
  await page.fill(".query input", "PID");
  await page.keyboard.press("Enter");
  await page.waitForSelector(".panel");
  await page.click('[data-mark="pid"]');
  await page.click('[data-cmd="lab-full"]');
  await page.keyboard.press("Escape");
  await page.click('[data-cmd="complete"]');
  await page.reload();
  await page.waitForSelector("button.mark.on");
  await page.waitForSelector('[data-cmd="complete"]:has-text("已学完")');
  console.log(
    "3D, views, search, keyboard, bookmarks and saved progress passed",
  );
  async function go(where, sel, state = "visible") {
    await page.evaluate((h) => (location.hash = "/" + h), where);
    await page.waitForSelector(sel, { state });
  }
  for (const w of [1366, 390, 320, 768, 1024]) {
    await page.setViewportSize({ width: w, height: 900 });
    for (const [path, sel] of Object.entries({
      library: ".library .card",
      "library/1": ".itemlist",
      "map/2": ".graph",
      cases: ".caseDirectory",
      "cases/1": ".caseDirectory a",
      labs: ".labgrid",
      "labs/4": ".labgrid",
      projects: ".projectIndex",
      "path/2": ".progress",
      saved: ".itemlist",
      about: ".paper",
    })) {
      await go(path, sel);
      let over = await page.evaluate(
        () => document.documentElement.scrollWidth - innerWidth,
      );
      if (over > 1) errors.push(path + " " + w + " overflow " + over);
    }
    if (![1366, 390].includes(w)) continue;
    for (const t of topics) {
      await go("read/" + t.id, '[data-mark="' + t.id + '"]');
      if (w === 1366) await verifyCase(page, t.id);
      const issue = await page.evaluate(() => {
        const play = document.querySelector("[data-cmd=lab-play]");
        if (play.title.includes("暂停")) play.click();
        const controls = [...document.querySelectorAll("[data-param]")];
        const values = controls.map((s) => s.value);
        document
          .querySelectorAll(".fold,.compareTools")
          .forEach((el) => (el.open = true));
        const click = (cmd) =>
          document.querySelector('[data-cmd="' + cmd + '"]').click();
        click("preset");
        if (
          document.querySelector(".comparison").hidden ||
          !document.querySelector(".values").textContent
        )
          return "comparison";
        click("swap");
        if (controls.some((e, i) => e.value !== values[i])) return "swap";
        click("clear");
        if (!document.querySelector(".comparison").hidden) return "clear";
        if (
          !document.querySelector(".diagnosis p").innerText ||
          document.querySelectorAll(".related a").length !== 3
        )
          return "guide";
        const set = (s, v) => {
          s.value = v;
          s.dispatchEvent(new Event("input"));
        };
        controls.forEach((s) => set(s, s.max));
        set(document.querySelector(".timeline input"), 1000);
        const s = document.querySelector(".metrics").textContent;
        if (/NaN|Infinity|undefined/.test(s) || !s) return s || "blank";
        document.querySelector("[data-cmd=lab-reset]").click();
        if (controls.some((e, i) => e.value !== values[i])) return "reset";
        if (document.querySelector(".quiz")) return "unexpected quiz";
        if (document.documentElement.scrollWidth > innerWidth + 1)
          return "overflow";
      });
      if (issue) errors.push(w + " " + t.id + " " + issue);
    }
    console.log(w + ` · all ${topics.length} lessons checked`);
  }
  await go("cases", ".caseDirectory");
  assert.equal(await page.locator(".caseDirectory a").count(), topics.length);
  await page.setViewportSize({ width: 390, height: 820 });
  await page.click('.caseDirectory a[href="#/read/gear/case"]');
  await page.waitForSelector(".design .fromRow");
  await page.waitForFunction(
    () =>
      location.hash.endsWith("/gear/case") &&
      document.querySelector(".design")?.getBoundingClientRect().top < 95,
  );
  const clipped = () =>
    page
      .locator(".chart")
      .evaluate((el) => el.scrollWidth > el.clientWidth + 1);
  assert.ok(!(await clipped()));
  await page.click(".plotZoom");
  assert.ok(await clipped());
  await page.click(".plotZoom");
  await page.selectOption(".sectionJump", "1");
  await page.waitForFunction(
    () => document.querySelector(".reason").getBoundingClientRect().top < 95,
  );
  assert.deepEqual(errors, []);
  console.log("All browser checks passed", base);
} finally {
  await browser.close();
}
