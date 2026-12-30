import { pageView, starClick } from "./analytics.js";
import { chapter, bindCase } from "./chapter.js";
import { cases } from "./cases/index.js";
import { bindStudy, studiesById } from "./analysis.js";
import { robots } from "./platforms.js";
import {
  bindGallery,
  matchesRobot,
  gallery,
  platformPage,
  runPlatform,
  relatedRobot,
} from "./fleet.js";
import { stackHome, rail } from "./stack.js";
import { previewHTML, attachPreview } from "./preview.js";
import { workbench, instrument } from "./bench.js";
import { stages, projects } from "./road.js";
import { guides } from "./guide.js";
import { fields, topics, byId, routes, sources } from "./library.js";
import { paint } from "./lab.js";
const $ = (s, e = document) => e.querySelector(s),
  $$ = (s, e = document) => [...e.querySelectorAll(s)];
const icons = ICONS;
const I = (key, n = 19) =>
  '<svg aria-hidden="true" width="' +
  n +
  '" height="' +
  n +
  '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' +
  icons[key]
    .map(
      ([tag, o]) =>
        "<" +
        tag +
        " " +
        Object.entries(o)
          .map(([k, v]) => k + '="' + v + '"')
          .join(" ") +
        "/>",
    )
    .join("") +
  "</svg>";
const iconButton = (id, icon, title) =>
  `<button data-cmd="${id}" class="icon" aria-label="${title}" title="${title}">${I(icon)}</button>`;
const gh = "https://github.com/Kane1440/RoboVellum";
const github =
  '<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M12 0a12 12 0 0 0-3.79 23.38c.6.11.82-.26.82-.58v-2.23c-3.34.73-4.04-1.42-4.04-1.42-.55-1.39-1.34-1.76-1.34-1.76-1.09-.74.08-.73.08-.73 1.21.08 1.84 1.24 1.84 1.24 1.07 1.83 2.81 1.3 3.5.99.11-.78.42-1.3.76-1.6-2.66-.31-5.46-1.34-5.46-5.94 0-1.31.47-2.38 1.24-3.22-.12-.3-.54-1.52.12-3.18 0 0 1.01-.32 3.3 1.23a11.55 11.55 0 0 1 6 0c2.3-1.55 3.3-1.23 3.3-1.23.66 1.66.24 2.88.12 3.18a4.6 4.6 0 0 1 1.24 3.22c0 4.61-2.8 5.63-5.48 5.93.43.37.81 1.1.81 2.22v3.3c0 .32.22.7.83.58A12 12 0 0 0 12 0Z"/></svg>';
const repoLink = `<a class="repoLink" href="${gh}" target="_blank" rel="noopener noreferrer"
  aria-label="在新标签页打开 RoboVellum 的 GitHub 仓库，前往点 Star"
  title="打开 GitHub 仓库，点击 Star 支持 RoboVellum">
  ${github}<span>GitHub</span><strong>${I("Star", 16)}Star</strong>${I("ArrowUpRight", 14)}
</a>`;
const brand =
  '<a class="brand" href="#/paths"><img src="./assets/mark.svg" alt="">RoboVellum</a>';
const nav = [
  ["paths", "技术栈总览"],
  ["bench", "三维工作台"],
  ["projects", "项目实战"],
  ["library", "知识库"],
  ["map", "知识图谱"],
  ["labs", "互动实验室"],
];
const num = (i) => String(i + 1).padStart(2, "0");
const art = (i) =>
  `<img class="art" src="${globalThis.rvIllustrations?.[i] ?? "./assets/part" + i + ".webp"}" alt="">`;
const over = (t) => `<div class="over"><i></i>${t}</div>`;
const read = (key, other) => {
  try {
    return JSON.parse(localStorage.getItem("rv." + key)) ?? other;
  } catch {
    return other;
  }
};
const write = (key, v) => {
  try {
    localStorage.setItem("rv." + key, JSON.stringify(v));
  } catch {
    toast("存储不可用，本次进度仅在当前页面保留");
  }
};
let checks = read("checks", []),
  marks = read("marks", []),
  done = read("done", []),
  list = read("list", false),
  last = read("last", ""),
  endPage = () => {},
  tab,
  slug,
  toastId;
const root = $("#main"),
  modal = $("#search");
