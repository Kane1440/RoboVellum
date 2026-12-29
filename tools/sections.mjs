import { open } from "./browser.mjs";
import { build } from "esbuild";
import { writeFile } from "node:fs/promises";
const { page, browser } = await open();
try {
  const code = (
    await build({
      entryPoints: ["src/inspection.js"],
      format: "iife",
      globalName: "inspection",
      bundle: true,
      write: false,
    })
  ).outputFiles[0].text;
  await page.addScriptTag({ content: code });
  const locations = [];
  for (let i = -1; i < 5; i++) {
    const data = await page.evaluate(
      (i) => inspection.still(i, document.createElement("canvas")),
      i,
    );
    await writeFile(
      "docs/assets/section" + i + ".webp",
      Buffer.from(data.image.split(",")[1], "base64"),
    );
    locations.push(data.points);
    console.log(i, data.points);
  }
  await writeFile("src/projections.json", JSON.stringify(locations) + "\n");
} finally {
  await browser.close();
}
