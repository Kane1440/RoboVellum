import { robots, photo } from "./platforms.js";
import { solve, parameters, defaults } from "./kinematics.js";
import { byId } from "./library.js";
import { previewHTML, attachPreview, associated } from "./preview.js";
import { manual } from "./atlas/manual.js";
import { selection } from "./atlas/selection.js";
const entries = Object.entries(robots);
const groups = [...new Set(entries.map(([, b]) => b.group))];
const searchIndex = Object.fromEntries(
  entries.map(([id, b]) => {
    const { tags, parts, loop, control } = manual[id];
    return [
      id,
      [
        id,
        b.name,
        b.en,
        b.title,
        b.code,
        b.group,
        b.focus,
        b.formula,
        b.preset,
        tags,
        selection[id][0],
        ...parts.flatMap((p) => Object.values(p)),
        ...loop,
        control,
        id === "six" ? "6轴 6dof 六自由度" : "",
      ]
        .join(" ")
        .toLowerCase(),
    ];
  }),
);
export function matchesRobot(id, q) {
  return q
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .every((word) => searchIndex[id].includes(word));
}
export function bindGallery(root) {
  const search = root.querySelector(".fleetSearch input");
  const cards = [...root.querySelectorAll(".fleetCard")];
  const count = root.querySelector(".fleetCount");
  root.querySelector("[data-clear]").onclick = () => {
    search.value = "";
    search.oninput();
    search.focus();
  };
  search.oninput = () => {
    let n = 0;
    for (const card of cards) {
      card.hidden = !matchesRobot(card.dataset.robot, search.value);
      if (!card.hidden) n++;
    }
    count.textContent = n + " 款";
    root.querySelector(".fleetEmpty").hidden = !!n;
  };
}
export function gallery(I, filter) {
  const selected = groups[Number(filter || "-1")];
  const link = (name, index) =>
    `<a class="${selected === groups[index] ? "on" : ""}" href="#/robots/lab${index >= 0 ? "/" + index : ""}">${name}</a>`;
  const visible = entries.filter(([, b]) => !selected || selected === b.group);
  return `<div class="fleetBar"><div class="fleetTitle"><div class="eyeline">ROBOTICS　/　PLATFORMS</div><h1>平台实验 <span class="fleetCount" role="status">${visible.length} 款</span></h1></div>
 <label class="fleetSearch">${I("Search", 17)}<input type="search" aria-label="搜索当前分类的机型、部件或任务" placeholder="搜索机型、部件或任务"></label></div>
 <div class="filters">${link("全部平台", -1)}${groups.map(link).join("")}</div>
 <div class="fleetGrid">${visible
   .map(
     ([id, b]) => `
 <a class="fleetCard" data-robot="${id}" href="#/robots/${id}"><small>${b.code} ${I("ArrowUpRight", 17)}</small>
 <img src="${photo(id)}" alt=""><b>${b.name}</b><span>${b.title}</span></a>`,
   )
   .join(
     "",
   )}</div><p class="fleetEmpty" hidden>当前分类没有匹配的机型。试试其他关键词，或<button data-clear>清空搜索</button>。</p>`;
}
export function relatedRobot(t, I) {
  const id = associated(t),
    r = robots[id];
  return `<a class="modelLink" href="#/robots/${id}"><img alt="" src="${photo(id)}"><div><small>平台实验 · ${r.name}</small><b>${r.title}</b></div>${I("ArrowUpRight", 20)}</a>`;
}
export function platformPage(id, I) {
  const bot = robots[id],
    info = manual[id];
  const [overview, peer, tradeoff] = selection[id];
  const label = id === "six" ? "关节控制" : "模型参数";
  return `<div class="reader"><div class="lessonHead"><a href="#/robots">机器人图鉴</a>${I("ChevronRight", 14)}<b>${bot.name}</b>
 <div>${id === "six" ? `<a href="#/bench/inspect">部件剖面　${I("Boxes", 17)}</a>` : `<a href="#/robots/lab">全部平台　${I("Grid2X2", 17)}</a>`}</div></div>
 <div class="rig">${previewHTML(null, I, id)}
 <aside class="partInfo" aria-live="polite" hidden><div></div><button aria-label="关闭部件说明">${I("X", 18)}</button></aside>
 <section class="dial"><div class="dialHead"><b>${label}</b><button data-home>${I("RotateCcw", 15)} 重置</button></div>
 <div class="sliders">${parameters[id].map(([name, min, max, val, step, unit], i) => `<label>${name}<output></output><input aria-label="${name}" data-rig="${i}" type="range" min="${min}" max="${max}" step="${step}" value="${val}"></label>`).join("")}</div>
 <button class="caseButton" data-case>${I("FlaskConical", 16)} ${bot.preset} ${I("ArrowRight", 16)}</button></section></div>
 <div class="instruments"></div>
 <nav class="entryNav" aria-label="图鉴目录">${["结构图解", "硬件与信号", "控制与诊断", "建模验证"].map((name, i) => `<button data-jump="${i}">${name}</button>`).join("")}</nav>
 <article class="paper modelText" data-entry><h1>${bot.name}</h1>
 <p class="lead">${overview}</p>
 <h2>关键部件</h2>
 <div class="assembly">${info.parts.map((p, i) => `<button data-part="${i}"><b><em>0${i + 1}</em> ${p.name} ${I("ArrowUpRight", 15)}</b><span>${p.note}</span></button>`).join("")}</div>
 <a class="choosePeer" href="#/robots/${peer}"><img src="${photo(peer)}" alt=""><span><b>选型对照　${robots[peer].name} ${I("ArrowUpRight", 16)}</b>${tradeoff}</span></a>
 <h2 data-entry>硬件与信号</h2>
 <p class="instrumentNote">示例配置与观测量</p>
 <dl class="signalList">${info.parts.map((p) => `<div><dt>${p.name}</dt><dd>${p.device}<span>${p.signal}</span></dd></div>`).join("")}</dl>
 <h2 data-entry>控制链路</h2>
 <ol class="controlPath">${info.loop.map((s, i) => `<li><small>0${i + 1}</small>${s}</li>`).join("")}</ol>
 <p>${info.control}</p>
 <div class="diagnosis"><b>现场排查</b><p>${info.fault}</p></div>
 <h2 data-entry>${bot.title}</h2><p>${bot.focus}</p>
 ${id === "six" ? '<section class="matrixPanel"><b>基座 → 工具中心点</b><small>4 × 4　/　mm</small><pre></pre></section>' : ""}
 <div class="formula">${bot.formula}</div><p>${bot.derivation}</p>
 <h2>对照工况 · ${bot.preset}</h2><p>${bot.experiment}</p>
 <h2>如何验证</h2><p>${bot.validation}</p>
 <div class="diagnosis"><b>模型边界</b><p>${bot.limits}</p></div>
 <div class="related"><b>关联实验</b>${bot.links.map((k) => `<a href="#/read/${k}">${byId[k].name} ${I("ArrowUpRight", 14)}</a>`).join("")}</div>
 ${bot.refs.map(([title, url]) => `<a class="ref" href="${url}" target="_blank" rel="noopener">${title}${I("ArrowUpRight", 16)}</a>`).join("")}
 </article></div>`;
}
export function runPlatform(root, id, I) {
  const inputs = [...root.querySelectorAll(".dial input")];
  const outputs = [...root.querySelectorAll(".dial output")];
  const el = root.querySelector(".preview"),
    metrics = root.querySelector(".instruments"),
    matrix = root.querySelector(".matrixPanel pre");
  const descriptors = parameters[id];
  let previous = "";
  function sync(values) {
    const key = values.join("/");
    if (key === previous) return;
    previous = key;
    values.forEach((v, i) => {
      inputs[i].value = v;
      outputs[i].textContent = +v.toFixed(2) + " " + descriptors[i][5];
    });
    const { metrics: rows, mat } = solve(id, values);
    metrics.innerHTML = rows
      .map(([k, v]) => `<div>${k}<b>${v}</b></div>`)
      .join("");
    if (mat)
      matrix.textContent = mat
        .map((r) =>
          r
            .map((x, i) =>
              (Math.abs(x) < 0.00005 ? 0 : x)
                .toFixed(i === 3 ? 1 : 4)
                .padStart(9),
            )
            .join(" "),
        )
        .join("\n");
  }
  const info = manual[id],
    detail = root.querySelector(".partInfo");
  const targets = root.querySelectorAll("[data-entry]");
  root
    .querySelectorAll("[data-jump]")
    .forEach(
      (b) => (b.onclick = () => targets[b.dataset.jump].scrollIntoView()),
    );
  const pins = info.parts.map((p, i) => {
    const pin = document.createElement("button");
    pin.className = "partPin";
    pin.textContent = i + 1;
    pin.title = p.name;
    pin.setAttribute("aria-label", "查看" + p.name);
    pin.setAttribute("aria-pressed", "false");
    pin.onclick = () =>
      show(pin.getAttribute("aria-pressed") === "true" ? -1 : i);
    el.append(pin);
    return pin;
  });
  el.querySelector(".viewHint").append("　·　点编号看部件");
  // Keep the explanation inside the viewport in expanded mode.
  const rig = root.querySelector(".rig");
  const rows = [...root.querySelectorAll("[data-part]")];
  function show(index) {
    detail.hidden = index < 0;
    pins.forEach((pin, i) => {
      pin.setAttribute("aria-pressed", String(i === index));
      rows[i].classList.toggle("selected", i === index);
    });
    if (index < 0) return;
    const p = info.parts[index];
    detail.firstElementChild.innerHTML = `<b>0${index + 1}　${p.name}</b> ${p.note}<span>${p.device}　·　${p.signal}</span>`;
  }
  detail.querySelector("button").onclick = () => show(-1);
  el.querySelector('[data-view="expand"]').addEventListener("click", () => {
    if (!el.classList.contains("full")) el.append(detail);
    else el.after(detail);
  });
  rows.forEach(
    (b, i) =>
      (b.onclick = () => {
        show(i);
        rig.scrollIntoView({ block: "start" });
      }),
  );
  const stop = attachPreview(el, null, I, id, sync);
  const update = (v) => {
    sync(v);
    el.onvalues(v);
  };
  inputs.forEach(
    (input) => (input.oninput = () => update(inputs.map((k) => +k.value))),
  );
  root.querySelector("[data-home]").onclick = () => update(defaults(id));
  root.querySelector("[data-case]").onclick = () => update(robots[id].values);
  sync(defaults(id));
  return stop;
}
