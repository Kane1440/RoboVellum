import { cases } from "../src/cases/index.js";
const CASE_SOURCE = JSON.stringify(
  Object.fromEntries(
    Object.entries(cases).map(([key, c]) => [key, c.run.toString()]),
  ),
);
import { robots } from "../src/platforms.js";
import { execFileSync } from "node:child_process";
import { build } from "esbuild";
import { createHash } from "node:crypto";
import {
  copyFile,
  readFile,
  writeFile,
  readdir,
  unlink,
} from "node:fs/promises";
import { createRequire } from "node:module";
const lucide = createRequire(import.meta.url)("lucide");
const icons =
  "Tag Mouse Orbit Rotate3d Crosshair Scan Terminal Cog Cpu Activity ScanLine BrainCircuit Copy Download Search Bookmark ArrowUpRight ArrowRight ArrowLeft ChevronRight ChevronLeft ChevronDown X Play Pause RotateCcw Expand Boxes Menu Check Home Layers BookOpen Route Grid2X2 Rows3 Plus Minus Box FlaskConical Map Network Target Lightbulb Link RefreshCw ListFilter SlidersHorizontal CircleCheck Share2 Maximize Minimize MousePointer2 Move3d Command Compass Star Eye Undo2 Redo2 FileUp FileDown Axis3d Waypoints Settings2 Tags Trash2 ChevronUp Wrench FileJson".split(
    " ",
  );
const MODEL_COUNT = String(JSON.parse(await readFile("src/catalog/models.json", "utf8")).length);
const dir = "docs/assets/";
const loader = { ".urdf": "text", ".csv": "text" };
for (let f of await readdir(dir)) if (f.endsWith(".js")) await unlink(dir + f);
await build({
  loader,
  entryPoints: { site: "src/app.js" },
  format: "esm",
  splitting: true,
  bundle: true,
  outdir: dir,
  chunkNames: "[name]-[hash]",
  minify: true,
  define: {
    CASE_SOURCE, MODEL_COUNT,
    ICONS: JSON.stringify(Object.fromEntries(icons.map((i) => [i, lucide[i]]))),
  },
});
const stylesheet =
  (await readFile("src/style.css", "utf8")) +
  "\n" +
  (await readFile("src/arm/style.css", "utf8")) + "\n" +
  (await readFile("src/catalog/style.css", "utf8")) + "\n" +
  (await readFile("src/catalog/workcell.css", "utf8"));
await writeFile(dir + "site.css", stylesheet);

// Pages caches static assets. Change their URLs only when the bundles change.
const indexPath = "docs/index.html";
const version = createHash("sha256");
for (const asset of ["site.js", "site.css"]) {
  version.update(await readFile(dir + asset));
}
const revision = version.digest("hex").slice(0, 12);
const html = await readFile(indexPath, "utf8");
await writeFile(
  indexPath,
  html.replace(
    /(\.\/assets\/site\.(?:css|js))(?:\?v=[a-f0-9]+)?"/g,
    `$1?v=${revision}"`,
  ),
);
for (let [font, file] of [
  ["@fontsource-variable/manrope", "manrope-latin-wght-normal"],
  ["@fontsource/ibm-plex-mono", "ibm-plex-mono-latin-400-normal"],
])
  await copyFile(
    "node_modules/" + font + "/files/" + file + ".woff2",
    dir + file.split("-")[0] + ".woff2",
  );
let text = "";
for (let lib of [
  "@fontsource-variable/manrope",
  "@fontsource/ibm-plex-mono",
  "lucide",
  "three",
])
  text +=
    lib +
    "\n" +
    (await readFile("node_modules/" + lib + "/LICENSE", "utf8")) +
    "\n";
await writeFile(dir + "notices.txt", text);

// Reproducible archive with only the five teaching files. Exclude all local builds.
execFileSync("python3", [
  "-c",
  `from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo
with ZipFile('docs/assets/rv-replay.zip','w') as archive:
    for name in ['README.md','replay.cpp','CMakeLists.txt','compare.py','sensor.csv']:
        archive.writestr(ZipInfo('rv-replay/' + name), Path('examples/replay',name).read_bytes(),compress_type=ZIP_DEFLATED)`,
]);

// Keep the portable edition outside of docs. It opens directly from disk.
if (process.argv.includes("--offline")) {
  const types = {
    woff2: "font/woff2",
    zip: "application/zip",
    txt: "text/plain",
    bin: "application/octet-stream",
    svg: "image/svg+xml",
    webp: "image/webp",
  };
  const data = async (file) =>
    "data:" +
    types[file.split(".").at(-1)] +
    ";base64," +
    (await readFile(dir + file)).toString("base64");
  const fleet = Object.fromEntries(
    await Promise.all(
      Object.keys(robots).map(async (id) => [
        id,
        await data("bot-" + id + ".webp"),
      ]),
    ),
  );
  const sections = await Promise.all(
    Array.from({ length: 6 }, (_, i) => data("section" + (i - 1) + ".webp")),
  );
  const art = await Promise.all(
    Array.from({ length: 8 }, (_, i) => data("part" + i + ".webp")),
  );
  const js = await build({
    loader,
    entryPoints: ["src/app.js"],
    format: "iife",
    bundle: true,
    minify: true,
    write: false,
    define: {
      CASE_SOURCE, MODEL_COUNT,
      ICONS: JSON.stringify(
        Object.fromEntries(icons.map((i) => [i, lucide[i]])),
      ),
    },
  });
  let source = js.outputFiles[0].text,
    css = stylesheet;
  for (const file of ["arm.webp", "cn.woff2", "ibm.woff2", "manrope.woff2"])
    css = css.replace("url(" + file + ")", "url(" + (await data(file)) + ")");
  for (const file of [
    "mark.svg",
    "rover.webp",
    "arm.webp",
    "rv-replay.zip",
    "notices.txt",
    "catalog-credits.txt",
    "g1-v1.bin",
    "unitree-license.txt",
    "Noto-OFL.txt",
  ])
    source = source.replaceAll("./assets/" + file, await data(file));
  const head = (await readFile("docs/index.html", "utf8")).split(
    '<link rel="icon"',
  )[0];
  const body = (await readFile("docs/index.html", "utf8"))
    .split("<body>")[1]
    .split("</body>")[0];
  const html =
    head +
    '<link rel="icon" href="' +
    (await data("mark.svg")) +
    '"><style>' +
    css +
    "</style></head><body>" +
    body +
    "<script>globalThis.rvFleet=" +
    JSON.stringify(fleet) +
    ";globalThis.rvSections=" +
    JSON.stringify(sections) +
    ";globalThis.rvIllustrations=" +
    JSON.stringify(art) +
    ";" +
    source +
    "</script></body></html>";
  await writeFile("RoboVellum.html", html);
}