function toast(text) {
  let el = $("#toast");
  el.textContent = text;
  el.className = "show";
  clearTimeout(toastId);
  toastId = setTimeout(() => (el.className = ""), 2200);
}
function contents() {
  if (modal.open) modal.close();
  modal.onkeydown = null;
  modal.classList.add("directory");
  const sections = [
    ["paths", "技术栈总览", "Layers"],
    ["robots", "机器人图鉴", "Boxes"],
    ["robots/lab", "平台实验", "FlaskConical"],
    ["cases", "工程案例", "Terminal"],
    ["bench", "三维工作台", "Box"],
    ["projects", "项目实战", "Route"],
    ["library", "知识库", "BookOpen"],
    ["labs", "互动实验室", "FlaskConical"],
    ["map", "知识图谱", "Network"],
    ["saved", "我的收藏", "Bookmark"],
    ["about", "参考资料", "Layers"],
  ];
  modal.innerHTML = `<div class="tocHead"><b>知识目录</b>${iconButton("close", "X", "关闭目录")}</div><div class="tocBody">${sections.map(([id, label, icon]) => `<a href="#/${id}">${I(icon, 18)}${label}${I("ChevronRight", 15)}</a>`).join("")}</div>`;
  modal.showModal();
}
function header(r) {
  document.body.classList.toggle("operating", tab === "bench");
  document.body.classList.remove("drawer");
  const course =
    tab === "read" && allRoutes[r]?.ids.includes(slug)
      ? { ...allRoutes[r], index: r }
      : null;
  $("#header").innerHTML =
    tab === "bench"
      ? ""
      : `<div class="mobileBar">${iconButton("rail", "Menu", "打开导航")}${repoLink}${brand}${iconButton("search", "Search", "搜索")}</div>
 <div class="shade" data-cmd="rail"></div><div class="rail">${rail({ I, brand, repoLink, tab, slug, course, done })}</div>`;
  toggleDrawer(false);
  const choose = $("[data-choose]");
  if (choose) choose.onchange = () => (location.hash = choose.value);
  $("#footer").innerHTML = "";
}
function projectsIndex() {
  return `<div class="wrap roadContent"><h2>项目实战</h2>
 <p>选一个项目，动手运行示例代码，再对照清单验收结果。</p><div class="projectIndex">${stages.map((s, i) => `<a href="#/paths/${i}"><small>${num(i)}</small><div><b>${s.build}</b><p>${s.name}</p></div><span>${countDone(s)} / ${s.ids.length}</span>${I("ChevronRight")}</a>`).join("")}</div></div>`;
}
function cards() {
  return fields
    .map(
      ([name, en, desc, ...ids], i) => `<a class="card" href="#/library/${i}">
 <div class="cardtop"><small>${num(i)} / ${en.toUpperCase()}</small>${I("ArrowUpRight", 20)}</div>
 <div class="figure">${art(i)}</div><div class="cardtext"><h3>${name}</h3><p>${desc}</p></div><div class="cardfoot">${ids.length} 个知识点 ${I("ChevronRight", 16)}</div></a>`,
    )
    .join("");
}
function catalog() {
  return `<section class="wrap cat" id="explore"><div class="row titleRow"><h2>技术领域</h2><span class="counter">8 个领域 · ${topics.length} 个知识点</span>
<div class="switch">${iconButton("grid", "Grid2X2", "网格视图")}${iconButton("list", "Rows3", "列表视图")}</div></div>
<div class="cards ${list ? "listed" : ""}">${cards()}</div></section>`;
}
function pathCards() {
  return `<div class="pathcards">${routes
    .map(({ name, desc, ids }, i) => {
      const count = ids.filter((id) => done.includes(id)).length;
      return `<a class="pathcard" href="#/path/${i}"><small>PATH ${num(i)} / ${ids.length} 节</small><h3>${name} ${I("ArrowUpRight")}</h3><p>${desc}</p><progress value="${count}" max="${ids.length}"></progress><span>已完成 ${count} / ${ids.length}</span></a>`;
    })
    .join("")}</div>`;
}
function title(en, label, desc, side = "") {
  return `<div class="pageTitle"><div>${over(en)}<h1>${label}</h1><p>${desc}</p></div>${side}</div>`;
}
function markBtn(id) {
  const yes = marks.includes(id);
  return `<button class="icon mark ${yes ? "on" : ""}" data-mark="${id}" aria-pressed="${yes}" title="${yes ? "取消收藏" : "收藏"}" aria-label="${yes ? "取消收藏" : "收藏"}${byId[id].name}">${I("Bookmark")}</button>`;
}
const crumb = (...links) =>
  `<div class="crumb"><a href="#/paths">首页</a>${links.map(([url, name]) => I("ChevronRight", 15) + (url ? `<a href="#/${url}">${name}</a>` : `<span>${name}</span>`)).join("")}</div>`;
function items(ids, route = "") {
  return `<div class="itemlist">${ids
    .map((id, i) => {
      const t = byId[id];
      return `<div class="item"><a href="#/read/${id}${route}"><small>${done.includes(id) ? I("CircleCheck", 21) : num(i)}</small><div><h3>${t.name}</h3><p>${t.lead}</p></div><span>${t.en}</span></a>${markBtn(id)}<a href="#/read/${id}${route}" aria-label="打开${t.name}">${I("ArrowRight")}</a></div>`;
    })
    .join("")}</div>`;
}
function caseList() {
  const selected = slug !== "" && fields[+slug] ? +slug : -1;
  const pick = (name, k) =>
    `<a href="#/cases${k < 0 ? "" : "/" + k}" class="${selected === k ? "on" : ""}">${name}</a>`;
  return (
    title(
      "ENGINEERING CASES",
      "工程案例",
      "选择一个具体问题，直接进入工况、数据与求解过程。",
      `<a class="button light" href="#/labs">${I("FlaskConical", 16)} 动画实验</a>`,
    ) +
    `<div class="filters">${pick("全部", -1)}${fields.map(([name], i) => pick(name, i)).join("")}</div>
 <div class="caseDirectory">${fields
   .map(([name, , , ...ids], k) => {
     if (selected >= 0 && selected !== k) return "";
     return `<section><h2>${num(k)}　${name}</h2>${ids
       .map((id) => {
         const c = cases[id];
         return `<a href="#/read/${id}/case"><b>${c.title}</b><span>${byId[id].name}</span>${I("ArrowUpRight", 16)}</a>`;
       })
       .join("")}</section>`;
   })
   .join("")}</div>`
  );
}
function labList() {
  const group = slug !== "" && fields[+slug] ? +slug : -1;
  const filter = (label, index) =>
    `<a href="#/labs${index < 0 ? "" : "/" + index}" class="${group === index ? "on" : ""}">${label}</a>`;
  return (
    title(
      "PLAYGROUND",
      "互动实验室",
      "选择一个实验，拖动滑块、暂停动画或逐帧查看变化。",
      `<a class="button light" href="#/cases">${I("Terminal", 16)} 工程案例</a>`,
    ) +
    `<div class="filters">${filter("全部", -1)}${fields.map(([name], i) => filter(name, i)).join("")}</div><div class="labgrid">${topics
      .filter((t) => group < 0 || t.cat === group)
      .map(
        (t) =>
          `<a href="#/read/${t.id}" class="labitem"><canvas width="660" height="338" data-lab="${t.id}"></canvas><div><small>${fields[t.cat][0]}</small><h3>${t.name} ${I("ArrowUpRight")}</h3></div></a>`,
      )
      .join("")}</div>`
  );
}
function library(i) {
  const [name, en, desc, ...ids] = fields[i];
  return (
    crumb(["library", "知识库"], ["", name]) +
    title(en.toUpperCase(), name, desc, art(i)) +
    items(ids) +
    `<div class="filters bottom">${fields.map(([n], k) => `<a class="${k === i ? "on" : ""}" href="#/library/${k}">${n}</a>`).join("")}</div>`
  );
}
const allRoutes = [...routes, ...stages];
const esc = (s) =>
  s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
