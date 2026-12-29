import { plot, steppable } from "./plots.js";
import { cases } from "./cases/index.js";
import { guides } from "./guide.js";
import { sources } from "./library.js";
import { studyHTML } from "./analysis.js";
const refs = {
  vla: ["RT-2 · 从视觉语言到动作", "https://robotics-transformer2.github.io/"],
  foundation: ["PaLM-E · 多模态具身大模型", "https://arxiv.org/abs/2303.03378"],
  diffusion: ["实时动作块执行与重规划", "https://arxiv.org/abs/2506.07339"],
  rua: [
    "Robot-Use Agents · 系统设计",
    "https://hebbianrobotics.com/blog/introducing-hebbian-rua/",
  ],
  step: [
    "Analog Devices · 微步分辨率与实际精度",
    "https://www.analog.com/en/resources/analog-dialogue/articles/mastering-precision-understanding-microstepping.html",
  ],
  gear: [
    "Modern Robotics · 传动与折算惯量",
    "https://modernrobotics.northwestern.edu/nu-gm-book-resource/8-9-actuation-gearing-and-friction/",
  ],
};
const escape = (s) =>
  s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
const text = (s) =>
  s
    .split("|")
    .map((p) => `<p>${p}</p>`)
    .join("");
function interactive(t, c, I) {
  return `<section class="design"><h2>${c.title}</h2>${text(c.context)}
 <div class="calc">
 <div class="caseParams">${c.params.map(({ name, min, max, step, val }) => `<label>${name}<output></output><input type="range" aria-label="${name}" min="${min}" max="${max}" step="${step}" value="${val}"></label>`).join("")}</div>
 <div class="visual"></div><div class="walk" hidden><button data-backstep>← 上一步</button><span></span><button data-advance>下一步 →</button></div>
 <div class="results"><table><thead><tr>${c.head.map((x) => `<th>${x}</th>`).join("")}</tr></thead><tbody></tbody></table></div>
 <div class="calcFoot"><button data-default>${I("RotateCcw", 14)} 恢复工况</button><button data-js>${I("Terminal", 15)} 查看算法</button><a download="rv-${t.id}.mjs">${I("Download", 15)} .mjs</a></div><pre hidden><code></code></pre></div>
 ${text(c.analysis)}</section>`;
}
export function bindCase(t, load) {
  const c = cases[t.id];
  if (!c) return;
  const box = document.querySelector(".calc"),
    inputs = [...box.querySelectorAll("input")];
  const list = document.querySelector(".chapter");
  const menu = document.querySelector(".sectionJump");
  for (const [index, section] of [...list.children]
    .filter((el) => el.matches("section"))
    .entries()) {
    menu.add(new Option(section.querySelector("h2").textContent, index));
  }
  menu.onchange = () => {
    list.children[+menu.value].scrollIntoView({ block: "start" });
    menu.selectedIndex = 0;
  };
  box.querySelector(".visual").onclick = (event) => {
    const zoom = event.target.closest(".plotZoom");
    if (!zoom) return;
    const expanded = zoom.previousElementSibling.classList.toggle("widePlot");
    zoom.textContent = expanded ? "完整图表 −" : "放大图表 ＋";
    zoom.setAttribute("aria-pressed", String(expanded));
  };
  function recalc() {
    const p = inputs.map((el) => {
      el.previousElementSibling.textContent = el.value;
      return +el.value;
    });
    const rows = c.run(...p);
    box.querySelector("tbody").innerHTML = rows
      .map(
        (row) =>
          `<tr>${row.map((x) => `<td>${typeof x === "number" ? Number(x.toFixed(4)) : escape(String(x))}</td>`).join("")}</tr>`,
      )
      .join("");
    const bridge = {
      gear: ["在齿轮实验中复现", (r) => [...r[0].split("/").map(Number), p[0]]],
      step: ["以 400 Hz 慢放此档", (r) => [r[0], 400]],
      pid: ["查看此组增益的响应", (r) => [p[0], p[1], r[0], p[2]]],
    }[t.id];
    if (bridge) {
      const [name, values] = bridge;
      box.querySelectorAll("tbody tr").forEach((tr, i) => {
        const button = document.createElement("button");
        button.className = "fromRow";
        button.title = name;
        button.setAttribute("aria-label", name + " " + rows[i][0]);
        button.textContent = tr.cells[0].textContent;
        tr.cells[0].replaceChildren(button);
        tr.onclick = () => load(values(rows[i]));
      });
    }
    const diagram = box.querySelector(".visual");
    const walk = box.querySelector(".walk");
    if (steppable.includes(t.id)) {
      walk.hidden = false;
      const prev = walk.querySelector("[data-backstep]"),
        next = walk.querySelector("[data-advance]");
      function draw(i) {
        diagram.innerHTML = plot(t.id, c, p, rows, i);
        walk.querySelector("span").textContent = i + 1 + " / " + rows.length;
        prev.disabled = i === 0;
        next.disabled = i === rows.length - 1;
        prev.onclick = () => draw(i - 1);
        next.onclick = () => draw(i + 1);
        box.querySelectorAll("tbody tr").forEach((tr, j) => {
          tr.className = i === j ? "chosen" : j > i ? "future" : "";
        });
      }
      const mismatch = rows.findIndex((r) => r[2] !== r[3]);
      draw(t.id === "state" && mismatch >= 0 ? mismatch : rows.length - 1);
    } else {
      diagram.innerHTML = plot(t.id, c, p, rows);
      box.querySelectorAll("tbody tr").forEach((tr, j) => {
        if (["通过", "满足", "可行", "正确"].includes(rows[j].at(-1)))
          tr.className = "chosen";
      });
    }
    const code =
      "// " +
      c.title +
      "\n// " +
      c.params.map((param, i) => param.name + " = " + p[i]).join("   ") +
      "\n" +
      CASE_SOURCE[t.id] +
      "\n\nconst data = (" +
      CASE_SOURCE[t.id].match(/function\s+(\w+)/)[1] +
      ")(" +
      p.join(", ") +
      ")\nconst fields = " +
      JSON.stringify(c.head) +
      "\nconsole.table(data.map(row => Object.fromEntries(fields.map((key,i) => [key,row[i]]))))\n";
    box.querySelector("code").textContent = code;
    box.querySelector("a").href =
      "data:text/javascript;charset=utf-8," + encodeURIComponent(code);
  }
  box.oninput = recalc;
  box.querySelector("[data-default]").onclick = () => {
    inputs.forEach((i) => (i.value = i.defaultValue));
    recalc();
  };
  box.querySelector("[data-js]").onclick = () => {
    const pre = box.querySelector("pre");
    pre.hidden = !pre.hidden;
  };
  recalc();
}
export function chapter(t, I, panel) {
  const g = guides[t.id],
    c = cases[t.id];
  const blocks = {
    C: c ? interactive(t, c, I) : "",
    M: `<section class="reason"><h2>${t.lead}</h2><p>${t.body}</p><div class="formula">${t.formula}</div><p>${g.why}</p></section>`,
    L: `<section class="micro"><h2>${g.title}</h2><p>${g.example}</p><button data-cmd="reproduce">载入这组参数 ${I("ArrowRight", 15)}</button>${panel}</section>`,
    F: `<section class="diagnosis"><h2>${g.fault}</h2><p>${t.note}</p><p>${g.diagnosis}</p></section>`,
    S: studyHTML(t, I),
  };
  const order = c?.order || "MCLF";
  const seq = order.includes("S")
    ? order.replace("S", "SF")
    : order.replace("L", "LS");
  const body = [...seq].map((k) => blocks[k]).join("");
  const links = [sources[t.source], refs[t.id]].filter(Boolean);
  return `<div class="chapter">${body}${links.map(([name, url]) => `<a class="ref" href="${url}" target="_blank" rel="noopener">${name}${I("ArrowUpRight", 15)}</a>`).join("")}</div>`;
}
