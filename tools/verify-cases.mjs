import { cases } from "../src/cases/index.js";
import assert from "node:assert/strict";
export async function verifyCase(page, id) {
  const c = cases[id];
  const { href, visible, changed, csv, original, reset } = await page.evaluate(
    () => {
      const q = (s) => document.querySelector(s);
      const a = q(".calcFoot a[download]"),
        input = q(".calc input");
      const original = a.href;
      input.value = input.value === input.max ? input.min : input.max;
      input.dispatchEvent(new Event("input", { bubbles: true }));
      const changed = a.href;
      q(".calc [data-default]").click();
      q(".calc [data-js]").click();
      const visible = Array.from(
        document.querySelectorAll(".results tbody tr"),
        (tr) => Array.from(tr.cells, (td) => td.textContent),
      );
      q(".scan").open = true;
      q(".scan [data-rescan]").click();
      const csv = q(".scan a[download]").href;
      q(".scan").open = false;
      return {
        href: a.href,
        visible,
        changed,
        csv,
        original,
        reset: q(".calc code").textContent,
      };
    },
  );
  const target = { gear: [19, 45, 90], step: [8, 400], pid: [12, 3, 3, 5] }[id];
  if (target) {
    const actual = await page.evaluate(
      (i) => {
        document.querySelectorAll(".fromRow")[i].click();
        const inputs = [...document.querySelectorAll("[data-param]")].map(
          (r) => +r.value,
        );
        document.querySelector("[data-cmd=lab-reset]").click();
        return inputs;
      },
      id === "gear" ? 1 : 3,
    );
    assert.deepEqual(actual, target, id);
  }
  if (id === "astar" || id === "state") {
    assert.ok(
      await page.evaluate(() => {
        const q = (s) => document.querySelector(s);
        const text = q(".visual").textContent;
        q("[data-backstep]").click();
        const updated = q(".visual").textContent !== text;
        q("[data-advance]").click();
        return updated && q(".visual").textContent === text;
      }),
      id,
    );
  }
  assert.equal(await page.locator(".sectionJump option").count(), 6, id);
  assert.notEqual(changed, original, id);
  assert.equal(href, original, id);
  assert.ok(
    csv.startsWith("data:text/csv") &&
      decodeURIComponent(csv).split("\r\n").length >= 3,
    id,
  );
  const raw = decodeURIComponent(href.slice(href.indexOf(",") + 1));
  assert.equal(raw, reset, id);
  // Validate against local source before evaluating the standalone module.
  const code =
    "// " +
    c.title +
    "\n// " +
    c.params.map((p) => p.name + " = " + p.val).join("   ") +
    "\n" +
    c.run.toString() +
    "\n\nconst data = (" +
    c.run.name +
    ")(" +
    c.params.map((p) => p.val).join(", ") +
    ")\nconst fields = " +
    JSON.stringify(c.head) +
    "\nconsole.table(data.map(row => Object.fromEntries(fields.map((key,i) => [key,row[i]]))))\n";
  assert.equal(raw, code, id);
  const { default: rows } = await import(
    "data:text/javascript," +
      encodeURIComponent(
        "const console={table:()=>{}};\n" + raw + "export default data",
      )
  );
  const fmt = (x) =>
    typeof x === "number" ? String(+x.toFixed(4)) : String(x);
  assert.deepEqual(rows, c.run(...c.params.map((p) => p.val)), id);
  assert.deepEqual(
    visible,
    rows.map((r) => r.map(fmt)),
    id,
  );
}
