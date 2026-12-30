import { openLocal } from "../catalog/transfer.js";
import {
  demoPath,
  jointPath,
  preview,
  reducedMotion,
  smooth,
} from "./motion.js";
import codeExample from "../../examples/arm/table.csv";
import xmlExample from "../../examples/arm/lift.urdf";
import {
  joint,
  preset,
  presets,
  compile,
  values,
  position,
  angles,
  frame,
  orientation,
  rotationMatrix,
  rotationVector,
  fromRotationVector,
  unitQuaternion,
  angleTolerance,
  positionTolerance,
  validate,
  clamp,
  inverse,
  sampler,
  limit,
  rad,
  reach,
} from "./model.js";
import {
  parseDH,
  parseMatrices,
  parseProject,
  readRobot,
  dhCSV,
  urdf,
} from "./io.js";

const esc = (s) =>
  String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const fmt = (v, n = 2) => +v.toFixed(n);
const options = (list, val) =>
  list
    .map(
      ([id, name]) =>
        `<option value="${esc(id)}" ${String(id) === String(val) ? "selected" : ""}>${esc(name)}</option>`,
    )
    .join("");
const btn = (op, label, icon = "", cls = "", tip = "") =>
  `<button type="button" data-act="${op}" class="${cls}" aria-label="${esc(tip || label)}" title="${esc(tip || label)}">${icon}${label ? `<span>${label}</span>` : ""}</button>`;
const types = { R: "旋转", P: "移动", F: "固定" };
const formNames = { dh: "标准 DH", mdh: "改进 DH", xyz: "原点 + 轴向" };
const axes = "XYZ".split("");
export function layout(I, brand, repoLink) {
  return `<div class="armHead">${brand}${repoLink}<span class="armHeadName">三维工作台</span>
 <a class="armCut" title="部件剖面" aria-label="部件剖面" href="#/bench/inspect">${I("Layers", 16)}<span>部件剖面</span></a>
 ${btn("import", "导入", I("FileUp", 16), "", "导入 URDF、DH 或 JSON")}
 ${btn("export", "导出", I("Download", 16), "orange", "导出工程、URDF 或 CSV")}
 <button data-cmd="contents" aria-label="更多目录">${I("Menu", 18)}</button></div>
 <div class="armArea"><div class="armStage">
 <canvas class="armCanvas" aria-label="机械臂三维场景；拖动旋转，滚轮缩放，右键平移"></canvas>
 <div class="armLabels"></div>
 <svg class="armGizmo" aria-label="拖动末端位姿" style="display:none"></svg>
 <div class="armChooser"><select aria-label="选择机械臂预设"></select><span class="armInfo"></span><a class="armFull" hidden>当前为单链 · 查看整机 ↗</a></div>
 <div class="armViews">${[
   ["iso", "等轴"],
   ["front", "正视"],
   ["side", "侧视"],
   ["top", "俯视"],
 ]
   .map(([k, v]) => btn("view:" + k, v, "", k === "iso" ? "on" : ""))
   .join("")}${btn("fit", "", I("Scan", 16), "", "适应视野")}</div>
 <div class="armTools">${[
   ["cloud", "工作空间", "Waypoints"],
   ["frames", "坐标系", "Axis3d"],
   ["labels", "标注", "Tags"],
   ["grid", "网格", "Grid2X2"],
   ["visual", "原始外观", "Box"],
 ]
   .map(([a, b, c]) => btn("flag:" + a, b, I(c, 16)))
   .join("")}</div>
 <canvas class="armCompass" width="156" height="156"></canvas>
 <div class="armGuide"><span class="armScale"></span><span class="armPointCount"></span><span>拖动旋转 · 右键平移 · 滚轮缩放</span></div>
 <div class="armNote" role="status" hidden></div></div>
 <div class="armReadout"></div></div>
 <aside class="armPanel"><div class="armTabs">${[
   ["jog", "关节调试"],
   ["build", "装配"],
   ["space", "工作空间"],
   ["ik", "逆解"],
 ]
   .map(([k, n]) => btn("tab:" + k, n))
   .join("")}</div>
 <div class="armBody"></div><div class="armFoot">
 ${btn("undo", "", I("Undo2", 16), "", "撤销")}${btn("redo", "", I("Redo2", 16), "", "重做")}
 <span class="armSave"></span>${btn("reset", "回零", I("RotateCcw", 14))}</div></aside>
 <dialog class="armDialog" aria-label="模型数据"></dialog>`;
}

const key = "rv.arm.v1";
function restore() {
  try {
    const s = localStorage.getItem(key);
    if (s) return parseProject(s);
  } catch {}
  return preset();
}
const project = (m) =>
  JSON.stringify(
    { format: "RoboVellum/1", name: m.name, tcp: m.tcp, rows: m.rows },
    null,
    2,
  );
function download(name, data) {
  const blob = new Blob([data], { type: "text/plain;charset=utf-8" }),
    url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 3000);
}
function exportCloud(sample, model) {
  const header = [
    "x_mm",
    "y_mm",
    "z_mm",
    ...model.rows.map(
      (j, i) =>
        "J" +
        (i + 1) +
        (j.kind === "P" ? "_mm" : j.kind === "F" ? "_fixed" : "_deg"),
    ),
  ];
  const lines = [header.join(",")];
  for (let i = 0; i < sample.count; i++) {
    const k = i * 3;
    lines.push(
      [sample.xyz[k], sample.xyz[k + 1], sample.xyz[k + 2], ...sample.pose(i)]
        .map((v) => fmt(v, 6))
        .join(","),
    );
  }
  return lines.join("\n");
}
const field = (name, label, value, attr = "") =>
  `<label>${label}<input type="number" step="any" name="${name}" value="${fmt(value, 8)}" required ${attr}></label>`;
const triple = (label, name, values, names = axes) =>
  `<div class="armLegend">${label}</div><div class="armInputs">${values.map((v, i) => field(name + i, names[i], v)).join("")}</div>`;
const read3 = (d, k) => axes.map((_, i) => Number(d.get(k + i)));
const matrixExample =
  "1 0 0 0\n0 1 0 0\n0 0 1 180\n0 0 0 1\n\n0 -1 0 240\n1 0 0 0\n0 0 1 0\n0 0 0 1";
