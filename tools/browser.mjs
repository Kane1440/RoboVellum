import { chromium } from "playwright-core";
export async function open(w = 1440, h = 1000) {
  const browser = await chromium.launch({
    channel: "chrome",
    headless: true,
    args: [
      "--enable-unsafe-swiftshader",
      "--use-angle=swiftshader",
      "--disable-background-timer-throttling",
    ],
  });
  const page = await browser.newPage({ viewport: { width: w, height: h } });
  page.on("pageerror", (error) => console.log("page error", error.message));
  page.on("console", (m) => {
    if (m.type() === "error") console.log("error:", m.text().slice(0, 180));
  });
  return { page, browser };
}
