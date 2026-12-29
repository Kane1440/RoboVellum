// Run after building. Serve the real app under its production URL in an
// isolated browser context. No measurement requests reach either service.
import { open } from "./browser.mjs";
import { readFile } from "node:fs/promises";
import assert from "node:assert/strict";
const { page, browser } = await open(1440, 960);
const base = "https://kane1440.github.io/RoboVellum/";
const views = [],
  counts = [],
  errors = [];
let scripts = 0;
page.on("pageerror", (e) => errors.push(e.message));
page.setDefaultTimeout(9000);
try {
  await page.context().route("**/*", async (route) => {
    const req = route.request(),
      url = new URL(req.url());
    if (req.url().startsWith(base)) {
      const file = url.pathname.slice("/RoboVellum/".length) || "index.html";
      return route.fulfill({ path: "docs/" + file });
    }
    if (url.hostname === "api.counterapi.dev") {
      counts.push({ url: req.url(), referer: req.headers().referer });
      return route.fulfill({
        headers: { "access-control-allow-origin": "*" },
        json: { data: { up_count: 12000 + counts.length } },
      });
    }
    if (req.url() === "https://cloud.umami.is/script.js") {
      scripts++;
      const body = process.env.TRACKER_FILE
        ? await readFile(process.env.TRACKER_FILE, "utf8")
        : "window.umami={track:fn=>fetch('/measure',{method:'POST',body:JSON.stringify({payload:fn({website:window.site})})})};window.site=document.currentScript.dataset.websiteId";
      return route.fulfill({ contentType: "text/javascript", body });
    }
    if (url.pathname === "/measure" || url.hostname === "gateway.umami.is") {
      if (req.method() === "POST") views.push(req.postDataJSON().payload);
      return route.fulfill({
        headers: {
          "access-control-allow-origin": "*",
          "access-control-allow-headers": "*",
        },
        json: {},
      });
    }
    return route.abort();
  });
  const entry = base + "?v=cache&utm_source=x&secret=hidden";
  await page.goto(entry + "#/path/start", {
    referer: "https://t.co/private?key=test",
  });
  await page.waitForSelector("[data-pv]:visible");
  await page.waitForFunction(() => !!window.umami);
  assert.equal(await page.textContent("[data-pv] b"), "12,001");
  await page.click('.railLinks a[href="#/paths"]');
  await page.click('[data-layer="0"] .layerText');
  await page.waitForSelector(".lessonHead");
  await page.goto(entry + "#/read/gear/0");
  await page.waitForURL("**/gear/0");
  await page.evaluate(() => {
    const link = document.querySelector(".rail .repoLink");
    link.addEventListener("click", (e) => e.preventDefault(), { once: true });
    link.click();
  });
  await page.goto(entry + "#/read/gear/case");
  await page.waitForSelector("[data-pv]:visible");
  await page.goto(entry + "#/paths");
  await page.waitForSelector(".atlas");
  await page.waitForFunction(
    () => document.querySelector("[data-pv] b")?.textContent === "12,004",
  );
  await page.waitForTimeout(450);
  assert.equal(scripts, 1);
  assert.equal(counts.length, 4);
  assert.equal(new Set(counts.map((c) => c.url)).size, counts.length);
  assert.ok(
    counts.every(
      ({ url, referer }) =>
        !referer &&
        /^https:\/\/api\.counterapi\.dev\/v2\/zhujhs-team-6653\/robovellum-pv\/up\?r=[a-z0-9]+$/.test(
          url,
        ),
    ),
  );
  assert.deepEqual(
    views.map((v) => v.name || v.url),
    [
      "/RoboVellum/?utm_source=x#/paths",
      "/RoboVellum/#/read/gear",
      "github-star-click",
      "/RoboVellum/#/read/gear/case",
      "/RoboVellum/#/paths",
    ],
  );
  assert.equal(views[0].referrer, "https://t.co/");
  assert.equal(views[2].url, "/RoboVellum/#/read/gear");
  assert.ok(!JSON.stringify(views).includes("hidden"));
  assert.ok(
    views.every((v) => v.website === "42c5f2a8-81cd-40a1-9f6b-a99cac9dbba4"),
  );
  await page.addInitScript(() =>
    Object.defineProperty(navigator, "globalPrivacyControl", { value: true }),
  );
  await page.reload();
  await page.waitForSelector(".atlas");
  assert.equal(await page.locator("[data-pv]:visible").count(), 0);
  assert.equal(scripts, 1);
  assert.equal(counts.length, 4);
  assert.deepEqual(errors, []);
  console.log(
    "Analytics: 4 views, 1 Star click, private referrer, no duplicate route or GPC hits.",
  );
} finally {
  await browser.close();
}