export function mount(root, I) {
  const $ = (sel) => root.querySelector(sel),
    all = (sel) => [...root.querySelectorAll(sel)];
  const body = $(".armBody"),
    dlg = $(".armDialog"),
    chooser = $(".armChooser select"),
    stage = $(".armStage");
  const ctrl = new AbortController(),
    listen = (el, type, fn) =>
      el.addEventListener(type, fn, { signal: ctrl.signal });
  const sceneModule = import("./scene.js");
  let scene,
    alive = true,
    model = restore(),
    fk,
    pose,
    trace,
    tab = "jog",
    index = 0,
    visuals = null;
  let sample,
    job = 0,
    timer = 0,
    playing = 0,
    points = 16000,
    section = null,
    gripMode = "base",
    ikMode = "xyz",
    scalarFirst = false,
    ikQuat = null,
    ikTarget = null,
    ikResult = "",
    files = [];
  let snapshot = null,
    changing = null;
  const back = [],
    ahead = [],
    flags = {
      grid: true,
      labels: true,
      frames: false,
      cloud: true,
      opacity: 0.34,
      visual: false,
      selected: 0,
    };
  function note(s, delay = 4000) {
    const el = $(".armNote");
    el.textContent = s;
    el.hidden = false;
    clearTimeout(timer);
    if (delay) timer = setTimeout(() => (el.hidden = true), delay);
  }
  function updateHistory() {
    $('[data-act="undo"]').disabled = !back.length;
    $('[data-act="redo"]').disabled = !ahead.length;
  }
  const state = () => ({
    model: structuredClone(model),
    index,
    visuals,
    visual: flags.visual,
  });
  function remember(s = state()) {
    back.push(s);
    if (back.length > 35) back.shift();
    ahead.length = 0;
    updateHistory();
  }
  function save() {
    try {
      localStorage.setItem(key, project(model));
      $(".armSave").textContent = visuals ? "已存运动链" : "已存本机";
    } catch {
      $(".armSave").textContent = "请导出备份";
    }
  }
  function selected() {
    flags.selected = index;
    scene?.settings(flags);
    all("[data-act^='flag:']").forEach((b) => {
      const k = b.dataset.act.split(":")[1];
      b.classList.toggle("on", !!flags[k]);
      b.setAttribute("aria-pressed", !!flags[k]);
      if (k === "visual") b.hidden = !visuals;
      if (k === "grid") $(".armScale").hidden = !flags.grid;
    });
    all("[data-row]").forEach((el) =>
      el.classList.toggle("current", +el.dataset.row === index),
    );
  }
  function move(refreshInputs = false, progress) {
    trace = [];
    pose = fk.evaluate(values(model), trace).clone();
    scene?.move(trace, pose, progress);
    const pos = position(pose).toArray(),
      rpy = angles(pose);
    if (!$(".armReadout b"))
      $(".armReadout").innerHTML =
        `<strong>TCP</strong>${[...axes, "R", "P", "Y"].map((k, i) => `<div><i>${k}</i><b>${(i < 3 ? pos[i] : rpy[i - 3]).toFixed(2)}</b>${i === 2 ? " mm" : i === 5 ? " °" : ""}</div>`).join("")}${btn("matrix", "", I("Grid2X2", 16), "", "查看末端齐次矩阵")}`;
    else
      all(".armReadout b").forEach((el, i) => {
        const n = (i < 3 ? pos[i] : rpy[i - 3]).toFixed(2);
        if (el.textContent !== n) el.textContent = n;
      });
    if (refreshInputs)
      all("[data-q]").forEach(
        (el) =>
          (el.value = fmt(
            model.rows[+el.dataset.q].q,
            progress === undefined ? 4 : 2,
          )),
      );
    if ($(".armLiveQuat")) $(".armLiveQuat").value = quatText();
    if ($(".armMatrix"))
      all(".armMatrix span").forEach((el, i) => {
        const j = i % 4,
          n = pose.elements[4 * j + Math.floor(i / 4)].toFixed(j === 3 ? 2 : 4);
        if (el.textContent !== n) el.textContent = n;
      });
  }
  function matrixText(m) {
    const a = m.elements;
    return Array.from({ length: 4 }, (_, i) =>
      Array.from(
        { length: 4 },
        (_, j) => `<span>${a[i + 4 * j].toFixed(j === 3 ? 2 : 4)}</span>`,
      ).join(""),
    ).join("");
  }
  function rebuild(fit = true) {
    index = clamp(index, 0, Math.max(0, model.rows.length - 1));
    const pairs = presets.map(([id, name]) => [id, name]);
    if (!model.origin)
      pairs.unshift([
        "user",
        model.name +
          (pairs.some((p) => p[1] === model.name) ? " · 已保存" : ""),
      ]);
    chooser.innerHTML = options(pairs, model.origin || "user");
    const full = $(".armFull");
    full.hidden = true;
    if (!model.origin && model.name) {
      const name = model.name;
      import("../catalog/index.js").then(({models}) => {
        if (!alive || model.name !== name) return;
        const entry = models.find(m => m.maker + " " + m.name === name && m.formats.includes("URDF"));
        if (entry) {
          full.href = "#/robots/" + entry.id;
          full.hidden = false;
        }
      }).catch(() => {});
    }
    const dof = model.rows.filter((j) => j.kind !== "F").length;
    $(".armInfo").textContent = dof + " DOF  /  " + model.rows.length + " 关节";
    ikTarget = null;
    ikResult = "";
    stage.classList.remove("ikFailed");
    section = null;
    scene?.goal(null);
    scene?.build(model, visuals);
    fk = compile(model);
    sample = null;
    move();
    panel();
    selected();
    showTarget();
    if (fit) scene?.fit(undefined, tab === "space");
    resample();
  }
  function replace(next, vis = null) {
    stop();
    validate(next);
    remember();
    model = next;
    visuals = vis;
    flags.visual = !!vis;
    index = 0;
    tab = model.rows.length ? "jog" : "build";
    rebuild();
    save();
  }
  function edit(next, i) {
    validate(next);
    stop();
    remember();
    next.origin = null;
    next.name = "自定义 · " + next.rows.length + " 关节";
    model = next;
    index = i;
    visuals = null;
    flags.visual = false;
    rebuild();
    save();
  }
  function historyStep(source, dest) {
    stop();
    if (!source.length) return;
    dest.push(state());
    const s = source.pop();
    model = s.model;
    index = s.index;
    visuals = s.visuals;
    flags.visual = s.visual;
    rebuild();
    save();
  }
  function choose(i) {
    if (!model.rows[i]) return;
    index = i;
    if (tab === "build") panel();
    if (tab === "space" || tab === "ik") switchTab("jog");
    selected();
    const row = $('[data-row="' + i + '"]');
    if (row) row.scrollIntoView({ block: "nearest" });
  }
  function resample() {
    cancelAnimationFrame(job);
    sample = null;
    scene?.setCloud(null);
    const info = $(".armPointCount");
    info.textContent = "";
    if (!model.rows.length) {
      if (tab === "space") panel();
      return;
    }
    const active = sampler(model, points);
    function tick() {
      if (!alive) return;
      const start = performance.now();
      do {
        active.advance(600);
      } while (active.progress < 1 && performance.now() - start < 7);
      if (active.progress < 1) {
        info.textContent = "采样 " + Math.round(active.progress * 100) + "%";
        job = requestAnimationFrame(tick);
        return;
      }
      sample = active;
      if (tab === "space") panel(false);
      showCloud();
      if (tab === "space") scene?.fit(undefined, true);
    }
    job = requestAnimationFrame(tick);
  }
  function showCloud() {
    if (!sample) return;
    const n = scene?.setCloud(sample, section) ?? sample.count;
    $(".armPointCount").textContent = n.toLocaleString("en-US") + " 个样本";
    $(".armPointCount").hidden = !flags.cloud;
    const count = $(".armSliceCount");
    if (count) count.textContent = n.toLocaleString("en-US");
  }
  function picking(on) {
    scene?.picking(on);
    const btn = $(".armPick");
    if (btn) {
      btn.classList.toggle("on", on);
      btn.setAttribute("aria-pressed", String(on));
      btn.querySelector("span").textContent = on
        ? "点击视图选点 · 取消"
        : "在当前 Z 平面选点";
    }
  }
  function switchTab(name) {
    stop();
    tab = name;
    stage.classList.remove("ikFailed");
    if (name === "space") flags.cloud = true;
    if (name === "ik" && !ikTarget) captureTarget();
    showTarget();
    scene?.fit(undefined, name === "space");
    panel();
    selected();
    if (sample) showCloud();
  }
  const rowsSelect = () =>
    `<select aria-label="编辑关节" data-joint>${options(
      model.rows.map((j, i) => [
        i,
        "J" + (i + 1) + "   " + j.name + " · " + types[j.kind],
      ]),
      index,
    )}</select>`;
  function panel(scroll = true) {
    scene?.picking(false);
    all(".armTabs button").forEach((b) =>
      b.classList.toggle("on", b.dataset.act === "tab:" + tab),
    );
    if (scroll) body.scrollTop = 0;
    const rows = model.rows,
      j = rows[index];
    const empty = `<p>还没有关节。从装配添加关节，或导入一份模型。</p>${btn("tab:build", "进入装配", I("Plus", 16), "orange")}`;
    if (!j && tab !== "build") {
      body.innerHTML = empty;
      return;
    }
    if (tab === "jog") {
      body.innerHTML = `<div class="armLine"><h3>关节位置</h3><select data-speed aria-label="播放速度" title="运动演示与回放速度">${options(
        [0.25, 0.5, 1, 1.5, 2].map((n) => [n, n + "×"]),
        speed,
      )}</select>${btn("play", "运动演示", I("Play", 14), "armPlay")}</div>
       <div class="armJog">${rows
         .map(
           (r, i) => `<div data-row="${i}">
       ${btn("select:" + i, "J" + (i + 1), "", "armId")}
       <span title="${esc(r.name)}">${esc(r.name)}</span>
       <small>${types[r.kind]}</small>
       ${r.kind !== "F" ? `<input data-q="${i}" aria-label="J${i + 1} 数值" type="number" step="any" value="${fmt(r.q, 4)}" min="${r.lo}" max="${r.hi}"><em>${r.kind === "P" ? "mm" : "°"}</em>` : "<em>—</em><i></i>"}
       ${btn("edit:" + i, "", I("Settings2", 15), "armEdit", "编辑 J" + (i + 1))}
       ${r.kind !== "F" ? `<label><small>${fmt(r.lo)}</small><input type="range" aria-label="J${i + 1} 滑块" min="${r.lo}" max="${r.hi}" value="${r.q}" step="any" data-q="${i}"><small>${fmt(r.hi)}</small></label>` : ""}
       </div>`,
         )
         .join("")}</div>
       ${btn("tab:build", "编辑运动链", I("Wrench", 15), "wide")}
       <p>拖动滑块或输入数值。点击三维关节选中对应行，点选云中的样本可回放该姿态。</p>`;
    }
    if (tab === "build") {
      body.innerHTML = `<div class="armLine"><h3>串联运动链</h3>${btn("add", "添加关节", I("Plus", 15), "orange")}</div>
    ${
      j
        ? `<div class="armChain">${rowsSelect()}${btn("up", "", I("ChevronUp", 16), "", "向前移动")}${btn("down", "", I("ChevronDown", 16), "", "向后移动")}${btn("drop", "", I("Trash2", 15), "", "移除关节")}</div>
    <form class="armEditForm">
    <label>关节名称<input name="name" required maxlength="60" value="${esc(j.name)}"></label>
    <div class="armInputs"><label>类型<select name="kind">${options(Object.entries(types), j.kind)}</select></label>
    <label>变换约定<select name="form">${options(Object.entries(formNames), j.form)}</select></label></div>
    <div class="armParams"></div>
    <button class="orange wide">应用关节参数</button><div class="armErr" role="alert"></div></form>`
        : "<p>从基座开始逐节添加，默认沿局部 Z 轴旋转。</p>"
    }
    <form class="armTCP">${triple("末端工具偏移 · 局部坐标 / mm", "tcp", model.tcp)}
    <button class="wide">应用 TCP 偏移</button></form>
    <p>关节按列表顺序连接。轴向在关节局部坐标系下定义，自动归一化。修改结构后使用参数化外观。</p>`;
      if (j) params(j);
    }
    if (tab === "space") {
      body.innerHTML = `<h3>位置可达空间</h3>
     <div class="armGradient"></div><div class="armLine armRange"><span>低 Z</span><span>按高度着色</span><span>高 Z</span></div>
     <div class="armLine"><label for="pointQty">采样数量</label><select id="pointQty">${options(
       [4000, 16000, 50000, 100000].map((n) => [
         n,
         n.toLocaleString("en-US") + " 点",
       ]),
       points,
     )}</select></div>
     <label class="armSlider">点云亮度<input type="range" min="0.04" max="0.95" step="0.01" value="${flags.opacity}" data-opacity></label>
     ${
       sample
         ? `<div class="armStats">
     <div><b>轴 / mm</b><b>最小</b><b>最大</b><b>跨度</b></div>
     ${axes.map((v, i) => `<div><b>${v}</b><span>${fmt(sample.min[i], 1)}</span><span>${fmt(sample.max[i], 1)}</span><span>${fmt(sample.max[i] - sample.min[i], 1)}</span></div>`).join("")}</div>
     <div class="armLine">最大水平半径 <b>${fmt(sample.radius, 1)} mm</b></div>
     <label class="armSlice"><input type="checkbox" data-slice ${section ? "checked" : ""}> 水平切片</label>
     ${
       section
         ? `<label class="armSlider">Z 高度<input type="range" step="any" min="${sample.min[2]}" max="${sample.max[2]}" value="${section.z}" data-plane></label>
     <div class="armInputs">${field("z", "高度 / mm", section.z)}${field("width", "厚度 / mm", section.width, 'min="0.000001"')}</div>
     <p>切片内 <b class="armSliceCount"></b> 点，范围表与导出使用全部样本。</p>`
         : ""
     }
     ${btn("cloudCSV", "导出点云与关节值 · CSV", I("Download", 16), "wide")}`
         : "<p>正在计算…</p>"
     }
     <p>在关节限位内做 Halton 采样，点选样本可还原姿态。范围是采样估计，未计算碰撞、负载和姿态约束。关节滑块只改变当前姿态。</p>`;
    }
    if (tab === "ik") solvePanel();
    if (tab === "ik") picking(false);
    selected();
    updateHistory();
  }
  function captureTarget() {
    ikTarget = position(pose).toArray();
    ikQuat = orientation(pose);
    ikResult = "";
    stage.classList.remove("ikFailed");
    showTarget();
  }
  function showTarget() {
    scene?.goal(
      tab === "ik" ? ikTarget : null,
      ikQuat,
      gripMode,
      ikMode !== "xyz",
    );
  }
  function solveStatus(message, failed = false) {
    ikResult = message;
    stage.classList.toggle("ikFailed", failed);
    const el = $(".armSolveInfo");
    if (el) {
      el.textContent = message;
      el.classList.toggle("failed", failed);
    }
  }
  let dragged = false,
    failedDrag = false;
  const dragTarget = {
    start() {
      stop(false);
      dragged = false;
      failedDrag = false;
    },
    move(xyz, q, rotate) {
      if (tab !== "ik" || !model.rows.length) return;
      ikTarget = xyz;
      ikQuat = q;
      if (rotate && ikMode === "xyz") {
        ikMode = "rpy";
        solvePanel();
      }
      const full = ikMode !== "xyz";
      // Warm-start only. Global restarts during a drag can flip the elbow unexpectedly.
      const result = inverse(model, xyz, full ? q : null, { local: true });
      failedDrag = !result.ok;
      if (result.ok) {
        if (!dragged) remember();
        dragged = true;
        applyPose(result.q);
        if (!full) ikQuat = orientation(pose);
      }
      showTarget();
      const form = $(".armSolve");
      const write = (prefix, array) =>
        array.forEach(
          (v, i) => (form.elements.namedItem(prefix + i).value = fmt(v, 8)),
        );
      if (ikMode === "matrix")
        form.elements.namedItem("transform").value = targetMatrix();
      else write("goal", ikTarget);
      if (ikMode === "rpy") write("rpy", angles(rotationMatrix(ikQuat)));
      if (ikMode === "quat") write("quat", ikQuat);
      if (ikMode === "rotvec") write("rv", rotationVector(ikQuat));
      const message = result.ok ? "跟随中" : "未收敛 · 保留最近有效姿态";
      note(
        (result.ok ? "跟随中" : "未收敛") +
          " · " +
          result.error.toFixed(2) +
          " mm" +
          (full ? " · " + result.angleError.toFixed(2) + "°" : ""),
        650,
      );
      solveStatus(
        message +
          " · " +
          result.error.toFixed(3) +
          " mm" +
          (full ? " · " + result.angleError.toFixed(3) + "°" : ""),
        failedDrag,
      );
    },
    end() {
      if (tab !== "ik") return;
      if (dragged) save();
      if (failedDrag)
        note(
          "拖动未收敛，已保留最近有效姿态。可点「求解并预览」尝试其他初值。",
        );
      else if (dragged) {
        solveStatus(ikResult.replace("跟随中", "已到达"));
        $(".armNote").hidden = true;
      }
    },
  };
  function targetMatrix() {
    const m = rotationMatrix(ikQuat).setPosition(...ikTarget);
    return [0, 1, 2, 3]
      .map((i) =>
        [0, 1, 2, 3].map((j) => fmt(m.elements[i + 4 * j], 9)).join(" "),
      )
      .join("\n");
  }
  function targetFields() {
    const matrix = rotationMatrix(ikQuat).setPosition(...ikTarget);
    if (ikMode === "matrix") {
      return `<label>基座到 TCP · 行优先 / mm<textarea name="transform" spellcheck="false" required>${targetMatrix()}</textarea></label>`;
    }
    let html = triple("目标位置 · 基座坐标 / mm", "goal", ikTarget);
    if (ikMode === "rpy")
      html += triple("目标姿态 · 固定轴 XYZ / °", "rpy", angles(matrix), [
        "Roll",
        "Pitch",
        "Yaw",
      ]);
    if (ikMode === "quat") {
      const keys = scalarFirst ? [3, 0, 1, 2] : [0, 1, 2, 3];
      html += `<div class="armLine armQuatHeader">目标四元数<select data-quat-order aria-label="四元数顺序">${options(
        [
          ["xyzw", "X Y Z W"],
          ["wxyz", "W X Y Z"],
        ],
        scalarFirst ? "wxyz" : "xyzw",
      )}</select></div>
       <div class="armInputs armQuat">${keys.map((i) => field("quat" + i, "Q" + "xyzw"[i], ikQuat[i])).join("")}</div>`;
    }
    if (ikMode === "rotvec")
      html += triple(
        "旋转向量 · 单位轴 × 角度 / rad",
        "rv",
        rotationVector(ikQuat),
        ["Rx", "Ry", "Rz"],
      );
    return html;
  }
  function readTarget(d) {
    let xyz,
      q = ikQuat;
    if (ikMode === "matrix") {
      const { rows } = parseMatrices(d.get("transform"));
      if (rows.length !== 1) throw Error("请输入单个 4 × 4 目标位姿矩阵。");
      xyz = rows[0].xyz;
      q = orientation(frame(xyz, rows[0].rpy));
    } else {
      xyz = read3(d, "goal");
      if (ikMode === "rpy") q = orientation(frame(xyz, read3(d, "rpy")));
      if (ikMode === "rotvec") q = fromRotationVector(read3(d, "rv"));
      if (ikMode === "quat")
        q = unitQuaternion(
          [0, 1, 2, 3].map((i) => Number(d.get("quat" + i))),
        ).toArray();
    }
    if (
      xyz.some((v) => !Number.isFinite(v) || Math.abs(v) > 1e7) ||
      !q.every(Number.isFinite)
    )
      throw Error("请检查目标数值。");
    ikTarget = xyz;
    ikQuat = q;
    showTarget();
  }
  function solvePanel() {
    if (!ikTarget) captureTarget();
    const modes = [
      ["xyz", "XYZ · 仅位置"],
      ["rpy", "XYZ + RPY"],
      ["quat", "XYZ + 四元数"],
      ["rotvec", "XYZ + 旋转向量"],
      ["matrix", "4 × 4 齐次矩阵"],
    ];
    const tips = {
      xyz: "仅约束位置，允许姿态变化。",
      rpy: "按 Rz(Yaw) Ry(Pitch) Rx(Roll) 组合。俯仰接近 ±90° 时可改用四元数。",
      quat: "W 为实部。非零四元数会自动归一化，q 和 −q 表示同一姿态。",
      rotvec: "方向是旋转轴，长度是旋转角（弧度）。零向量对应无旋转。",
      matrix:
        "粘贴一个刚体变换矩阵，前三列为旋转，最后一列为位置，末行为 0 0 0 1。",
    };
    const full = ikMode !== "xyz";
    const dof = model.rows.filter((j) => j.kind !== "F" && j.hi > j.lo).length;
    body.innerHTML = `<div class="armLine"><h3>末端逆解</h3><select aria-label="逆解目标格式" data-ik-mode>${options(modes, ikMode)}</select></div>
    <div class="armLine gripOptions"><label for="gripMode">末端拖动</label><select id="gripMode">${options(
      [
        ["base", "基座坐标轴"],
        ["tool", "工具坐标轴"],
        ["off", "关闭手柄"],
      ],
      gripMode,
    )}</select></div>
    <p class="gripHint">拖中心球平移，拖箭头沿轴移动，拖圆环旋转。</p>
    <form class="armSolve">
     ${targetFields()}
     <p>${tips[ikMode]}</p>
     <div class="armLine">${btn("here", "取当前值", "", "", "读取当前 TCP 位姿")}<button class="orange">求解并预览</button></div>
     ${btn("pick", "在当前 Z 平面选点", I("Crosshair", 15), "armPick wide")}
     <div role="status" class="armSolveInfo">${esc(ikResult)}</div></form>
     <h4>当前 TCP · 基座坐标</h4><div class="armMatrix">${matrixText(pose)}</div>
     <p>当前四元数 · X Y Z W</p><input class="armLiveQuat" aria-label="当前 TCP 四元数 XYZW" readonly value="${quatText()}">
     <p>${full ? "目标坐标轴由红、绿、蓝分别指示 X、Y、Z。" : ""}位置误差 ≤ ${positionTolerance} mm${full ? " 且姿态误差 ≤ " + angleTolerance + "°" : ""} 时应用结果，未收敛时保留原位。</p>
     ${full && dof < 6 ? `<p>当前有 ${dof} 个可动关节，部分位置和姿态无法同时满足。可切换到仅位置模式。</p>` : ""}`;
  }
  function quatText() {
    return orientation(pose)
      .map((v) => fmt(v, 7))
      .join("  ");
  }
  function params(j) {
    const form = $(".armEditForm"),
      type = form.elements.kind.value,
      mode = form.elements.form.value;
    $(".armParams").innerHTML = `${
      mode === "xyz"
        ? triple("原点平移 / mm", "xyz", j.xyz) +
          triple("原点旋转 / °", "rpy", j.rpy, ["Roll", "Pitch", "Yaw"]) +
          (type === "F" ? "" : triple("局部运动轴", "axis", j.axis))
        : `<div class="armInputs">${field("theta", "θ 偏置 / °", j.theta)}${field("d", "d / mm", j.d)}</div>
   <div class="armInputs">${field("a", "a / mm", j.a)}${field("alpha", "α / °", j.alpha)}</div><p>${mode === "dh" ? "Rz(θ) Tz(d) Tx(a) Rx(α)" : "Tx(a) Rx(α) Rz(θ) Tz(d)"} · ${type === "P" ? "d + q" : type === "R" ? "θ + q" : "固定"}</p>`
    }
   ${type !== "F" ? `<div class="armLegend">关节变量 / ${type === "P" ? "mm" : "°"}</div><div class="armInputs">${field("lo", "下限", j.lo)}${field("hi", "上限", j.hi)}${field("q", "初值", j.q)}</div>` : ""}`;
  }

  let speed = 1,
    demo = null,
    transit = null;
  function applyPose(q, progress) {
    model.rows.forEach((j, i) => (j.q = q[i]));
    move(true, progress);
  }
  function playLabel(label, icon) {
    const b = $(".armPlay");
    if (!b) return;
    b.setAttribute("aria-label", label);
    b.title = label;
    b.innerHTML = I(icon, 14) + label;
  }
  function pause() {
    cancelAnimationFrame(playing);
    playing = 0;
    stage.classList.remove("playing");
    if (demo) {
      playLabel("继续演示", "Play");
      move(true);
    }
    save();
  }
  function stop(finish = true) {
    if (!demo && !transit) return;
    const pending = transit;
    cancelAnimationFrame(playing);
    playing = 0;
    demo = null;
    transit = null;
    stage.classList.remove("playing", "moving");
    scene?.trajectory(null);
    playLabel("运动演示", "Play");
    if (pending && finish) applyPose(pending.pose(1));
    save();
    if (pending && finish) pending.done();
  }
  function travel(q, done, frame = true) {
    stop(false);
    remember();
    transit = { ...jointPath(model, q), done };
    if (!scene || reducedMotion() || !transit.duration || tab === "build") {
      stop();
      if (frame) scene?.fit(undefined, tab === "space");
      return;
    }
    const path = preview(fk, transit.pose, 96);
    if (frame) scene.fit(undefined, tab === "space", path.bounds);
    scene.trajectory(path.points);
    stage.classList.add("moving");
    let elapsed = 0,
      last = performance.now();
    function tick(now) {
      elapsed += Math.min(100, Math.max(0, now - last)) * speed;
      last = now;
      const t = elapsed / transit.duration;
      if (t >= 1) {
        stop();
        return;
      }
      applyPose(transit.pose(t), t);
      playing = requestAnimationFrame(tick);
    }
    playing = requestAnimationFrame(tick);
  }
  function play() {
    if (transit) stop();
    if (playing) {
      pause();
      return;
    }
    if (!demo) {
      if (!model.rows.some((r) => r.kind !== "F" && r.hi > r.lo)) {
        note("当前模型没有可运动的关节。");
        return;
      }
      remember();
      ikTarget = null;
      demo = { pose: demoPath(model), elapsed: 0 };
      const path = preview(fk, demo.pose, 240);
      scene?.trajectory(path.points);
      scene?.fit(undefined, false, path.bounds);
    }
    playLabel("暂停", "Pause");
    stage.classList.add("playing");
    let last = performance.now(),
      ramp = 0;
    function tick(now) {
      const dt = Math.min(100, Math.max(0, now - last));
      last = now;
      ramp = Math.min(1, ramp + dt / 350);
      demo.elapsed = (demo.elapsed + dt * speed * smooth(ramp)) % 12000;
      const phase = demo.elapsed / 12000;
      applyPose(demo.pose(phase), phase);
      playing = requestAnimationFrame(tick);
    }
    playing = requestAnimationFrame(tick);
  }
  function open(title, html) {
    stop();
    picking(false);
    dlg.innerHTML = `<div class="armLine"><h3>${title}</h3>${btn("close", "", I("X", 18), "", "关闭")}</div>${html}<div role="alert" class="armErr"></div>`;
    if (!dlg.open) dlg.showModal();
  }
  function importDialog() {
    files = [];
    open(
      "导入模型",
      `<p>读取本地文件或粘贴数据。URDF 可以整机调姿，也可以提取单条运动链。</p>
   <label class="armFile">${I("FileUp", 17)} 选择模型和关联网格<input type="file" multiple accept=".xml,.urdf,.csv,.json,.txt,.stl,.obj,.dae,.glb,.3ds"></label>
   <p class="armFiles">URDF / CSV / TXT / JSON · 文件留在本机</p>
   <select aria-label="数据格式" data-format>${options(
     [
       ["dh", "标准 DH 参数表"],
       ["mdh", "改进 DH 参数表 · Craig"],
       ["xml", "URDF · XML"],
       ["matrix", "4 × 4 局部变换"],
       ["json", "RoboVellum 工程 · JSON"],
     ],
     "dh",
   )}</select>
   <div class="armFormat"></div>
   <textarea aria-label="模型数据" spellcheck="false" placeholder="粘贴参数，或点击下方载入示例"></textarea>
   <div class="armTip"></div><div class="armLine">${btn("example", "载入示例")}${btn("whole", "整机调姿", I("Box", 15), "orange")}${btn("load", "导入并预览", I("Check", 15), "orange")}</div>`,
    );
    formatUI();
  }
  function formatUI() {
    const k = $("[data-format]").value,
      dh = k === "dh" || k === "mdh";
    const full = k === "xml";
    $('[data-act="whole"]').hidden = !full;
    $('[data-act="load"]').classList.toggle("orange", !full);
    const submit = $('[data-act="load"]');
    submit.title = full ? "单链分析" : "导入并预览";
    submit.setAttribute("aria-label", submit.title);
    submit.querySelector("span").textContent = submit.title;
    $(".armFormat").innerHTML =
      (dh
        ? `<p>每行一个关节，逗号、空格或制表符分隔。可追加 type、min、max、q；类型为 R / P / F。带表头时优先按列名识别。θ 和 d 为固定偏置。</p>`
        : "") +
      (k === "matrix"
        ? "<p>按行输入相邻坐标系之间的齐次变换，每四行一组。仅凭矩阵无法判断关节类型，初始设为固定，可在装配中修改。</p>"
        : "") +
      (k === "xml"
        ? "<p>整机调姿保留所有分支，请同时选择 URDF 与引用的 STL / OBJ / DAE / GLB / 3DS。单链分析仅截取基座到末端路径，用于逆解与工作空间。</p>"
        : "") +
      (k === "json" ? "<p>导入先前保存的运动链、工具偏移和姿态。</p>" : "") +
      (dh || k === "matrix"
        ? `<div class="armInputs">${dh ? '<select aria-label="无表头列序" data-order><option value="theta d a alpha">θ · d · a · α</option><option value="a alpha d theta">a · α · d · θ</option><option value="a alpha theta d">a · α · θ · d</option></select>' : ""}<select aria-label="长度单位" data-length><option value="1">毫米 mm</option><option value="1000">米 m</option></select>${dh ? '<select aria-label="角度单位" data-angle><option value="1">度 °</option><option value="rad">弧度 rad</option></select>' : ""}</div>`
        : "");
    $(".armTip").innerHTML = "";
    $(".armDialog .armErr").textContent = "";
    tips();
  }
  function tips(tip, base) {
    const area = $(".armDialog textarea"),
      dest = $(".armTip");
    if (!area || !dest) return;
    dest.innerHTML = "";
    if ($("[data-format]").value !== "xml" || !area.value.trim()) return;
    try {
      const robot = readRobot(area.value);
      tip ??= robot.tips.find((link) => robot.ancestors(link).length <= limit) || robot.tips[0];
      const parents = robot.ancestors(tip);
      dest.innerHTML = `<div class="armInputs"><label>基座连杆<select data-base>${options(
        parents.map((t) => [t, t]),
        base || robot.base,
      )}</select></label><label>末端连杆<select data-tip>${options(
        robot.tips.map((t) => [t, t]),
        tip,
      )}</select></label></div>`;
    } catch (e) {
      dest.textContent = e.message;
    }
  }
  function showError(e) {
    const el = dlg.open ? $(".armDialog .armErr") : $(".armEditForm .armErr");
    if (el) {
      el.textContent = e.message;
      el.scrollIntoView({ block: "nearest" });
    } else note(e.message);
  }
  async function load() {
    const fmt = $("[data-format]").value,
      text = $(".armDialog textarea").value.trim();
    if (!text) throw Error("请先选择文件或粘贴数据。");
    const mm = Number($("[data-length]")?.value || 1);
    let next,
      vis = null,
      notes = [];
    if (fmt === "xml") {
      const data = readRobot(text).select(
        $("[data-tip]")?.value,
        $("[data-base]")?.value,
      );
      next = data.model;
      notes = data.notes;
      if (data.shapes.some((l) => l.length)) {
        const { map, missing } = await (
          await sceneModule
        ).readMeshes(files, data.shapes);
        if (missing.length)
          notes.push(
            "网格缺失或不支持：" +
              missing.slice(0, 3).join("、") +
              "。已切到运动链。",
          );
        else {
          vis = { shapes: data.shapes, map };
          if (data.shapes.some((l) => !l.length))
            notes.push("部分连杆没有外观，可关闭原始外观查看运动链。");
        }
      } else notes.push("无 visual，显示参数化运动链。");
    } else if (fmt === "json") next = parseProject(text);
    else if (fmt === "matrix") next = parseMatrices(text, mm);
    else
      next = parseDH(text, {
        form: fmt,
        mm,
        deg: $("[data-angle]").value === "rad" ? 1 / rad : 1,
        order: $("[data-order]").value.split(" "),
      });
    if (!alive || !dlg.open) return;
    replace(next, vis);
    dlg.close();
    note(
      ["已导入 " + next.rows.length + " 个关节。", ...notes].join(" "),
      7200,
    );
  }
  function exportsUI() {
    open(
      "导出",
      `<div class="armDownloads">
    ${btn("json", "工程 JSON · 运动链、姿态及工具偏移", I("FileJson", 17))}
    ${btn("urdf", "URDF · 运动学骨架", I("Box", 17))}
    ${btn("dhcsv", "DH 表 CSV · 毫米、度", I("Grid2X2", 17))}
    ${btn("cloudCSV", "工作空间 CSV · XYZ 与各关节值", I("Waypoints", 17))}
    </div><p>JSON 不嵌入外部网格。URDF 使用米和弧度，按零位导出，不含动力学与碰撞属性。DH 表仅包含同约定的关节，不含工具偏移。</p>`,
    );
  }
  listen(root, "submit", (e) => {
    e.preventDefault();
    const d = new FormData(e.target);
    try {
      if (e.target.matches(".armSolve")) {
        stop();
        picking(false);
        try {
          readTarget(d);
        } catch (err) {
          solveStatus(err.message, true);
          return;
        }
        const full = ikMode !== "xyz";
        if (ikMode === "quat")
          ikQuat.forEach(
            (v, i) =>
              (e.target.elements.namedItem("quat" + i).value = fmt(v, 9)),
          );
        const result = inverse(model, ikTarget, full ? ikQuat : null);
        const residual =
          "位置 " +
          result.error.toFixed(3) +
          " mm" +
          (full ? " · 姿态 " + result.angleError.toFixed(3) + "°" : "");
        if (result.ok) {
          solveStatus("正在移动 · 目标解误差 " + residual);
          travel(result.q, () => {
            if (!full) ikQuat = orientation(pose);
            solveStatus("已到达 · " + residual);
          });
        } else solveStatus("未收敛 · 保留原位。最佳尝试误差 " + residual, true);
        return;
      }
      const next = structuredClone(model);
      if (e.target.matches(".armTCP")) next.tcp = read3(d, "tcp");
      else {
        const row = next.rows[index];
        row.name = d.get("name").trim() || "J" + (index + 1);
        row.form = d.get("form");
        row.kind = d.get("kind");
        for (const k of ["xyz", "rpy", "axis"])
          if (d.has(k + "0")) row[k] = read3(d, k);
        for (const k of ["theta", "d", "a", "alpha", "lo", "hi", "q"])
          if (d.has(k)) row[k] = Number(d.get(k));
        if (row.kind !== "F" && (row.q < row.lo || row.q > row.hi))
          throw Error("初值必须在关节限位内。");
      }
      edit(next, index);
      note("已应用 · 工作空间重新采样", 2000);
    } catch (err) {
      showError(err);
    }
  });
  listen(root, "focusin", (e) => {
    if (e.target.matches('input[type="number"][data-q]') && playing) {
      if (demo) pause();
      else stop(false);
    }
  });
  listen(root, "input", (e) => {
    const el = e.target,
      ds = el.dataset;
    if ("speed" in ds) {
      speed = Number(el.value);
      return;
    }
    if (ds.q !== undefined) {
      const k = Number(ds.q),
        j = model.rows[k];
      if (!Number.isFinite(el.valueAsNumber)) return;
      stop(false);
      if (!snapshot || changing !== el) {
        snapshot = state();
        changing = el;
      }
      ikTarget = null;
      index = k;
      j.q = clamp(el.valueAsNumber, j.lo, j.hi);
      for (const x of all('[data-q="' + k + '"]'))
        if (x !== el) x.value = fmt(j.q, 4);
      selected();
      move();
    } else if ("opacity" in ds) {
      flags.opacity = Number(el.value);
      selected();
    } else if ("plane" in ds) {
      section.z = Number(el.value);
      $('[name="z"]').value = fmt(section.z, 3);
      showCloud();
    } else if (el.closest(".armSolve") && !el.matches("select")) {
      stop(false);
      solveStatus("");
      if (!el.form.checkValidity()) return;
      try {
        readTarget(new FormData(el.form));
      } catch (err) {
        picking(false);
        scene?.goal(null);
        solveStatus(err.message, true);
      }
    } else if (el.matches(".armDialog textarea")) tips();
  });
  listen(root, "change", async (e) => {
    const el = e.target,
      ds = el.dataset;
    try {
      if (el === chooser && el.value !== "user") replace(preset(el.value));
      else if (el.id === "gripMode") {
        gripMode = el.value;
        showTarget();
      } else if ("ikMode" in ds || "quatOrder" in ds) {
        stop();
        if ("ikMode" in ds) ikMode = el.value;
        else scalarFirst = el.value === "wxyz";
        solveStatus("");
        showTarget();
        panel(false);
      } else if ("q" in ds) {
        const j = model.rows[+ds.q];
        el.value = fmt(j.q, 4);
        if (snapshot) remember(snapshot);
        snapshot = null;
        changing = null;
        save();
      } else if ("joint" in ds) choose(+el.value);
      else if (el.matches(".armEditForm select")) {
        const j = { ...model.rows[index] },
          kind = $('[name="kind"]').value;
        const fields = new FormData(el.form);
        for (const k of ["xyz", "rpy", "axis"])
          if (fields.has(k + "0")) j[k] = read3(fields, k);
        for (const k of ["theta", "d", "a", "alpha", "lo", "hi", "q"])
          if (fields.has(k)) j[k] = Number(fields.get(k));
        if (el.name === "kind" && kind !== j.kind) {
          const d = joint("", kind);
          j.hi = d.hi;
          j.lo = d.lo;
          j.q = d.q;
        }
        params(j);
      } else if (el.id === "pointQty") {
        points = Number(el.value);
        section = null;
        flags.cloud = true;
        resample();
        panel();
      } else if ("slice" in ds) {
        section = el.checked
          ? {
              z: (sample.min[2] + sample.max[2]) / 2,
              width: reach(model) * 0.07,
            }
          : null;
        panel(false);
        showCloud();
      } else if (el.name === "z" || el.name === "width") {
        if (el.validity.valid) {
          section[el.name] = Number(el.value);
          $("[data-plane]").value = section.z;
          showCloud();
        }
      } else if ("tip" in ds) tips(el.value, $("[data-base]")?.value);
      else if ("format" in ds) formatUI();
      else if (el.type === "file") {
        files = [...el.files];
        const file = files.find((f) => /\.urdf$/i.test(f.name)) || files.find((f) =>
          /\.(urdf|xml|csv|json|txt)$/i.test(f.name),
        );
        if (!file || file.size > 4e6)
          throw Error(
            "请选择一份 URDF、XML、CSV、TXT 或 JSON 文件（小于 4 MB）。",
          );
        const text = await file.text();
        if (!alive || !dlg.open) return;
        $(".armFiles").textContent =
          file.name + " · 共 " + files.length + " 个文件";
        const f = $("[data-format]");
        f.value = text.trim().startsWith("<")
          ? "xml"
          : text.trim().startsWith("{")
            ? "json"
            : file.name.toLowerCase().includes("mdh")
              ? "mdh"
              : ["matrix", "mdh"].includes(f.value)
                ? f.value
                : "dh";
        $(".armDialog textarea").value = text;
        formatUI();
      }
    } catch (err) {
      showError(err);
    }
  });
  listen(root, "click", async (e) => {
    const hit = e.target.closest("button");
    if (!hit) return;
    if (hit.dataset.index !== undefined) {
      choose(+hit.dataset.index);
      return;
    }
    if (!hit.dataset.act) return;
    e.preventDefault();
    const [action, k] = hit.dataset.act.split(":");
    try {
      if (action === "tab") switchTab(k);
      if (action === "edit") {
        index = +k;
        switchTab("build");
      }
      if (action === "select") choose(+k);
      if (action === "flag") {
        flags[k] = !flags[k];
        selected();
        if (k === "visual") scene?.fit(undefined, tab === "space");
        if (k === "cloud") {
          $(".armPointCount").hidden = !flags.cloud;
          if (flags.cloud) scene?.fit(undefined, true);
          else scene?.fit(undefined, false);
        }
      }
      if (action === "view") {
        for (const b of all(".armViews button"))
          b.classList.toggle("on", b === hit);
        scene?.fit(k);
      }
      if (action === "fit") scene?.fit(undefined, tab === "space");
      if (action === "play") play();
      if (action === "reset") {
        stop();
        if (tab !== "ik") ikTarget = null;
        ikResult = "";
        if ($(".armSolveInfo")) $(".armSolveInfo").textContent = "";
        travel(
          model.rows.map(() => 0),
          () => {
            if (model.rows.some((r) => r.q !== 0))
              note("部分关节的限位不含零，已停在最近的限位。");
            if (tab === "ik") {
              captureTarget();
            }
            if (tab === "ik" || tab === "build") panel(false);
          },
        );
      }
      if (action === "undo") historyStep(back, ahead);
      if (action === "redo") historyStep(ahead, back);
      if (["add", "up", "down", "drop"].includes(action)) {
        const next = structuredClone(model),
          a = next.rows;
        let i = index;
        if (action === "add") {
          if (a.length >= limit) throw Error("最多可装配 24 个关节。");
          i = a.length;
          const r = joint("关节 " + (a.length + 1), "R", "dh");
          r.a = 180;
          a.splice(i, 0, r);
        } else if (action === "drop") a.splice(i, 1);
        else {
          i = index + (action === "up" ? -1 : 1);
          if (!a[i]) return;
          [a[i], a[index]] = [a[index], a[i]];
        }
        edit(next, i);
      }
      if (action === "pick") {
        stop();
        if (!scene) throw Error("需要 WebGL 视图。");
        if (!$(".armSolve").reportValidity()) return;
        try {
          readTarget(new FormData($(".armSolve")));
        } catch (err) {
          solveStatus(err.message, true);
          return;
        }
        picking(!hit.classList.contains("on"));
      }
      if (action === "here") {
        stop();
        captureTarget();
        panel();
      }
      if (action === "matrix") switchTab("ik");
      if (action === "import") importDialog();
      if (action === "whole") {
        const xml = $(".armDialog textarea").value.trim();
        if (!xml) throw Error("请先选择或粘贴 URDF。");
        const {parseBody} = await import("../catalog/body.js");
        const body = parseBody(xml);
        if (alive && dlg.open) {
          dlg.close();
          openLocal(xml, [...files], body.name || "URDF");
        }
      }
      if (action === "export") exportsUI();
      if (action === "close") dlg.close();
      if (action === "example") {
        const f = $("[data-format]").value;
        $(".armDialog textarea").value =
          f === "xml"
            ? xmlExample
            : f === "json"
              ? project(preset())
              : f === "matrix"
                ? matrixExample
                : codeExample;
        files = [];
        $(".armFiles").textContent = "内置示例";
        formatUI();
      }
      if (action === "load") {
        hit.disabled = true;
        try {
          await load();
        } finally {
          hit.disabled = false;
        }
      }
      if (action === "json") download("RoboVellum.json", project(model));
      if (action === "urdf") download("robot.urdf", urdf(model));
      if (action === "dhcsv")
        download(model.rows[0]?.form + "-table.csv", dhCSV(model));
      if (action === "cloudCSV") {
        if (!sample) throw Error("请先完成工作空间采样。");
        download("workspace-mm.csv", exportCloud(sample, model));
      }
    } catch (err) {
      showError(err);
    }
  });
  listen(document, "keydown", (e) => {
    if (e.key === "Escape" && !dlg.open) picking(false);
  });
  listen(dlg, "close", () => {
    files = [];
    dlg.innerHTML = "";
  });
  listen(chooser, "click", () => stop());
  listen(document, "visibilitychange", () => {
    if (document.hidden && playing) {
      if (demo) pause();
      else stop();
    }
  });
  rebuild();
  updateHistory();
  sceneModule
    .then(({ mountScene }) => {
      if (!alive) return;
      scene = mountScene(
        stage,
        choose,
        (i) => {
          if (!sample) return;
          if (tab !== "ik") ikTarget = null;
          ikResult = "";
          if ($(".armSolveInfo")) $(".armSolveInfo").textContent = "";
          travel(
            sample.pose(i),
            () => {
              if (tab === "ik") {
                captureTarget();
                panel();
              } else if (tab === "build") panel(false);
              note("已回放样本 #" + (i + 1), 1800);
            },
            tab !== "space",
          );
        },
        (xy) => {
          if (!xy) {
            note("当前视角平行于选点平面，请转至俯视。");
            return;
          }
          picking(false);
          ikTarget = [...xy.map((v) => fmt(v)), ikTarget[2]];
          ikResult = "";
          showTarget();
          panel(false);
        },
        dragTarget,
      );
      scene.build(model, visuals);
      scene.move(trace, pose);
      showTarget();
      selected();
      showCloud();
      scene.fit("iso", tab === "space");
      stage.classList.add("ready");
    })
    .catch((e) => {
      if (alive) {
        console.warn(e);
        note(
          "无法打开 WebGL 视图，请检查硬件加速。仍可计算位姿与导出数据。",
          0,
        );
      }
    });
  return () => {
    alive = false;
    ctrl.abort();
    stop(false);
    clearTimeout(timer);
    cancelAnimationFrame(job);
    scene?.destroy();
  };
}