const countDone = (s) => s.ids.filter((id) => done.includes(id)).length;
const verified = (i) =>
  stages[i].check.filter((_, j) => checks.includes(i + "-" + j)).length;
function mission(index) {
  const active = +index,
    s = stages[active],
    n = countDone(s);
  const first = s.ids.find((id) => !done.includes(id)) || s.ids[0];
  return `<div class="wrap roadContent">
 <a class="allProjects" href="#/projects">← 全部项目</a><section id="stageDetail"><div class="stageTitle"><div>${over("STAGE " + num(active) + " / " + s.en.toUpperCase())}<h2>${s.name}</h2>
 <p>${s.goal}</p></div>
 <a class="button primary" href="#/read/${first}/${routes.length + active}">${n === s.ids.length ? "回顾本阶段" : n ? "继续学习" : "开始学习"} ${I("ArrowRight", 18)}</a></div>
 <div class="simpleStage"><div>
 <details class="fold"><summary>需要哪些基础？</summary><div class="prereq"><p>${s.prep}</p><div>${s.tools
   .split(" · ")
   .map((tool) => `<span>${tool}</span>`)
   .join("")}</div></div></details>
 <div class="sectionLine"><h3>学习顺序</h3><span>${n} / ${s.ids.length} 已学完</span></div>
 ${items(s.ids, "/" + (routes.length + active))}
 </div>
 <details class="fold projectFold"><summary>动手项目 · ${s.build}</summary><div class="project"><ol>${s.steps.map((text, k) => `<li><small>${num(k)}</small>${text}</li>`).join("")}</ol>
 <div class="sectionLine"><h4>验收清单</h4><span id="checks">${verified(active)} / 3</span></div>
 ${s.check.map((text, j) => `<label><input type="checkbox" data-check="${active}-${j}" ${checks.includes(active + "-" + j) ? "checked" : ""}><span>${text}</span></label>`).join("")}
 </div></details></div>
 <details class="fold codeFold"><summary>示例代码与下载</summary><div class="terminal"><div><span class="eyebrow">PYTHON　/　${num(active)}</span><h3>动手验证</h3><p>用 Python 3.8 或更高版本运行。先核对结果，再修改一组输入，解释输出发生了什么变化。</p>
 <div class="tools"><button data-code="${active}">${I("Copy", 16)} 复制代码</button><a download="rv-${num(active)}.py" href="data:text/plain;charset=utf-8,${encodeURIComponent(s.code + "\n")}">${I("Download", 16)} 下载 .py</a></div>
 </div><div><pre><code>${esc(s.code)}</code></pre><div class="stdout"><small>预期输出</small>${s.result}</div></div></div>
 ${active === 0 ? `<div class="kit"><div><h3>再进一步 · 用 C++ 和 Python 交叉验证</h3><p>下载 4 帧样例数据和两种实现。在终端构建项目，检查坐标误差、异常采样间隔和时间戳顺序。压缩包内有分步说明和排错练习。</p></div><a class="button light" href="./assets/rv-replay.zip" download="rv-replay.zip">${I("Download", 17)} 下载练习包</a></div>` : ""}
 </details><div class="stageNav">${active ? `<a href="#/paths/${active - 1}" data-stage="${active - 1}">${I("ArrowLeft", 16)} ${stages[active - 1].name}</a>` : "<span></span>"}
 ${active < 7 ? `<a href="#/paths/${active + 1}" data-stage="${active + 1}">下一阶段 · ${stages[active + 1].name} ${I("ArrowRight", 16)}</a>` : '<a href="#/projects">全部项目 →</a>'}</div></section>
</div>`;
}
document.addEventListener("change", (e) => {
  const key = e.target.dataset.check;
  if (!key) return;
  checks = checks.filter((k) => k !== key);
  if (e.target.checked) checks.push(key);
  write("checks", checks);
  const i = +key.split("-")[0];
  $("#checks").textContent = verified(i) + " / 3";
});

