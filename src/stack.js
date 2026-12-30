import { robots } from "./platforms.js";
import { fields, byId, routes } from "./library.js";
export const layers = [
  ["机械结构", "传动机构 · 正逆运动学 · 雅可比", "Cog", "#ff9055"],
  ["驱动与硬件", "电机 · 编码器 · FOC · CAN 总线", "Cpu", "#f8b478"],
  ["传感与感知", "激光雷达 · 视觉标定 · 卡尔曼滤波", "ScanLine", "#83d6cc"],
  ["运动控制", "PID · 前馈 · 轨迹生成 · LQR", "Activity", "#71d4e6"],
  ["系统软件", "ROS 2 · 坐标变换 · 实时调度", "Terminal", "#73bafb"],
  ["规划与导航", "路径搜索 · SLAM · 轨迹跟踪", "Route", "#89aaff"],
  ["人工智能", "神经网络 · 强化学习 · 具身智能", "BrainCircuit", "#b2a7ff"],
  ["具身智能", "VLA · WAM · 大模型 · Agent · RUA", "Network", "#70e3d0"],
];
const order = [7, 6, 5, 4, 3, 2, 1, 0];
const num = (i) => String(i + 1).padStart(2, "0");
const start = (i) => "#/read/" + fields[i][3];
const rep = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");
// A common isometric projection keeps the circuit traces aligned with the board edges.
function plate(i, I) {
  const id = "layer" + i;
  return `<span class="slice" aria-hidden="true"><svg viewBox="0 0 400 160" class="plate">
 <defs>
 <linearGradient id="${id}face" x1="0" y1="1" x2=".73" y2="0"><stop stop-color="currentColor" stop-opacity=".34"/><stop offset=".46" stop-color="currentColor" stop-opacity=".12"/><stop offset="1" stop-color="currentColor" stop-opacity=".32"/></linearGradient>
 <linearGradient id="${id}rim"><stop stop-color="currentColor" stop-opacity=".55"/><stop offset=".04" stop-color="currentColor" stop-opacity=".12"/><stop offset=".46" stop-color="currentColor" stop-opacity=".38"/><stop offset=".5" stop-color="currentColor" stop-opacity=".76"/><stop offset=".51" stop-color="currentColor" stop-opacity=".16"/><stop offset=".95" stop-color="currentColor" stop-opacity=".26"/><stop offset="1" stop-color="currentColor" stop-opacity=".68"/></linearGradient>
 <path id="${id}shape" d="M 13 68 L 187 9 Q200 5 213 9 L387 68 Q399 72 387 76 L213 136 Q200 140 187 136 L13 76 Q1 72 13 68Z"/>
 </defs>
 <g fill="none" stroke="currentColor" stroke-width="1">
 <path d="M8 72V85Q8 88 14 90L187 150Q200 154 213 150L386 90Q392 88 392 85V72Z" fill="#0b131f" stroke-opacity=".65"/>
 <path d="M8 72V85Q8 88 14 90L187 150Q200 154 213 150L386 90Q392 88 392 85V72Z" fill="url(#${id}rim)" stroke-opacity=".5"/>
 <use href="#${id}shape" fill="#101b29" stroke="none"/>
 <use href="#${id}shape" fill="url(#${id}face)" stroke-width="1.35"/>
 <g transform="matrix(.93 .319 -.93 .319 200 72)">
 <rect x="-94" y="-94" width="188" height="188" rx="6" stroke-opacity=".64"/>
 ${rep(
   4,
   (k) => `<g transform="rotate(${90 * k})">
 <circle cx="81" cy="81" r="4" fill="#0b141f" stroke-width="2"/>
 <path d="M-57 89h114M-57 84h114" stroke-dasharray="2 3" stroke-opacity=".48"/>
 ${rep(5, (j) => `<path d="M${j * 10 - 22} 35v${7 + j * 4} l${j * 4 + 11} ${j * 4 + 11} v${23 - j * 8}" stroke-opacity=".65" stroke-width="1.3"/><circle cx="${j * 14 - 11}" cy="76" r="2.3" fill="currentColor"/>`)}
 <path d="M38 34l25 25v13M48 34l24 24v10M51 27h13l18 18" stroke-opacity=".62"/>
 <path d="M-32 31h64" stroke-width="6" stroke-dasharray="2 4" opacity=".84"/>
 </g>`,
 )}
 <rect x="-30" y="-30" width="60" height="60" fill="#101c2d" stroke-width="2.3" rx="5"/>
 <g transform="translate(-20,-20)" stroke-width="2">${I(layers[i][2], 40)}</g>
 </g>
 <path d="M16 86L190 146Q200 149 210 146L384 86" stroke-opacity=".65"/>
 <path d="M28 85l34 12M336 98l40 -14" stroke-width="3"/>
 ${rep(12, (k) => `<path d="M${242 + k * 6} ${131 - 2.07 * k}v5" stroke-width="2"/>`)}
 <path d="M74 102l14 5M94 109l14 5M114 116l14 5" stroke-width="3.5" stroke-opacity=".9"/>
 </g></svg></span>`;
}
export function stackHome(I, done, last) {
  return `<div class="atlas">
 <div class="atlasHead"><div><div class="eyeline">ROBOTICS &nbsp; / &nbsp; FULL STACK</div>
 <h1>机器人工程技术栈</h1></div>
 <div class="atlasMeta">${byId[last] ? `<a href="#/read/${last}">${I("Play", 14)} 继续学习 · ${byId[last].name}</a>` : ""}<span>8 个方向　/　<a href="#/cases">${Object.keys(byId).length} 个工程案例 ↗</a>　/　<a href="#/robots">${MODEL_COUNT} 个机器人模型 ↗</a></span></div></div>
 <div class="strata">${order
   .map((i) => {
     const [name, desc, icon, color] = layers[i],
       n = fields[i].slice(3).filter((id) => done.includes(id)).length;
     return `<a class="band" href="${start(i)}" style="--tint:${color};--level:${i + 1}" data-layer="${i}">
 ${plate(i, I)}<span class="leader"></span><span class="layerInfo">
 <small>${num(i)}</small><span class="layerText"><b>${name}</b><span>${desc}</span></span>${n ? `<span class="count">${n} / ${fields[i].length - 3}</span>` : ""}${I("ArrowUpRight", 18)}</span></a>`;
   })
   .join("")}</div></div>`;
}
export function rail({ I, brand, repoLink, tab, slug, course, done }) {
  const link = (url, label, icon, current = false) =>
    `<a href="#/${url}" ${current ? 'aria-current="page"' : ""}>${I(icon, 18)}<span>${label}</span></a>`;
  const home = !tab || (tab === "paths" && !slug);
  const t = tab === "read" ? byId[slug] : null;
  const cat = t?.cat;
  const group =
    course || (t && { name: fields[cat][0], ids: fields[cat].slice(3) });
  const lab = tab === "robots" && (slug === "lab" || Object.hasOwn(robots, slug) || /^\d+$/.test(slug));
  const body =
    lab
      ? `<div class="railList robotMenu">${Object.entries(robots)
          .map(
            ([id, r], i, all) =>
              `${all[i - 1]?.[1].group === r.group ? "" : `<div class="railLabel">${r.group}</div>`}<a href="#/robots/${id}" ${slug === id ? 'aria-current="page"' : ""}><small>${num(i)}</small><span>${r.name}</span></a>`,
          )
          .join("")}</div>`
      : t
        ? `<div class="railList"><div class="chapterSwitch"><b>${group.name}</b>${I("ChevronDown", 15)}
 <select aria-label="切换技术方向" data-choose><option value="" disabled selected>选择技术方向</option>${order.map((i) => `<option value="${start(i)}">${layers[i][0]}</option>`).join("")}</select></div>
 ${group.ids.map((id, i) => `<a href="#/read/${id}${course ? "/" + course.index : ""}" ${id === slug ? 'aria-current="page"' : ""}><small data-progress="${id}">${done.includes(id) ? "✓" : num(i)}</small><span>${byId[id].name}</span></a>`).join("")}</div>`
        : `<div class="railList"><div class="railLabel">专项路线</div>
 ${routes.map((r, i) => link("path/" + i, r.name, ["Cog", "Compass", "BrainCircuit", "Activity", "Scan", "Cpu"][i], tab === "path" && slug === String(i))).join("")}</div>`;
  return `<div class="railTop">${brand}${repoLink}</div>
 <div class="railInner"><button class="searchBtn" data-cmd="search">${I("Search", 16)} 搜索知识点 <kbd>⌘ K</kbd></button>
 <nav class="railLinks" aria-label="主导航">
 ${link("paths", "技术栈总览", "Layers", home)}
 ${link("robots", "机器人图鉴", "Boxes", tab === "robots" && !lab)}
 ${t || lab ? "" : link("bench", "三维工作台", "Box") + link("labs", "交互实验室", "FlaskConical", tab === "labs" || tab === "cases")}
 ${tab === "robots" ? link("robots/lab", "平台实验", "FlaskConical", lab) : ""}
 </nav>${body}
 <div class="railFoot">${t ? link("bench", "三维工作台", "Box") : ""}${link("saved", "我的收藏", "Bookmark", tab === "saved")}<button data-cmd="contents">${I("Menu", 18)}更多目录</button>
 <div class="sitePV" data-pv hidden title="CounterAPI 累计浏览量，更新有延迟">${I("Eye", 16)}累计浏览 <b></b> PV</div></div></div>`;
}
