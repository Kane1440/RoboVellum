import projections from "./projections.json";
import { placeTags } from "./anchors.js";
import { byId } from "./library.js";
export const parts = [
  {
    name: "回转基座",
    title: "光电编码器",
    en: "OPTICAL ENCODER",
    tags: ["读数头", "光栅码盘", "回转轴"],
    info: "基座绕竖直轴旋转。码盘随轴转动，固定读数头把经过的刻线转换成脉冲，控制器据此估算转角。",
    equation: "Δθ = 360° / N",
    param: "每转计数",
    min: 32,
    max: 256,
    step: 32,
    value: 96,
    unit: "",
    metric: (n) => "角度分辨率　" + +(360 / n).toFixed(3) + "°",
    lessons: ["encoder", "sample", "tf"],
  },
  {
    name: "肩部伺服",
    title: "永磁同步电机",
    en: "SERVO MOTOR",
    tags: ["定子绕组", "永磁转子", "输出轴"],
    info: "定子绕组建立旋转磁场，带动转子驱动大臂。对表贴式永磁电机，忽略磁阻转矩后，力矩近似正比于 q 轴电流。",
    equation: "τ ≈ Kₜ i_q",
    param: "q 轴电流",
    min: 0,
    max: 10,
    step: 0.5,
    value: 4,
    unit: " A",
    metric: (n) => "轴端力矩　" + (n * 0.08).toFixed(2) + " N·m",
    note: "示例力矩常数 0.08 N·m/A。滑块改变电流，动画仅展示旋转方向。",
    lessons: ["foc", "motor", "payload"],
  },
  {
    name: "肘部减速器",
    title: "行星齿轮传动",
    en: "PLANETARY GEARSET",
    tags: ["内齿圈", "行星轮", "太阳轮"],
    info: "内齿圈固定，中心太阳轮驱动三只行星轮。行星轮一边自转，一边带动行星架公转，实现同向减速。",
    equation: "i = 1 + Zᵣ / Zₛ = 4",
    param: "输入转速",
    min: 0,
    max: 120,
    step: 4,
    value: 32,
    unit: " rpm",
    metric: (n) => "行星架转速　" + n / 4 + " rpm",
    note: "太阳轮 18 齿，内齿圈 54 齿。前侧支架局部移除，便于观察啮合。",
    lessons: ["gear", "backlash", "jacobian"],
  },
  {
    name: "腕部轴承",
    title: "滚动支承",
    en: "BALL BEARING",
    tags: ["轴承外圈", "滚珠", "内圈"],
    info: "外圈固定，内圈跟随腕轴转动。滚珠在两条滚道之间滚动，保持架让相邻滚珠保持间距，减少相互摩擦。",
    equation: "n_c = n_i (1 − d / D) / 2",
    param: "内圈转速",
    min: 0,
    max: 120,
    step: 5,
    value: 40,
    unit: " rpm",
    metric: (n) => "保持架转速　" + +(n * 0.4).toFixed(1) + " rpm",
    note: "零接触角、纯滚动近似。滚珠直径与节圆直径之比取 0.2。",
    lessons: ["spring", "error", "profile"],
  },
  {
    name: "平行夹爪",
    title: "双齿条同步机构",
    en: "PARALLEL GRIPPER",
    tags: ["上齿条", "同步齿轮", "夹指"],
    info: "一个齿轮同时啮合两条齿条。它们速度相等、方向相反，使两根夹指保持对中。齿轮转过的弧长决定单侧位移。",
    equation: "Δw = 2rθ",
    param: "张开角增量",
    min: 0,
    max: 80,
    step: 1,
    value: 48,
    unit: "°",
    metric: (n) => "开口增量　" + ((24 * n * Math.PI) / 180).toFixed(1) + " mm",
    note: "示例节圆半径 12 mm，公式中的 θ 用弧度表示。",
    lessons: ["grip", "force", "pick"],
  },
];
export function workbench(I, brand, repoLink) {
  const tool = (cmd, icon, label) =>
    `<button data-op="${cmd}" title="${label}" aria-label="${label}">${I(icon, 19)}<span>${label}</span></button>`;
  return `<div class="benchTop">${brand}${repoLink}<div class="modelID">RV-06 <i></i> 六轴机械臂</div>
 <div class="benchMenu"><a href="#/robots/six">六轴调试</a>
 <button data-cmd="search" class="searchBtn" title="搜索知识点" aria-label="搜索知识点">${I("Search", 19)}</button>
 <button data-cmd="contents" title="知识目录" aria-label="知识目录">${I("Menu", 20)}</button></div></div>
 <div class="scene"><div class="deskBg"></div><canvas class="viewport" tabindex="0" aria-label="机械臂三维视图，可拖动旋转、滚轮缩放，点选部件查看剖面"></canvas>
 <svg class="leaders" aria-hidden="true">${parts.map(() => "<path/>").join("")}</svg>
 <div class="tags">${parts.map((v, i) => `<button data-part="${i}" class="callout"><small>0${i + 1}</small>${v.name}</button>`).join("")}</div>
 ${parts.map((v, i) => `<button class="anchor" data-part="${i}" tabindex="-1" aria-label="查看${v.name}"></button>`).join("")}
 <div class="fallbackMsg">静态预览 · 交互模型需要 WebGL 2</div>
 <div class="benchHint">${I("Mouse", 15)} 拖动旋转　·　点选部件查看剖面</div>
 <canvas width="156" height="156" class="axes" aria-label="视图方向"></canvas>
 <div class="magnify">${tool("minus", "Minus", "缩小")}<output>100%</output>${tool("plus", "Plus", "放大")}</div>
 <div class="toolbar">${tool("play", "Play", "运行")}<i></i>${tool("explode", "Boxes", "分解")}${tool("tags", "Tag", "标注")}${tool("reset", "RotateCcw", "复位")}</div>
 </div>
 <div class="component" hidden></div>`;
}
export function instrument(root, I) {
  const scene = root.querySelector(".scene"),
    panel = root.querySelector(".component");
  const el = (s) => root.querySelector(s);
  let current = -1,
    model = null,
    alive = true,
    shown = true,
    playing = false,
    exploded = false;
  const title = (key, val) => {
    const b = el('[data-op="' + key + '"]');
    b.setAttribute("aria-pressed", val);
  };
  function sync() {
    const btn = el("[data-op=play]"),
      label = playing ? "暂停" : "运行";
    btn.innerHTML =
      I(playing ? "Pause" : "Play", 19) + "<span>" + label + "</span>";
    btn.title = btn.ariaLabel = label;
    title("play", playing);
    title("explode", exploded);
    title("tags", shown);
    scene.classList.toggle("noTags", !shown);
  }
  function view(index) {
    current = index;
    history.replaceState({ ...history.state, component: index }, "");
    playing = false;
    exploded = false;
    shown = true;
    panel.hidden = index < 0;
    root.classList.toggle("studying", index >= 0);
    const d = parts[index];
    const labels = d ? d.tags : parts.map((p) => p.name);
    root.querySelectorAll(".callout").forEach((b, i) => {
      b.hidden = i >= labels.length;
      b.disabled = !!d;
      b.innerHTML = `<small>0${i + 1}</small>${labels[i] || ""}`;
    });
    el(".benchHint").innerHTML = d
      ? "结构剖面  ·  教学示意"
      : I("Mouse", 15) + "拖动旋转　·　点击部件查看剖面";
    if (d) {
      panel.innerHTML = `<div class="panelTop"><button data-op="back">${I("ArrowLeft", 16)} 返回整机</button><div><button title="上一个部件" aria-label="上一个部件" data-op="prev">${I("ChevronLeft")}</button><button title="下一个部件" aria-label="下一个部件" data-op="next">${I("ChevronRight")}</button></div></div>
    <header><small>0${index + 1}　/　${d.en}</small><h2>${d.name}</h2></header>
    <h3>${d.title}</h3><p>${d.info}</p>
    <div class="equation">${d.equation}</div>
    <label>${d.param}<output></output></label>
    <input aria-label="${d.param}" type="range" min="${d.min}" max="${d.max}" step="${d.step}" value="${d.value}">
    <div class="computed"></div>
    ${d.note ? `<p class="fine">${d.note}</p>` : ""}
    <div class="lessonLinks"><h3>相关实验</h3>${d.lessons.map((id) => `<a href="#/read/${id}">${byId[id].name}${I("ArrowUpRight", 16)}</a>`).join("")}</div>`;
      const range = panel.querySelector("input");
      range.oninput = () => {
        panel.querySelector("output").textContent = range.value + d.unit;
        el(".computed").textContent = d.metric(+range.value);
        if (index === 4 && playing) {
          playing = false;
          sync();
        }
        model?.setValue(+range.value);
      };
      panel.scrollTop = 0;
    } else panel.innerHTML = "";
    model?.select(index);
    if (d) panel.querySelector("input").oninput();
    if (!model) fallback();
    sync();
  }
  function fallback() {
    const pts = projections[current + 1];
    el(".deskBg").style.backgroundImage =
      'url("' +
      (globalThis.rvSections?.[current + 1] ??
        "./assets/section" + current + ".webp") +
      '")';
    if (!scene.classList.contains("unavailable")) return;
    const w = scene.clientWidth,
      h = scene.clientHeight,
      d = Math.min(w / 1260, h / 1080);
    placeTags(
      scene,
      pts.map(([x, y]) => ({
        x: w / 2 + (x - 0.5) * 1260 * d,
        y: h / 2 + (y - 0.5) * 1080 * d,
      })),
      current >= 0,
    );
  }
  function action(e) {
    const b = e.target.closest("button");
    if (!b) return;
    if (b.dataset.part !== undefined && current === -1) {
      view(+b.dataset.part);
      return;
    }
    const op = b.dataset.op;
    if (!op) return;
    if (op === "prev" || op === "next")
      return view(
        (current + parts.length + (op === "next" ? 1 : -1)) % parts.length,
      );
    if (op === "back") return view(-1);
    if (op === "tags") shown = !shown;
    if (op === "explode") exploded = !exploded;
    if (op === "play") playing = !playing;
    if (op === "reset") {
      playing = false;
      exploded = false;
      shown = true;
      if (current >= 0) {
        const r = el(".component input");
        r.value = parts[current].value;
        r.oninput();
      }
    }
    model?.command(op, playing, exploded);
    sync();
  }
  const escape = (e) => {
    if (
      e.key === "Escape" &&
      !document.querySelector("dialog[open]") &&
      current >= 0
    )
      view(-1);
  };
  const observer = new ResizeObserver(() => {
    if (!model) fallback();
  });
  observer.observe(scene);
  root.addEventListener("click", action);
  document.addEventListener("keydown", escape);
  const routeIndex = location.hash.split("/")[2];
  const initial =
    history.state?.component ?? (/^[0-4]$/.test(routeIndex) ? +routeIndex : -1);
  view(initial >= 0 && initial < parts.length ? initial : -1);
  import("./inspection.js")
    .then(({ mountBench }) => {
      if (!alive) return;
      model = mountBench(
        scene,
        view,
        (percent) => (el(".magnify output").textContent = percent + "%"),
        (deg) => {
          if (current !== 4) return;
          el(".component input").value = deg;
          el(".component output").textContent = deg + "°";
          el(".computed").textContent = parts[4].metric(deg);
        },
      );
      view(current);
      scene.classList.add("ready");
    })
    .catch((err) => {
      if (alive) {
        console.warn("3D unavailable", err);
        scene.classList.add("unavailable");
        fallback();
      }
    });

  return () => {
    alive = false;
    observer.disconnect();
    model?.dispose();
    root.removeEventListener("click", action);
    document.removeEventListener("keydown", escape);
  };
}
