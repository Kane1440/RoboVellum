import * as T from "three";
import { studio, shadow, group, ring } from "./machine.js";
import { views, buildRobot } from "./robots.js";
import { defaults, cycle } from "./kinematics.js";
let shared, release;
function createStage() {
  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-label", "三维机器人预览，拖动或用方向键旋转");
  canvas.tabIndex = 0;
  const st = studio(canvas);
  const { scene } = st;
  scene.environmentIntensity = 0.59;
  st.render.toneMappingExposure = 0.98;
  const floor = group(scene, 0, -0.02, 0);
  shadow(floor, 0, 0, 6, 5, 0.75);
  const line = new T.MeshBasicMaterial({
    color: 0x94bbdd,
    transparent: true,
    opacity: 0.3,
  });
  for (const r of [1.94, 2.12]) ring(floor, line, 0, 0, 0, r, 0.005);
  const grid = new T.GridHelper(32, 70, 0x7992b3, 0x7992b3);
  grid.material.transparent = true;
  grid.material.opacity = 0.105;
  grid.material.onBeforeCompile = (shader) => {
    shader.vertexShader =
      "varying vec2 gridPos;\n" +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\ngridPos = position.xz;",
      );
    shader.fragmentShader =
      "varying vec2 gridPos;\n" +
      shader.fragmentShader.replace(
        "#include <opaque_fragment>",
        "diffuseColor.a *= 1.0-smoothstep(2.0,11.0,length(gridPos));\n#include <opaque_fragment>",
      );
  };
  floor.add(grid);
  return { ...st, canvas, floor, models: new Map() };
}
export function mount(el, pin, id, report) {
  clearTimeout(release);
  const st = (shared ??= createStage());
  const { canvas, cam, scene, render, floor, models } = st;
  const [ox, oy, span, azimuth, tilt] = views[id];
  if (!models.has(id)) {
    const obj = group(scene);
    models.set(id, { obj, ...buildRobot(obj, id) });
  }
  models.forEach((m, k) => (m.obj.visible = k === id));
  const model = models.get(id),
    { anchors } = model;
  // Keep only the most recently viewed models in GPU memory.
  models.delete(id);
  models.set(id, model);
  if (models.size > 5) {
    const oldest = models.keys().next().value;
    const object = models.get(oldest).obj;
    scene.remove(object);
    models.delete(oldest);
    object.traverse((node) => {
      node.geometry?.dispose();
      // The other materials are shared by the entire fleet.
      if (node.material?.map) {
        node.material.map.dispose();
        node.material.dispose();
      }
    });
  }
  const indices = { six: [1, 2, 4], human: [0, 2, 3] }[id] || [0, 1, 2];
  const markers = Array.from(el.querySelectorAll(".partPin"), (button, i) => ({
    button,
    target: anchors[indices[i]],
    point: new T.Vector3(),
  }));
  floor.position.x = id === "six" ? 0.84 : 0;
  floor.scale.setScalar(id === "six" ? 0.72 : 1.16);
  let commands = defaults(id),
    current = commands;
  el.prepend(canvas);
  const svg = el.querySelector(".pointerLine"),
    path = svg.querySelector("path"),
    dot = svg.querySelector("circle"),
    label = el.querySelector(".focusPart");
  const origin = new T.Vector3(ox, oy, 0);
  // Bound each visible mesh in camera coordinates. The bounding box of the
  // entire assembly in world coordinates would overestimate long, rotated links.
  const box = new T.Box3(),
    transform = new T.Matrix4();
  let playSize = 0;
  function fit(node) {
    if (!node.geometry) return;
    if (!node.geometry.boundingBox) node.geometry.computeBoundingBox();
    const { min, max } = box
      .copy(node.geometry.boundingBox)
      .applyMatrix4(
        transform.multiplyMatrices(cam.matrixWorldInverse, node.matrixWorld),
      );
    playSize = Math.max(
      playSize,
      2.14 * Math.max(max.y, -min.y, (max.x * h) / w, (-min.x * h) / w),
    );
  }
  let yaw,
    elev,
    frame = 0,
    active = false,
    visible = true,
    time = 0,
    last = 0,
    down,
    w,
    h;
  const reset = () => {
    yaw = azimuth;
    elev = tilt;
    time = 0;
  };
  reset();
  function draw() {
    if (!w || !h) return;
    current = cycle(id, commands, time);
    model.pose(
      !report && (id === "six" || id === "rover") ? null : current,
      time,
    );
    if (report) report(current, active);
    let size = Math.max(
      span,
      ((id === "drone" ? 7.4 : Math.max(span * 1.13, 4.68)) * h) / w,
    );
    if (id === "six" && report) {
      let top = 3.75,
        bottom = 0;
      for (const joint of [...model.arm.axes, model.arm.tcp]) {
        const p = joint.getWorldPosition(new T.Vector3());
        const offset =
          (p.z * Math.cos(yaw) + (p.x - ox) * Math.sin(yaw)) *
          Math.tan(Math.min(elev, 0.9));
        top = Math.max(top, p.y - offset + 0.36);
        bottom = Math.min(bottom, p.y - offset - 0.36);
        size = Math.max(
          size,
          (2 *
            (Math.abs((p.x - ox) * Math.cos(yaw) - p.z * Math.sin(yaw)) +
              0.55) *
            h) /
            w,
        );
      }
      origin.y = (top + bottom) / 2;
      size = Math.max(size, (top - bottom) * Math.cos(elev) + 0.9);
    }
    cam.position
      .set(
        12 * Math.sin(yaw) * Math.cos(elev),
        12 * Math.sin(elev),
        12 * Math.cos(yaw) * Math.cos(elev),
      )
      .add(origin);
    cam.lookAt(origin);
    if (report && id !== "six") {
      if (!active) playSize = 0;
      cam.updateMatrixWorld();
      model.obj.updateMatrixWorld();
      model.obj.traverseVisible(fit);
      size = Math.max(size, playSize);
    }
    const half = size / 2;
    Object.assign(cam, {
      top: half,
      bottom: -half,
      left: (-half * w) / h,
      right: (half * w) / h,
    });
    cam.updateProjectionMatrix();

    render.render(scene, cam);
    // Project onto the same camera as the mesh and fan out coincident pins.
    markers.forEach(({ button, target, point }, i) => {
      target.getWorldPosition(point).project(cam);
      const x = ((1 + point.x) * w) / 2,
        y = ((1 - point.y) * h) / 2;
      let px = T.MathUtils.clamp(x, 19, w - 19),
        py = T.MathUtils.clamp(y, 41, h - 20);
      if (px > w * 0.96 - 140) py = Math.min(h - 79, py);
      let offset = 0;
      while (
        markers.some(
          (other, j) =>
            j < i && Math.hypot(px - other.x, py + offset - other.y) < 36,
        )
      ) {
        offset += py > h / 2 ? -36 : 36;
      }
      py += offset;
      Object.assign(markers[i], { x: px, y: py });
      button.style.left = px + "px";
      button.style.top = py + "px";
      button.style.setProperty(
        "--length",
        Math.max(0, Math.hypot(px - x, py - y) - 14) + "px",
      );
      button.style.setProperty("--bearing", Math.atan2(y - py, x - px) + "rad");
    });
    if (!label) return;
    const pt = anchors[pin % 5].getWorldPosition(new T.Vector3()).project(cam);
    const x = ((1 + pt.x) * w) / 2,
      y = ((1 - pt.y) * h) / 2;
    const leftSide = x < w * 0.47;
    const tx = leftSide
      ? Math.max(16, w * 0.5 - h * 0.61 - label.offsetWidth)
      : Math.min(w - label.offsetWidth - 16, w * 0.5 + h * 0.61);
    const ty = Math.max(
      54,
      Math.min(h - 64, y + (y > h * 0.5 ? -0.14 : 0.14) * h),
    );
    label.style.left = tx + "px";
    label.style.top = ty + "px";
    const end = leftSide ? tx + label.offsetWidth + 4 : tx - 4;
    const bend =
      end + (leftSide ? 1 : -1) * Math.min(48, Math.abs(x - end) * 0.35);
    path.setAttribute("d", `M${x} ${y}L${bend} ${ty}H${end}`);
    dot.setAttribute("cx", x);
    dot.setAttribute("cy", y);
  }
  function tick(now) {
    frame = 0;
    if (active && visible) time += Math.min(0.05, (now - last) / 1000);
    last = now;
    draw();
    if (active && visible && canvas.isConnected) wake();
  }
  function wake() {
    if (!frame) frame = requestAnimationFrame(tick);
  }
  function resize() {
    playSize = 0;
    w = el.clientWidth;
    h = el.clientHeight;
    render.setPixelRatio(Math.min(devicePixelRatio, 2, 2000 / (w || 1)));
    render.setSize(w, h, false);
    draw();
  }
  const turn = (a, b) => {
    yaw += a;
    elev = T.MathUtils.clamp(elev + b, 0.04, 1.32);
    wake();
  };
  canvas.onpointerdown = (e) => {
    canvas.setPointerCapture(e.pointerId);
    down = e;
  };
  canvas.onpointermove = (e) => {
    if (!down) return;
    turn(
      (down.clientX - e.clientX) * 0.008,
      (e.clientY - down.clientY) * 0.007,
    );
    down = e;
  };
  canvas.onlostpointercapture =
    canvas.onpointerup =
    canvas.onpointercancel =
      () => (down = null);
  canvas.onkeydown = (e) => {
    if (e.key.startsWith("Arrow")) {
      e.preventDefault();
      turn(
        e.key === "ArrowRight" ? -0.17 : e.key === "ArrowLeft" ? 0.17 : 0,
        e.key === "ArrowUp" ? 0.09 : e.key === "ArrowDown" ? -0.09 : 0,
      );
    }
  };
  const observer = new ResizeObserver(resize);
  observer.observe(el);
  const io = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible) wake();
  });
  io.observe(el);
  resize();
  return {
    set(v) {
      commands = v;
      time = 0;
      active = false;
      wake();
    },
    control(play, restore) {
      if (!play && report && !restore && current !== commands) {
        commands = current;
        time = 0;
      }
      playSize = 0;
      active = play;
      if (restore) {
        reset();
        if (report) commands = defaults(id);
      }
      wake();
    },
    disconnect() {
      active = false;
      observer.disconnect();
      io.disconnect();
      cancelAnimationFrame(frame);
      canvas.onpointerdown =
        canvas.onpointermove =
        canvas.onpointerup =
        canvas.onlostpointercapture =
        canvas.onpointercancel =
        canvas.onkeydown =
          null;
      canvas.remove();
      release = setTimeout(() => {
        st.dispose();
        render.forceContextLoss();
        shared = null;
      }, 800);
    },
  };
}
