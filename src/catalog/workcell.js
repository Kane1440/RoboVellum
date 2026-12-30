import { Vector3 } from "three";
import { clips, downloadClip } from "./clips.js";
import { esc } from "./index.js";
import { readBody, populate } from "./body.js";
import { studio } from "./stage.js";
import { rigging, interpolate, group } from "./motion.js";
import { draw } from "./preview.js";

export function workcell(root, m, tree, I, brand, repoLink, resources, local) {
  const variants = m.files.flatMap((f, i) => (f[2] === "URDF" ? [i] : []));
  const $ = (s) => root.querySelector(s);
  const button = (action, label, icon = "", cls = "") =>
    `<button data-do="${action}" class="${cls}">${icon ? I(icon, 15) : ""}${label}</button>`;
  const icon = (action, label, glyph) =>
    `<button data-do="${action}" title="${label}" aria-label="${label}">${I(glyph, 16)}</button>`;
  root.className = "poseLab";
  document.body.classList.add("operating");
  root.innerHTML = `<div class="poseHead">${brand}${repoLink}<a class="rcBack" href="#/robots">${I("ArrowLeft", 16)}机器人图鉴</a>
 <span class="poseTrail">/</span><b>${esc(m.maker)}　${esc(m.name)}</b>
 ${local ? '<a class="poseFiles" href="#/bench">返回导入</a>' : button("files", "模型文件", "Boxes", "poseFiles")}</div>
 <div class="poseStage">
 <div class="poseTools"><div class="poseId"><strong>${esc(m.name)}</strong><small></small></div>
 <div class="poseView">${["等轴", "正视", "侧视", "俯视"].map((v, i) => button("view" + i, v, "", i === 0 ? "on" : "")).join("")}</div></div>
 <div class="poseViewport"><canvas class="poseCanvas" aria-label="${esc(m.name)} 整机三维视图"></canvas><div class="poseProgress" role="status">读取 URDF…</div></div>
 <div class="poseDock"><div class="poseActions"></div><div class="poseFrames"></div></div></div>
 <aside class="posePanel"><div class="poseModel"></div><div class="poseAxes"></div></aside>
 <dialog class="poseDialog"><div class="poseDialogTop"><b>${esc(m.name)} · 模型资源</b>${icon("close", "关闭", "X")}</div>${resources}</dialog><dialog class="poseDialog clipDialog" aria-label="动作设置"></dialog>`;
  if (variants.length) {
    $(".poseModel").innerHTML =
      `<label>URDF 配置<select aria-label="URDF 配置">${variants.map((i) => `<option value="${i}" title="${esc(m.files[i][1])}">${i + 1} · ${esc(m.files[i][1].split("/").pop())}</option>`).join("")}</select></label>`;
    $(".poseModel select").value = tree?.file ?? variants[0];
    $(".poseModel select").onchange = (e) => start(Number(e.target.value));
  }
  const dialog = $("dialog"),
    editor = $(".clipDialog");
  if (!local) $('[data-do="files"]').onclick = () => dialog.showModal();
  $('[data-do="close"]').onclick = () => dialog.close();
  let dispose = () => {};
  async function start(index) {
    dispose();
    const ctrl = new AbortController(),
      { signal } = ctrl;
    let scene,
      animation = 0;
    dispose = () => {
      editor.close();
      ctrl.abort();
      cancelAnimationFrame(animation);
      scene?.destroy();
    };
    const viewport = $(".poseViewport");
    viewport.querySelector(".probeReadout")?.remove();
    viewport.querySelector(".jointHandle")?.remove();
    delete viewport.dataset.loaded;
    delete viewport.dataset.total;
    $(".poseView .on")?.classList.remove("on");
    $(".poseView button").classList.add("on");
    let canvas = $(".poseCanvas").cloneNode(false);
    $(".poseCanvas").replaceWith(canvas);
    const progress = $(".poseProgress");
    progress.textContent = "读取 URDF…";
    progress.className = "poseProgress";
    progress.title = "";
    $(".poseAxes").innerHTML =
      $(".poseDock").innerHTML =
      $(".poseId small").textContent =
        "";
    $(".poseStage").classList.remove("isReady");
    let body,
      warning = "";
    try {
      body = await readBody(m, index, signal, local);
    } catch (err) {
      if (signal.aborted) return;
      if (tree && index === tree.file) {
        body = { ...tree, visuals: [] };
        warning = "原文件不可用 · 仅显示关节树";
      } else {
        progress.textContent = "无法读取模型 · " + err.message;
        $(".poseAxes").textContent = "请检查文件或尝试其他配置。";
        return;
      }
    }
    if (signal.aborted) return;
    const rig = rigging(body, m.id);
    const { axes, limits, solve, zero, rest, motions } = rig;
    const clip = clips(m, m.files[index], body, rig);
    const settings = { speed: 1, loop: false };
    let q = rest.slice(),
      selected = -1,
      controls = new Map();
    const byGroup = new Map();
    for (const i of axes) {
      const label = group(body.joints[i][2]);
      if (!byGroup.has(label)) byGroup.set(label, []);
      byGroup.get(label).push(i);
    }
    const key = "rv-poses-v1-" + m.id + "-" + index + "-" + q.length;
    let saved = [];
    function editFrame(index = -1) {
      const overwrite = $('[data-do="overwrite"]');
      overwrite.hidden = index < 0;
      overwrite.title = "用当前姿势更新第 " + (index + 1) + " 帧";
      overwrite.setAttribute("aria-label", overwrite.title);
      overwrite.dataset.index = index;
      root
        .querySelectorAll(".poseSteps button")
        .forEach((b, i) => b.classList.toggle("on", index === i));
    }
    if (!local)
      try {
        const stored = JSON.parse(localStorage.getItem(key));
        if (
          Array.isArray(stored) &&
          stored.every(
            (p) =>
              Array.isArray(p) &&
              p.length === q.length &&
              p.every(Number.isFinite),
          )
        )
          saved = stored.slice(0, 24).map(solve);
      } catch {}
    $(".poseId small").textContent =
      `${body.joints.length + 1} 连杆 / ${axes.length} 可调关节${body.mimics?.length ? " / " + body.mimics.length + " 联动" : ""}`;
    $(".poseAxes").innerHTML =
      `<div class="poseHeading"><strong>关节调姿</strong>${button("reset", "复位", "RotateCcw")}</div>
  <div class="poseSearch">${I("Search", 15)}<input type="search" aria-label="查找关节" placeholder="查找关节或点击模型部件"></div>
  <div class="poseScroll">${
    Array.from(
      byGroup,
      ([
        name,
        ids,
      ]) => `<details open><summary>${byGroup.size === 1 ? "全部关节" : name} <span>${ids.length}</span></summary>
  ${ids
    .map((i) => {
      const j = body.joints[i],
        scale = j[3] === "P" ? 1000 : 180 / Math.PI;
      const [lo, hi] = limits[i].map((v) => v * scale);
      return `<div class="poseJoint" data-joint="${i}"><div><b title="${esc(j[2])}">${esc(j[2].replace(/_joint$/i, ""))}</b><input aria-label="${esc(j[2])} 数值" type="number" step="any" min="${lo}" max="${hi}"><small>${j[3] === "P" ? "mm" : "°"}</small></div>
   <div><span>${+lo.toFixed(1)}</span><input type="range" aria-label="${esc(j[2])}" min="${lo}" max="${hi}" step="any"><span>${+hi.toFixed(1)}</span></div></div>`;
    })
    .join("")}</details>`,
    ).join("") || "<p>当前配置仅有固定关节。</p>"
  }
  ${body.locked?.length ? "<p>浮动或平面关节保持初始变换。</p>" : ""}</div>`;
    $(".poseDock").innerHTML = `<div class="poseActions">
  ${Object.keys(motions)
    .map((label, i) => button("demo" + i, label, "Play"))
    .join("")}
  <span></span>${button("zero", "零位")}${button("trace", "轨迹", "Route")}${button("rig", "透视", "Layers")}${button("grid", "网格", "Grid2X2", "on")}</div>
  <div class="poseSeek" hidden>${icon("previous", "上一关键帧", "ChevronLeft")}<input type="range" min="0" step="any" aria-label="动作进度">${icon("next", "下一关键帧", "ChevronRight")}<output></output></div>
  <div class="poseFrames"></div>`;
    function on(k, f) {
      const el = $('[data-do="' + k + '"]');
      if (el) el.onclick = () => f(el);
    }
    const seek = $(".poseSeek"),
      scrub = seek.querySelector("input"),
      clock = seek.querySelector("output");
    const trace = $('[data-do="trace"]'),
      xray = $('[data-do="rig"]');
    trace.disabled = xray.disabled = true;
    trace.title = "显示当前动作路径，点模型表面更换跟踪点";
    xray.title = "透视外壳，查看关节树";
    const meter = document.createElement("div");
    meter.className = "probeReadout";
    meter.hidden = true;
    viewport.append(meter);
    const show = (value) => {
      if (!value) {
        meter.hidden = true;
        return;
      }
      if (meter.hidden || meter.dataset.link !== value.name) {
        meter.hidden = false;
        meter.dataset.link = value.name;
        meter.innerHTML = `<b>${esc(value.name)}</b><span></span><small></small>`;
        meter.title =
          "相对根连杆的坐标和整段动作的采样路径长度，点模型表面换点";
      }
      meter.children[1].textContent = value.xyz
        .map((v, i) => "XYZ"[i] + " " + (v * 1000).toFixed(1))
        .join("  ");
      meter.lastChild.textContent = `根坐标 · mm　参考路径 ${(value.length * 1000).toFixed(1)} mm`;
    };
    const handle = document.createElement("div");
    handle.className = "jointHandle";
    handle.innerHTML = `<small></small><div>${icon("minus", "减小关节值", "Minus")}<button data-do="drag" title="左右拖动数值 · 按住 Shift 精调" aria-label="拖动调节关节值"></button>${icon("plus", "增大关节值", "Plus")}</div>`;
    handle.hidden = true;
    viewport.append(handle);
    const grip = handle.querySelector('[data-do="drag"]');
    function syncHandle() {
      if (selected < 0 || !scene) {
        handle.hidden = true;
        return;
      }
      const j = body.joints[selected];
      const { scale } = controls.get(selected);
      const val = q[selected] * scale;
      handle.firstChild.textContent = j[2].replace(/_joint$/i, "");
      grip.textContent = val.toFixed(1) + (j[3] === "P" ? " mm" : "°");
      handle.querySelector('[data-do="minus"]').disabled =
        q[selected] <= limits[selected][0];
      handle.querySelector('[data-do="plus"]').disabled =
        q[selected] >= limits[selected][1];
    }
    function place({ x, y, z }) {
      if (selected < 0) return;
      const w = viewport.clientWidth,
        h = viewport.clientHeight;
      handle.hidden = Math.abs(z) > 1 || Math.abs(x) > 1 || Math.abs(y) > 1;
      const left = (w * (1 + x)) / 2,
        top = (h * (1 - y)) / 2;
      const gap = w > 640 ? 48 : 23;
      const hx = left < w / 2 ? left - handle.offsetWidth - gap : left + gap;
      handle.style.left =
        Math.max(5, Math.min(w - handle.offsetWidth - 5, hx)) + "px";
      handle.style.top =
        Math.max(
          52,
          Math.min(h - handle.offsetHeight - 6, top - handle.offsetHeight / 2),
        ) + "px";
    }
    function nudge(v) {
      stop();
      const next = q.slice();
      next[selected] = v / controls.get(selected).scale;
      update(next);
    }
    const current = () => q[selected] * controls.get(selected).scale;
    on("minus", () => nudge(current() - 1));
    on("plus", () => nudge(current() + 1));
    grip.onkeydown = (e) => {
      if (!["ArrowLeft", "ArrowRight"].includes(e.key)) return;
      e.preventDefault();
      nudge(
        current() + (e.key === "ArrowLeft" ? -1 : 1) * (e.shiftKey ? 0.1 : 1),
      );
    };
    grip.onpointerdown = (e) => {
      if (e.button !== 0) return;
      stop();
      grip.setPointerCapture(e.pointerId);
      const v = current(),
        x = e.clientX;
      grip.onpointermove = (ev) => {
        if (ev.pointerId === e.pointerId)
          nudge(v + (ev.clientX - x) * (ev.shiftKey ? 0.05 : 0.5));
      };
    };
    grip.onlostpointercapture = () => (grip.onpointermove = null);
    let picked = null;
    let active,
      paused = null;
    function redrawPath() {
      if (!scene || trace.disabled) return;
      scene.trace(
        trace.classList.contains("on") ? active.poses : null,
        solve,
        picked,
        show,
      );
    }
    function display(phase) {
      const end = active.poses.length - 1;
      scrub.max = end;
      scrub.value = phase;
      scrub.style.setProperty("--fraction", (phase / end) * 100 + "%");
      scrub.style.setProperty("--interval", 100 / end + "%");
      clock.textContent = `${(phase * 0.85).toFixed(2)} / ${(end * 0.85).toFixed(2)} s`;
      scrub.setAttribute("aria-valuetext", clock.textContent);
    }
    function showSequence(poses, el, phase = 0) {
      const change = active?.poses !== poses || poses === saved;
      active?.el.classList.remove("currentClip");
      el.classList.add("currentClip");
      active = { poses, el };
      seek.hidden = false;
      display(phase);
      if (change) redrawPath();
    }
    function focus(i, scroll, point) {
      const previous = selected;
      while (i >= 0 && !controls.has(i)) i = body.joints[i][0];
      controls.get(selected)?.row.classList.remove("selected");
      selected = i;
      if (point || previous !== i || i < 0) {
        picked = point || (i >= 0 ? { link: i, local: new Vector3() } : null);
        redrawPath();
      }
      syncHandle();
      scene?.select(i);
      const row = controls.get(i)?.row;
      if (!row) return;
      row.classList.add("selected");
      if (scroll) {
        $(".poseSearch input").value = "";
        filter();
        row.closest("details").open = true;
        row.scrollIntoView({ block: "nearest" });
      }
    }
    function filter() {
      const query = $(".poseSearch input").value.toLowerCase().trim();
      for (const [i, { row }] of controls)
        row.hidden = !(body.joints[i][2] + " " + group(body.joints[i][2]))
          .toLowerCase()
          .includes(query);
      for (const el of root.querySelectorAll(".poseScroll details")) {
        el.hidden = !el.querySelector(".poseJoint:not([hidden])");
        if (query && !el.hidden) el.open = true;
      }
    }
    $(".poseSearch input").oninput = filter;
    function stop() {
      paused = null;
      cancelAnimationFrame(animation);
      animation = 0;
      for (const el of root.querySelectorAll(
        ".poseDock .playing,.poseDock .paused",
      )) {
        el.classList.remove("playing", "paused");
        el.innerHTML = el.dataset.label;
      }
    }
    function seekTo(phase) {
      editFrame();
      const { poses, el } = active;
      stop();
      phase = Math.max(0, Math.min(poses.length - 1, phase));
      update(interpolate(poses, phase));
      display(phase);
      if (phase === poses.length - 1) return;
      paused = { button: el, poses, phase };
      el.dataset.label = el.innerHTML;
      el.classList.add("paused");
      el.innerHTML = I("Play", 15) + (el.dataset.motion || "继续");
    }
    scrub.oninput = () => seekTo(scrub.valueAsNumber);
    on("previous", () => seekTo(Math.ceil(scrub.valueAsNumber - 1e-6) - 1));
    on("next", () => seekTo(Math.floor(scrub.valueAsNumber + 1e-6) + 1));
    on("trace", (el) => {
      el.classList.toggle("on");
      redrawPath();
    });
    function update(next) {
      q = solve(next);
      for (const [i, { slider, number, scale }] of controls) {
        slider.value = q[i] * scale;
        number.value = +(q[i] * scale).toFixed(2);
      }
      syncHandle();
      if (scene) scene.move(q);
      else draw(canvas, body, { values: q, joint: selected });
    }
    for (const row of root.querySelectorAll(".poseJoint")) {
      const i = Number(row.dataset.joint),
        [number, slider] = row.querySelectorAll("input"),
        scale = body.joints[i][3] === "P" ? 1000 : 180 / Math.PI;
      controls.set(i, { row, slider, number, scale });
      row.onpointerdown = () => {
        stop();
        focus(i, false);
      };
      function set(input) {
        stop();
        focus(i, false);
        if (Number.isFinite(input.valueAsNumber))
          q[i] = input.valueAsNumber / scale;
        update(q);
      }
      slider.oninput = () => set(slider);
      number.onchange = () => set(number);
      number.onkeydown = (e) => {
        if (e.key === "Enter") number.blur();
      };
    }
    function play(sequence, el) {
      editFrame();
      const title = el.dataset.motion;
      if (el.classList.contains("playing")) {
        cancelAnimationFrame(animation);
        el.innerHTML = I("Play", 15) + (title || "继续");
        el.classList.replace("playing", "paused");
        return;
      }
      const resume = paused?.button === el ? paused : null;
      stop();
      // Blend into the first pose only if it differs from the current one.
      const poses =
        resume?.poses ||
        (q.every((v, i) => v === sequence[0][i]) ? sequence : [q, ...sequence]);
      paused = {
        button: el,
        poses,
        phase: resume?.phase || 0,
        cycling: resume?.cycling || false,
      };
      let last = performance.now();
      el.dataset.label = el.innerHTML;
      el.innerHTML = I("Pause", 15) + (title || "暂停");
      el.classList.add("playing");
      showSequence(poses, el, paused.phase);
      function tick(now) {
        paused.phase += (Math.max(0, now - last) * settings.speed) / 850;
        last = now;
        const end = paused.poses.length - 1;
        if (paused.phase >= end && settings.loop) {
          // Blend back to frame 1. Never repeat the entry pose from before playback.
          if (!paused.cycling) {
            const closed = sequence[0].every(
              (x, i) => x === sequence.at(-1)[i],
            );
            paused.poses = closed ? sequence : [...sequence, sequence[0]];
            paused.phase -= end - (sequence.length - 1);
            paused.cycling = true;
          }
          paused.phase %= paused.poses.length - 1;
        }
        if (active.poses !== paused.poses)
          showSequence(paused.poses, el, paused.phase);
        else display(Math.min(paused.poses.length - 1, paused.phase));
        update(interpolate(paused.poses, paused.phase));
        if (paused.phase >= paused.poses.length - 1) stop();
        else animation = requestAnimationFrame(tick);
      }
      animation = requestAnimationFrame(tick);
    }
    function timeline() {
      $(".poseFrames").innerHTML =
        `${button("save", "记录姿势", "Plus", "accent")}<div class="poseSteps">${saved.map((_, i) => button("step" + i, String(i + 1).padStart(2, "0"))).join("") || "<small>记录两个姿势，编排动作</small>"}</div><button data-do="overwrite" hidden>${I("Check", 15)}<span>更新帧</span></button>${icon("undo", "删除末帧", "Undo2")}<button data-do="clips" title="动作设置与导入导出" aria-label="动作设置与导入导出">${I("SlidersHorizontal", 16)}<span>动作设置</span></button>${button("play", "播放", "Play")}`;
      $('[data-do="save"]').disabled = saved.length >= 24 || !axes.length;
      $('[data-do="undo"]').disabled = !saved.length;
      $('[data-do="play"]').disabled = saved.length < 2;
      const persist = () => {
        timeline();
        $(".poseSteps").scrollLeft = 1e5;
        if (!local)
          try {
            localStorage.setItem(key, JSON.stringify(saved));
          } catch {}
      };
      $('[data-do="clips"]').disabled = !axes.length;
      on("clips", () => {
        editor.innerHTML = `<div class="poseDialogTop"><b>动作编排 · ${saved.length} / 24 帧</b>${icon("dismiss", "关闭动作设置", "X")}</div>
        <div class="clipRow"><label>播放速度 <select aria-label="播放速度">${clip.speeds.map((v) => `<option value="${v}">${v}×</option>`).join("")}</select></label>
        <label><input type="checkbox"> 循环播放</label></div>
        ${
          Object.keys(motions).length
            ? `<div class="clipRow"><select aria-label="选择预设动作">${Object.keys(
                motions,
              )
                .map((name, i) => `<option value="${i}">${esc(name)}</option>`)
                .join(
                  "",
                )}</select>${button("copyDemo", "追加预设帧", "Copy")}</div>`
            : ""
        }
        <div class="clipRow">${button("exportClip", "导出动作", "FileDown")}${button("importClip", "导入动作", "FileUp")}
        <input hidden type="file" accept=".json,application/json"></div>
        <p>JSON 仅保存当前配置的关节姿势和播放设置。导入前可先导出备份。</p>
        <p role="status"></p><div class="clipRow" hidden>${button("appendClip", "追加")}${button("replaceClip", "替换全部帧", "", "accent")}</div>`;
        const speed = editor.querySelector("select"),
          loop = editor.querySelector("input[type=checkbox]"),
          file = editor.querySelector("input[type=file]"),
          message = editor.querySelector('[role="status"]'),
          confirm = message.nextElementSibling;
        const template = editor.querySelector('[aria-label="选择预设动作"]');
        if (template) {
          const names = Object.keys(motions);
          const refresh = () => {
            const count = motions[names[template.value]].length;
            const btn = $('[data-do="copyDemo"]');
            btn.disabled = count + saved.length > 24;
            btn.textContent = btn.disabled
              ? "剩余帧数不足"
              : "追加预设 · " + count + " 帧";
          };
          template.value = String(
            Math.max(0, names.indexOf(active?.el.dataset.motion)),
          );
          template.onchange = refresh;
          refresh();
          on("copyDemo", () => {
            const poses = motions[names[template.value]];
            if (saved.length + poses.length > 24) return;
            stop();
            const start = saved.length;
            saved.push(...poses.map((p) => p.slice()));
            editor.close();
            persist();
            $('[data-do="step' + start + '"]').click();
          });
        }
        speed.value = settings.speed;
        loop.checked = settings.loop;
        speed.onchange = () => (settings.speed = Number(speed.value));
        loop.onchange = () => (settings.loop = loop.checked);
        on("dismiss", () => editor.close());
        $('[data-do="exportClip"]').disabled = !saved.length;
        on("exportClip", () =>
          downloadClip(clip.encode(saved, settings), m.id || "local"),
        );
        on("importClip", () => file.click());
        file.onchange = async () => {
          const f = file.files[0];
          if (!f) return;
          file.value = "";
          confirm.hidden = true;
          try {
            if (f.size > 2e6) throw Error("动作文件不能超过 2 MB");
            const result = clip.decode(await f.text());
            if (signal.aborted || !editor.open || !file.isConnected) return;
            const { poses, speed, loop } = result;
            const fits = poses.length + saved.length <= 24;
            message.textContent = `已校验 ${poses.length} 帧 · ${speed}×${loop ? " · 循环" : ""}${fits ? "" : " · 追加会超出 24 帧"}`;
            confirm.hidden = false;
            $('[data-do="appendClip"]').disabled = !fits || !saved.length;
            $('[data-do="replaceClip"]').textContent = saved.length
              ? "替换全部帧"
              : "确认导入";
            function apply(append) {
              stop();
              saved = append ? [...saved, ...poses] : poses;
              Object.assign(settings, { speed, loop });
              update(poses[0]);
              editor.close();
              persist();
              if (saved.length >= 2)
                showSequence(
                  saved,
                  $("[data-do=play]"),
                  saved.indexOf(poses[0]),
                );
            }
            on("appendClip", () => apply(true));
            on("replaceClip", () => apply(false));
          } catch (err) {
            message.textContent = err.message;
          }
        };
        editor.showModal();
      });
      on("save", () => {
        stop();
        saved.push(q.slice());
        persist();
      });
      on("overwrite", (el) => {
        const i = Number(el.dataset.index);
        if (!saved[i]) return;
        stop();
        saved[i] = q.slice();
        persist();
        if (saved.length > 1) showSequence(saved, $("[data-do=play]"), i);
        const updated = $('[data-do="step' + i + '"]');
        updated.scrollIntoView({ block: "nearest", inline: "nearest" });
        updated.animate(
          [{ background: "#217969" }, { background: "#162230" }],
          { duration: 660 },
        );
      });
      on("undo", () => {
        stop();
        saved.pop();
        persist();
      });
      on("play", (el) => play(saved, el));
      const preset = Object.values(motions)[0];
      if (saved.length >= 2)
        showSequence(saved, $("[data-do=play]"), saved.length - 1);
      else if (preset) showSequence(preset, $("[data-do=demo0]"));
      saved.forEach((p, i) =>
        on("step" + i, () => {
          stop();
          editFrame(i);
          if (saved.length >= 2) showSequence(saved, $("[data-do=play]"), i);
          update(p);
        }),
      );
    }
    timeline();
    Object.entries(motions).forEach(([name, sequence], i) => {
      $('[data-do="demo' + i + '"]').dataset.motion = name;
      on("demo" + i, (el) => play(sequence, el));
    });
    on("reset", () => {
      stop();
      focus(-1);
      editFrame();
      update(rest);
      if (Object.values(motions).length)
        showSequence(Object.values(motions)[0], $("[data-do=demo0]"));
    });
    on("zero", () => {
      stop();
      focus(-1);
      update(zero);
    });
    ["iso", "front", "side", "top"].forEach((mode, i) =>
      on("view" + i, (btn) => {
        scene?.view(mode);
        $(".poseView .on")?.classList.remove("on");
        btn.classList.add("on");
      }),
    );
    on("grid", (el) => scene?.toggle("floor", el.classList.toggle("on")));
    on("rig", (el) => {
      const on = el.classList.toggle("on");
      scene.toggle("rig", on || !!missing.length);
      scene.xray(on);
    });
    try {
      scene = studio(canvas, body, (i, point) => focus(i, true, point));
      scene.project(place);
    } catch (err) {
      const fallback = canvas.cloneNode();
      canvas.replaceWith(fallback);
      canvas = fallback;
      canvas.width = 960;
      canvas.height = 760;
      progress.textContent = "WebGL 不可用 · 仅显示关节树";
      update(q);
      return;
    }
    update(rest);
    scene.fit();
    update(rest);
    const total = body.visuals.length;
    let count = 0,
      missing = [];
    if (total)
      await populate(
        body,
        m,
        index,
        local,
        signal,
        scene.add,
        (loaded, errors) => {
          count = loaded;
          missing = errors;
          progress.textContent = `正在装配外观　${loaded} / ${total}`;
        },
      );
    if (signal.aborted) return;
    const rigVisible = !count || !!missing.length;
    $('[data-do="rig"]').disabled = !count;
    scene.toggle("rig", rigVisible);
    trace.disabled = !active;
    scene.fit(count > 0);
    update(q);
    viewport.dataset.loaded = count;
    viewport.dataset.total = total;
    progress.textContent =
      warning ||
      (!count
        ? "外观资源不可用 · 仅显示关节树"
        : missing.length
          ? `外观缺失 ${missing.length} / ${total} · 已叠加关节树`
          : `外观 ${count} / ${total}`);
    progress.title = missing.join("\n");
    progress.classList.toggle("good", !rigVisible);
    $(".poseStage").classList.add("isReady");
  }
  start(tree?.file ?? variants[0]);
  return () => {
    dispose();
    dialog.close();
  };
}
