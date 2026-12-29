import { open } from "./browser.mjs";
import { writeFile } from "node:fs/promises";
import { build } from "esbuild";
const { page, browser } = await open();
try {
  const code = (
    await build({
      entryPoints: ["src/machine.js"],
      format: "iife",
      globalName: "model",
      bundle: true,
      write: false,
    })
  ).outputFiles[0].text;
  await page.addScriptTag({ content: code });
  for (let i = process.argv.includes("--rover") ? 9 : 0; i < 10; i++) {
    let url = await page.evaluate(
      (i) => model.artifact(i, document.createElement("canvas")),
      i,
    );
    await writeFile(
      "docs/assets/" +
        (i === 9 ? "rover" : i === 8 ? "arm" : "part" + i) +
        ".webp",
      Buffer.from(url.split(",")[1], "base64"),
    );
  }
} finally {
  await browser.close();
}