function roadmap(i) {
  const { name, desc, ids } = allRoutes[i];
  const project = projects[i];
  const n = ids.filter((id) => done.includes(id)).length,
    go = ids.find((id) => !done.includes(id));
  return (
    crumb(["paths", "学习路线"], ["", name]) +
    title(
      "LEARNING PATH / " + num(i),
      name,
      desc,
      `<a href="#/read/${go || ids[0]}/${i}" class="button primary">${go ? (n ? "继续学习" : "开始学习") : "回顾路线"} ${I("ArrowRight")}</a>`,
    ) +
    `<div class="row progress">已完成 ${n} / ${ids.length}<progress value="${n}" max="${ids.length}"></progress></div>` +
    `<div class="prereq projectGoal"><b>${I("Target", 19)} 项目 · ${project[0]}</b><p>${project[1]}</p><p><strong>验收标准　</strong>${project[2]}</p></div>` +
    items(ids, "/" + i)
  );
}
function mapView(i) {
  const angle = (n) => (n * Math.PI) / 4 - Math.PI / 2;
  const [name, en, desc, ...ids] = fields[i];
  const graph = fields
    .map(
      ([n], j) =>
        `<a class="hub ${i === j ? "on" : ""}" href="#/map/${j}" style="left:${50 + 36 * Math.cos(angle(j))}%;top:${50 + 37 * Math.sin(angle(j))}%">${n}</a>`,
    )
    .join("");
  return (
    title(
      "KNOWLEDGE GRAPH",
      "知识图谱",
      "点选技术领域，查看相关知识与跨领域的学习顺序。",
    ) +
    `<div class="map-layout">
 <div class="graph"><svg preserveAspectRatio="none" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="37" fill="none" stroke="#bdc7d4" stroke-width=".16" stroke-dasharray="1 1"/>${fields.map((_, j) => `<line x1="50" y1="50" x2="${50 + 36 * Math.cos(angle(j))}" y2="${50 + 37 * Math.sin(angle(j))}" stroke="${i === j ? "#ff5b13" : "#b9c4d0"}" stroke-width=".34"/>`).join("")}</svg>
 <div class="hubcenter">${art(i)}</div>${graph}</div>
 <div class="map-details"><small>${num(i)} / ${en}</small><h2>${name}</h2><p>${desc}</p>
 ${ids.map((id) => `<a href="#/read/${id}">${byId[id].name}${I("ArrowUpRight", 16)}</a>`).join("")}</div>
 </div><h2 class="space">跨领域路线</h2>${pathCards()}`
  );
}
function about() {
  return (
    title(
      "PROJECT NOTES",
      "关于 RoboVellum",
      "面向机器人工程师的中文百科，围绕一个个可以动手的工程问题展开。",
    ) +
    `<article class="paper"><h2>如何使用</h2><p>从技术栈选择方向，在机器人图鉴里搜索型号和调节整机姿势，或在「更多目录」里选择「项目实战」。上方模型标出应用位置，下方实验独立计算。每篇都有简化模型、参数扫描、算例和延伸阅读。收藏和学习进度只保存在本浏览器中，清除站点数据会重置记录。</p><h2>访问统计</h2><p>在线版使用 Umami 统计页面浏览、来源网站和 GitHub Star 按钮点击。侧栏的累计浏览量由 CounterAPI 单独计数，浏览器向它发送请求时不附带页面路径和来源。统计服务可见网络请求的 IP 地址。本站不上传搜索词、收藏或完成进度。浏览器启用「不跟踪」或全局隐私控制时不加载统计脚本。离线版不发送统计数据。在线图鉴从 GitHub 加载缩略图、机器人描述和外观网格，GitHub 可见相应资源请求和 IP 地址。</p><h2>适用范围</h2><p>图鉴根据上游模型文件展示运动学结构，模型与缩略图的权利归各自作者。平台实验使用简化教学模型。剖面独立展示各机构的典型构造，不对应特定厂商的装配图。齿形、尺寸与运行速度经过简化。动画采用演示时间，实验中的理想条件和数值不能替代实际测试、设备手册与安全验证。知识图谱展示领域归属，学习路线提供推荐顺序。</p><h2>参考与延伸</h2><p>以下是进一步学习的公开教材与文档。本站示例、图形和模拟由项目独立实现。</p>
 <a class="ref" href="https://mechanics.ju.se/MachineElements/planetary-gears.html" target="_blank" rel="noopener">Jönköping University · 行星齿轮传动 ${I("ArrowUpRight", 16)}</a>
 <a class="ref" href="https://www.mdpi.com/1996-1073/15/7/2396" target="_blank" rel="noopener">Energies · 滚动轴承保持架运动 ${I("ArrowUpRight", 16)}</a>
 ${Object.values(sources)
   .map(
     ([s, u]) =>
       `<a class="ref" href="${u}" target="_blank" rel="noopener">${s}${I("ArrowUpRight", 16)}</a>`,
   )
   .join("")}
 <h2>项目</h2><a class="ref" href="${gh}">Kane1440 / RoboVellum ${github}</a><a class="ref" download href="./assets/notices.txt">第三方许可</a><a class="ref" download href="./assets/Noto-OFL.txt">Noto Sans SC 字体许可</a></article>`
  );
}
function panel(t) {
  return `<section class="panel"><div class="panelHead row">${I("FlaskConical", 18)}${t.en}<div class="push"></div>${iconButton("lab-reset", "RotateCcw", "重置实验")}${iconButton("lab-full", "Maximize", "全屏实验")}</div>
 <div class="labarea"><div class="vis"><div class="labstage"><canvas width="1320" height="676" aria-label="${t.name}动画"></canvas></div>
 <div class="row timeline">${iconButton("lab-play", "Pause", "暂停动画")}<input type="range" min="0" max="1000" value="0" aria-label="实验时间轴"><button data-cmd="speed" title="播放速度">1×</button></div></div>
 <div class="tune"><div class="params">${t.params.map(({ label, min, max, val, step, unit }, i) => `<label><b>${label}</b><output>${val} ${unit}</output><input type="range" aria-label="${label}" min="${min}" max="${max}" value="${val}" step="${step}" data-param="${i}"></label>`).join("")}</div><div class="metrics"></div></div></div>
 <details class="compareTools"><summary>比较两组参数</summary><div class="compareTray">
 <button data-cmd="preset">${I("FlaskConical", 16)} 对照实验 · ${guides[t.id].title}</button>
 <button data-cmd="capture">${I("Bookmark", 15)} 留作基准</button>
 <button data-cmd="clear" hidden>结束对比</button>
 </div>
 <div class="comparison" hidden><canvas width="660" height="338" aria-label="基准实验动画"></canvas><div><b>同一时刻的基准组</b><p></p><div class="values"></div><button data-cmd="swap">交换两组参数 ${I("RefreshCw", 14)}</button></div></div>
 </details><div class="try">${I("Lightbulb", 20)}<div>${t.tryit}</div></div></section>`;
}
function reader(t, r) {
  const route = allRoutes[r]?.ids?.includes(t.id) ? allRoutes[r] : null,
    cat = fields[t.cat];
  const ids = route ? route.ids : cat.slice(3),
    j = ids.indexOf(t.id);
  const link = (k) => "#/read/" + ids[k] + (route ? "/" + r : "");
  const back = route
      ? +r >= routes.length
        ? "paths/" + (+r - routes.length)
        : "path/" + r
      : "library/" + t.cat,
    name = route?.name || cat[0];
  const next = ids[j + 1],
    g = guides[t.id];
  return `<div class="reader">
 <div class="lessonHead"><a href="#/paths">技术栈</a>${I("ChevronRight", 14)}<a class="parentLink" href="#/${back}">${name}</a>${I("ChevronRight", 14)}<strong>${t.name}</strong><div>${j ? `<a href="${link(j - 1)}" aria-label="上一节">${I("ChevronLeft", 18)}</a>` : ""} ${num(j)} / ${String(ids.length).padStart(2, "0")} ${next ? `<a href="${link(j + 1)}" aria-label="下一节">${I("ChevronRight", 18)}</a>` : ""}</div></div>
 ${previewHTML(t, I)}
 <article><div class="articlehead row"><h1>${t.name}</h1><label class="jumpLabel">本节目录 ${I("ChevronDown", 13)}<select class="sectionJump" aria-label="本节目录"><option disabled selected>跳至章节</option></select></label>${markBtn(t.id)}${iconButton("share", "Link", "复制知识点链接")}</div>
 ${chapter(t, I, panel(t))}
 ${relatedRobot(t, I)}
 <div class="related"><b>关联知识</b>${g.links.map((id) => `<a href="#/read/${id}">${byId[id].name} ${I("ArrowUpRight", 14)}</a>`).join("")}</div>
 <div class="row next">${j ? `<a href="${link(j - 1)}">${I("ArrowLeft", 16)} 上一节</a>` : ""}<button data-cmd="complete" class="button light">${done.includes(t.id) ? "已学完 · 撤销" : "标为学完"} ${I("Check", 17)}</button><a class="button primary" href="${next ? link(j + 1) : "#/" + back}">${next ? "下一节" : "返回目录"} ${I("ArrowRight", 16)}</a></div>
 </article></div>`;
}
const low = matchMedia("(prefers-reduced-motion: reduce)").matches;
function widget(t) {
  const panel = $(".panel"),
    canvas = $("canvas", panel),
    ctx = canvas.getContext("2d");
  ctx.scale(2, 2);
  const params = $$("[data-param]"),
    timeline = $(".timeline input");
  let values = params.map((k) => +k.value),
    lastTime = 0,
    phase = 0.18,
    playing = !low,
    raf = 0,
    speed = 1,
    visible = true;
  const duration =
    {
      arm: 5,
      power: 9,
      topic: 6,
      qos: 6,
      pick: 6,
      gear: 4,
      rrt: 4,
      gradient: 6,
      drive: 4,
    }[t.id] || 7;
  const cmp = $(".comparison"),
    ctxA = $("canvas", cmp).getContext("2d");
  let saved = null;
  function capture(v) {
    saved = v?.slice() || null;
    cmp.hidden = !saved;
    $("[data-cmd=clear]").hidden = !saved;
    $("[data-cmd=capture]").lastChild.textContent = saved
      ? " 更新基准"
      : " 留作基准";
    if (saved)
      $("p", cmp).textContent = t.params
        .map((o, i) => o.label + " " + saved[i] + " " + o.unit)
        .join(" · ");
  }
  function loadValues(v) {
    params.forEach((s, i) => {
      s.value = v[i];
      s.previousElementSibling.textContent = s.value + " " + t.params[i].unit;
    });
    values = params.map((s) => +s.value);
  }
  function draw() {
    if (saved) {
      const base = paint(ctxA, t.id, saved, phase);
      $(".values", cmp).textContent =
        base[0] + " " + base[1] + "　" + base[2] + " " + base[3];
    }
    const result = paint(ctx, t.id, values, phase);
    timeline.value = phase * 1000;
    const html = [0, 2]
      .map((k) => `<div>${result[k]}<strong>${result[k + 1]}</strong></div>`)
      .join("");
    if ($(".metrics").innerHTML !== html) $(".metrics").innerHTML = html;
  }
  function tick(now) {
    if (!visible || !playing) return;
    if (now - lastTime >= 1000 / 34) {
      phase =
        (phase + (Math.min(0.07, (now - lastTime) / 1000) * speed) / duration) %
        1;
      lastTime = now;
      draw();
    }
    raf = requestAnimationFrame(tick);
  }
  const play = $('[data-cmd="lab-play"]');
  function refresh() {
    cancelAnimationFrame(raf);
    play.innerHTML = I(playing ? "Pause" : "Play");
    play.title = playing ? "暂停动画" : "播放动画";
    play.setAttribute("aria-label", play.title);
    $('[data-cmd="speed"]').textContent = speed + "×";
    draw();
    if (visible && playing) raf = requestAnimationFrame(tick);
  }
  const io = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    refresh();
  });
  io.observe(panel);
  params.forEach(
    (k, i) =>
      (k.oninput = () => {
        values[i] = +k.value;
        k.previousElementSibling.textContent = k.value + " " + t.params[i].unit;
        draw();
      }),
  );
  timeline.oninput = () => {
    playing = false;
    phase = +timeline.value / 1000;
    refresh();
  };
  panel.onclick = (e) => {
    const cmd = e.target.closest("[data-cmd]")?.dataset.cmd;
    if (cmd === "capture") capture(values);
    if (cmd === "preset") {
      if (!saved) capture(values);
      loadValues(guides[t.id].values);
    }
    if (cmd === "swap" && saved) {
      const temp = saved;
      capture(values);
      loadValues(temp);
    }
    if (cmd === "clear") capture(null);
    if (cmd === "lab-play") playing = !playing;
    if (cmd === "speed") speed = speed === 2 ? 0.5 : speed * 2;
    if (cmd === "lab-reset") {
      capture(null);
      loadValues(t.params.map((o) => o.val));
      speed = 1;
      phase = 0.18;
      playing = !low;
    }
    if (cmd === "lab-full") enlarge(panel, e.target.closest("button"));
    refresh();
  };
  bindCase(t, (v) => {
    loadValues(v);
    phase = 0;
    playing = !low;
    refresh();
    panel.scrollIntoView({ block: "start" });
  });
  bindStudy(
    t,
    () => {
      playing = false;
      refresh();
      return { values: values.slice(), phase };
    },
    (v, time) => {
      playing = false;
      phase = time;
      loadValues(v);
      refresh();
    },
  );
  refresh();
  return () => {
    playing = false;
    cancelAnimationFrame(raf);
    io.disconnect();
  };
}
function enlarge(el, btn) {
  const on = el.classList.toggle("full");
  document.body.classList.toggle("locked", on);
  btn.innerHTML = I(on ? "Minimize" : "Maximize");
  btn.title = on ? "退出放大" : "放大查看";
  btn.setAttribute("aria-label", btn.title);
}
function resetSwitch() {
  $$(".switch button").forEach((b) =>
    b.setAttribute(
      "aria-pressed",
      String(b.dataset.cmd === (list ? "list" : "grid")),
    ),
  );
}
function mountCatalog(id) {
  let active = true, cleanup;
  import("./catalog/gallery.js").then(({ mount }) => {
    if (active) cleanup = mount(root, id, I, brand, repoLink);
  }).catch((err) => {
    console.warn(err);
    if (active) root.textContent = "图鉴加载失败，请刷新重试。";
  });
  return () => { active = false; cleanup?.(); };
}

function mountArm() {
  let active = true, cleanup;
  import("./arm/workspace.js").then(({ layout, mount }) => {
    if (!active) return;
    root.innerHTML = layout(I, brand, repoLink);
    cleanup = mount(root, I);
  }).catch((err) => {
    console.warn(err);
    if (active) root.innerHTML = '<div class="armHead"><a href="#/paths">返回技术栈总览</a>工作台加载失败，请刷新重试。</div>';
  });
  return () => {
    active = false;
    cleanup?.();
  };
}

function route() {
  // Keep shared links working after retiring the introductory track.
  if (!location.hash || /^#\/(?:path\/start\/?)?$/.test(location.hash)) {
    history.replaceState(null, "", "#/paths");
  } else if (/^#\/read\/[a-z0-9]+\/start$/.test(location.hash)) {
    history.replaceState(null, "", location.hash.slice(0, -6));
  }
  const [key = "", id = "", r] = location.hash.slice(2).split("/");
  if (
    !/^[a-z0-9]*$/.test(id) ||
    (!(key === "read" && r === "case") && !/^\d*$/.test(r ?? ""))
  ) {
    location.replace("#/paths");
    return;
  }

  endPage();
  endPage = () => {};
  document.body.classList.remove("locked");
  tab = key;
  slug = id;
  header(r);
  if (modal.open) modal.close();
  let html = "",
    page = nav.find((n) => n[0] === key)?.[1] || "",
    type = "wrap page";
  if (!key || (key === "paths" && !id)) {
    type = "stack";
    page = "技术栈总览";
    html = stackHome(I, done, last);
  } else if (key === "bench") {
    type = id ? "bench" : "armLab";
    html = id ? workbench(I, brand, repoLink) : '<div class="armHead" role="status">正在加载三维工作台…</div>';
    page = id ? "机械臂部件剖面" : "三维工作台";
  } else if (key === "robots") {
    if (Object.hasOwn(robots, id)) {
      page = robots[id].name;
      type = "course platform";
      html = platformPage(id, I);
    } else if (id === "lab" || /^\d+$/.test(id)) {
      type = "wrap page fleet";
      html = gallery(I, id === "lab" ? r : id);
      page = "平台实验";
    } else {
      type = "wrap page catalog";
      html = '<p role="status">正在加载机器人图鉴…</p>';
      page = "机器人图鉴";
    }
  } else if (key === "library" && id !== "" && Array.isArray(fields[id])) {
    html = library(+id);
    page = fields[id][0];
  } else if (key === "library") {
    html =
      `<div class="wrap">${title("KNOWLEDGE BASE", "知识库", "浏览全部技术方向，或按名称和关键词搜索。", '<button class="button light" data-cmd="search">' + I("Search") + " 搜索知识点</button>")}</div>` +
      `<div class="wrap"><a href="#/robots" class="fleetJump">${I("Boxes", 18)}机器人图鉴 · ${MODEL_COUNT} 个模型条目 ${I("ArrowRight", 16)}</a></div>` +
      catalog();
    type = "library";
  } else if (key === "cases") {
    html = caseList();
    page = "工程案例";
  } else if (key === "labs") html = labList();
  else if (key === "map") html = mapView(Array.isArray(fields[id]) ? +id : 0);
  else if (key === "projects") {
    html = projectsIndex();
    type = "road";
    page = "项目实战";
  } else if (key === "paths" && stages[id]?.ids) {
    html = mission(id);
    type = "road";
    page = stages[id].name;
  } else if (key === "path" && routes[id]?.ids) {
    html = roadmap(+id);
    page = allRoutes[id].name;
  } else if (key === "saved") {
    page = "我的收藏";
    html =
      title("BOOKMARKS", page, "所有收藏均保存在当前浏览器。") +
      (marks.length
        ? items(marks)
        : `<div class="empty">${I("Bookmark", 32)}<h3>还没有收藏</h3><p>点按知识点旁的书签，在这里快速找回。</p><a class="button primary" href="#/library">浏览知识库</a></div>`);
  } else if (key === "read" && Object.hasOwn(byId, id)) {
    page = byId[id].name;
    type = "course";
    html = reader(byId[id], r);
    last = id;
    write("last", last);
  } else if (key === "about") {
    html = about();
    page = "关于";
  } else {
    location.replace("#/paths");
    return;
  }
  root.className = type;
  root.innerHTML = html;
  document.title =
    (page && key ? page + " · " : "") +
    "RoboVellum";
  window.scrollTo(0, 0);
  if (type === "wrap page catalog") endPage = mountCatalog(id);
  if (type === "wrap page fleet") bindGallery(root);
  if (key === "robots") {
    const active = document.querySelector(".robotMenu [aria-current]");
    if (active)
      active.parentElement.scrollTop =
        active.offsetTop - active.parentElement.clientHeight / 2;
  }
  if (type === "course platform") endPage = runPlatform(root, id, I);
  if (type === "armLab") endPage = mountArm();
  if (type === "bench") endPage = instrument(root, I);
  if (key === "read") {
    const stop = widget(byId[id]),
      disconnect = attachPreview($(".preview"), byId[id], I);
    if (r === "case") {
      const jump = () => {
        if (location.hash === "#/read/" + id + "/case")
          $(".design").scrollIntoView({ block: "start" });
      };
      jump();
      document.fonts.ready.then(jump);
    }
    endPage = () => {
      stop();
      disconnect();
    };
  }
  if (key === "labs") {
    const io = new IntersectionObserver((es) =>
      es.forEach((e) => {
        if (!e.isIntersecting) return;
        const k = e.target,
          t = byId[k.dataset.lab];
        paint(
          k.getContext("2d"),
          t.id,
          t.params.map((p) => p.val),
          0.81,
        );
        io.unobserve(k);
      }),
    );
    $$("[data-lab]").forEach((el) => io.observe(el));
    endPage = () => io.disconnect();
  }
  resetSwitch();
  // Group the same lesson across learning paths. Keep case studies distinct.
  let path = key;
  if (key === "bench" && id) path = "bench/inspect";
  else if (key === "read") path = "read/" + id + (r === "case" ? "/case" : "");
  else if (key === "robots" && type === "course platform") path = "robots/" + id;
  else if (["path", "paths", "library", "map"].includes(key) && /^\d+$/.test(id))
    path = key + "/" + id;
  pageView(path);
}
function saveDone(on) {
  done = done.filter((k) => k !== slug);
  if (on) done.push(slug);
  write("done", done);
  $('[data-cmd="complete"]').innerHTML =
    (on ? "已学完 · 撤销" : "标为学完") + " " + I("Check", 17);
  const nodes = $$("[data-progress]"),
    node = nodes.find((x) => x.dataset.progress === slug);
  if (node) node.textContent = on ? "✓" : num(nodes.indexOf(node));
}
const keywords = {
  camera: "机器视觉 计算机视觉 内参 焦距 成像 camera vision",
  stereo: "机器视觉 计算机视觉 深度 视差 三角测量 vision",
  arm: "机械臂 正解 正运动学 FK",
  ik: "机械臂 逆解 逆运动学 IK",
  clone: "具身智能 模仿学习 行为克隆",
  rl: "具身智能 强化学习",
  neuron: "神经网络 深度学习",
  astar: "A星 A 星 astar 寻路",
  dijkstra: "最短路径 寻路",
  motor: "执行器 伺服电机",
  serial: "UART 串口",
  lidar: "激光 雷达 扫描",
};
function search() {
  modal.classList.remove("directory");
  modal.innerHTML = `<div class="query">${I("Search", 23)}<input type="search" aria-label="搜索知识点" placeholder="搜索名称、英文缩写或原理…" autocomplete="off">${iconButton("close", "X", "关闭搜索")}</div><div id="matches"></div>`;
  const input = $("input", modal);
  let catalog;
  import("./catalog/index.js").then((module) => {
    catalog = module;
    if (input.isConnected && input.value) match();
  }).catch(() => {});
  function match() {
    let q = input.value.trim().toLowerCase(),
      result = q
        ? topics.filter((t) =>
            q
              .split(/\s+/)
              .every((s) =>
                [
                  t.name,
                  t.en,
                  t.lead,
                  t.body,
                  t.formula,
                  t.tryit,
                  keywords[t.id],
                  t.note,
                  cases[t.id]?.title,
                  cases[t.id]?.context,
                  cases[t.id]?.analysis,
                  studiesById[t.id].title,
                  studiesById[t.id].note,
                  guides[t.id].fault,
                  guides[t.id].diagnosis,
                  ...fields[t.cat].slice(0, 2),
                ]
                  .join(" ")
                  .toLowerCase()
                  .includes(s),
              ),
          )
        : ["pid", "arm", "lidar", "astar", "topic", "clone"].map(
            (id) => byId[id],
          );
    if (q)
      result.sort((a, b) => {
        const rank = (t) =>
          [t.id, t.name, t.en, keywords[t.id]].findIndex((x) =>
            x?.toLowerCase().includes(q),
          );
        return (rank(a) < 0 ? 5 : rank(a)) - (rank(b) < 0 ? 5 : rank(b));
      });
    const found = q
      ? Object.entries(robots).filter(([key]) => matchesRobot(key, q))
      : [];
    const models = q && catalog ? catalog.search(q).slice(0, 12) : [];
    $("#matches").innerHTML =
      `<small>${q ? "显示 " + (result.length + found.length + models.length) + " 个结果" : "热门知识点"}</small>` +
      models.map(m => `<a href="#/robots/${m.id}">${I("Boxes",17)}<b>${catalog.esc(m.maker+" "+m.name)}</b><span>机器人图鉴</span>${I("ArrowUpRight",16)}</a>`).join("") +
      found
        .map(
          ([key, r]) =>
            `<a href="#/robots/${key}">${I("Boxes", 17)}<b>${r.name}</b><span>平台实验</span>${I("ArrowUpRight", 16)}</a>`,
        )
        .join("") +
      result
        .map(
          (t) =>
            `<a href="#/read/${t.id}">${I("BookOpen", 17)}<b>${t.name}</b><span>${fields[t.cat][0]}</span>${I("ArrowUpRight", 16)}</a>`,
        )
        .join("") +
      (!result.length && !found.length && !models.length
        ? "<p>试试「电机」「PID」或「导航」</p>"
        : "");
  }
  input.oninput = match;
  match();
  modal.showModal();
  input.focus();
  modal.onkeydown = (e) => {
    if (e.isComposing) return;
    let links = $$("#matches a"),
      idx = links.indexOf(document.activeElement);
    if (e.key === "Enter" && idx === -1) {
      e.preventDefault();
      links[0]?.click();
    }
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      (links[idx + (e.key === "ArrowDown" ? 1 : -1)] || input).focus();
    }
  };
}
function toggleDrawer(open) {
  document.body.classList.toggle("drawer", open);
  $(".rail")?.toggleAttribute(
    "inert",
    !open && matchMedia("(max-width: 900px)").matches,
  );
  $("#main").inert = open;
  if (open) $(".rail .searchBtn")?.focus();
}
const compact = matchMedia("(max-width: 900px)");
compact.onchange = () => toggleDrawer(false);
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && document.body.classList.contains("drawer")) {
    toggleDrawer(false);
    return;
  }
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
    e.preventDefault();
    if (modal.open) modal.close();
    else search();
  }
  if (e.key === "Escape" && !modal.open) {
    $(
      '.preview.full [data-view="expand"],.full [data-cmd="expand"],.full [data-cmd="lab-full"]',
    )?.click();
  }
});
document.addEventListener("click", async (e) => {
  if (e.target.closest("a.repoLink")) starClick();
  const btn = e.target.closest("button"),
    cmd = btn?.dataset.cmd;
  if (cmd === "rail" || e.target.matches(".shade")) {
    toggleDrawer(!document.body.classList.contains("drawer"));
    return;
  }
  if (
    e.target.closest("a,button") &&
    document.body.classList.contains("drawer")
  )
    toggleDrawer(false);
  if (cmd === "contents") {
    contents();
    return;
  }
  if (cmd === "search" && modal.open) modal.close();
  if (btn?.dataset.code) {
    const code = stages[+btn.dataset.code].code;
    try {
      await navigator.clipboard.writeText(code);
      toast("已复制示例代码");
    } catch {
      prompt("复制示例代码", code);
    }
  }
  if (e.target.closest("a") && modal.open) modal.close();
  if (e.target === modal || cmd === "close") modal.close();
  if (e.target.closest("a")?.getAttribute("href") === location.hash)
    window.scrollTo(0, 0);
  if (cmd === "reproduce") {
    $(".compareTools").open = true;
    $("[data-cmd=preset]").click();
    $(".panel").scrollIntoView({ behavior: low ? "instant" : "smooth" });
  }
  if (cmd === "search") search();

  if (cmd === "grid" || cmd === "list") {
    list = cmd === "list";
    write("list", list);
    $(".cards").classList.toggle("listed", list);
    resetSwitch();
  }
  if (cmd === "share") {
    try {
      await navigator.clipboard.writeText(location.href);
      toast("知识点链接已复制");
    } catch {
      prompt("复制知识点链接", location.href);
    }
  }
  if (btn?.dataset.mark) {
    const k = btn.dataset.mark;
    const flag = !marks.includes(k);
    marks = flag ? [k, ...marks] : marks.filter((id) => id !== k);
    write("marks", marks);
    btn.outerHTML = markBtn(k);
    if (tab === "saved") route();
    toast(flag ? "已加入我的收藏" : "已取消收藏");
  }
  if (cmd === "complete") saveDone(!done.includes(slug));
});
window.addEventListener("hashchange", route);
history.scrollRestoration = "manual";
route();
