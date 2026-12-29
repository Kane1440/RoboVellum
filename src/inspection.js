import { placeTags } from "./anchors.js";
import * as T from "three";
import {
  studio,
  robot,
  group,
  mat,
  ink,
  alu,
  iron,
  orange,
  deep,
  mesh,
  box,
  cyl,
  ring,
  bolt,
  orbit,
  shadow,
} from "./machine.js";
import { section } from "./sections.js";
const { min, max, abs, sin, cos, PI } = Math,
  clamp = T.MathUtils.clamp;
const values = [96, 4, 32, 40, 48];
const basic = (color, opacity = 1) =>
  new T.MeshBasicMaterial({
    color,
    transparent: opacity !== 1,
    opacity,
    depthWrite: false,
  });
function assemble(canvas, preserve = false) {
  const st = studio(canvas, preserve);
  const { scene, cam, render } = st,
    whole = group(scene),
    arm = robot(whole);
  scene.environmentIntensity = 0.59;
  st.render.toneMappingExposure = 0.96;
  const rim = new T.DirectionalLight(0x9bcaff, 1.6);
  rim.position.set(6, 1, -3);
  scene.add(rim);
  const ground = group(whole, 0.84, -0.01, 0);
  const graphite = mat(0x262f39, 0.67, 0.35);
  cyl(ground, deep, 0, -0.098, 0, 1.154, 0.118);
  cyl(ground, graphite, 0, -0.035, 0, 1.134, 0.077);
  ring(ground, alu, 0, 0.002, 0, 1.12, 0.007);
  ring(ground, ink, 0, 0.005, 0, 1.018, 0.01);
  ring(ground, basic(0xff6c23), 0, -0.067, 0, 1.149, 0.009);
  orbit(12, (x, y) => bolt(ground, x * 0.934, 0.018, y * 0.934, 0.041, "y"));
  const light = basic(0x9fb8ce, 0.54),
    accent = basic(0xff7433);
  orbit(
    144,
    (x, y, a, i) =>
      (box(
        ground,
        i % 36 === 0 ? accent : light,
        x * 1.272,
        -0.14,
        y * 1.272,
        i % 6 ? 0.026 : 0.091,
        0.004,
        i % 6 ? 0.006 : 0.014,
      ).rotation.y = -a),
  );
  ring(ground, basic(0x899eb6, 0.4), 0, -0.145, 0, 1.366, 0.003);
  ring(ground, basic(0xabbac9, 0.19), 0, -0.146, 0, 1.578, 0.002);
  shadow(ground, 0, 0, 3.7, 3.7, 0.87).position.y = -0.15;
  shadow(ground, 0, 0, 5.9, 4.1, 0.76).position.y = -0.151;
  const grid = new T.GridHelper(27, 60, 0x72839a, 0x768497);
  grid.material.transparent = true;
  grid.material.opacity = 0.085;
  grid.material.depthWrite = false;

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
        "diffuseColor.a *= 1.0-smoothstep(2.0, 9.0,length(gridPos));\n#include <opaque_fragment>",
      );
  };
  grid.position.y = -0.159;
  ground.add(grid);

  const details = [];
  for (const [p, r, z] of [
    [arm.armCap, 0.356, 0.57],
    [arm.elbowCap, 0.305, 0.46],
    [arm.cap, 0.201, 0.39],
  ]) {
    const g = group(p.parent, 0, 0, z);
    cyl(g, ink, 0, 0, 0.064, r, 0.132, "z");
    cyl(g, alu, 0, 0, 0.142, r * 0.86, 0.058, "z");
    ring(g, orange, 0, 0, 0.184, r * 0.704, 0.016, "z");
    cyl(g, iron, 0, 0, 0.223, r * 0.496, 0.128, "z");
    orbit(8, (x, y) => bolt(g, r * 0.777 * x, r * 0.777 * y, 0.18, r * 0.057));
    details.push(g);
  }
  for (const [p, r] of [
    [arm.tool, 0.195],
    [arm.swivel, 0.39],
  ]) {
    const g = group(p, 0, -0.271, 0);
    cyl(g, iron, 0, 0, 0, r, 0.18);
    cyl(g, alu, 0, 0.117, 0, r * 0.8, 0.078);
    ring(g, orange, 0, 0.064, 0, r, 0.012);
    details.push(g);
  }
  const pieces = [];
  function set(i) {
    whole.visible = i < 0;
    if (i >= 0 && !pieces[i]) pieces[i] = section(scene, i);
    pieces.forEach((piece, j) => (piece.root.visible = i === j));
  }
  function draw(
    { i, yaw, elev, zoom = 1, anim = 0, split = 0, v = values[i] },
    w,
    h,
  ) {
    const full = i < 0;
    const span = full
      ? max(5.8 + split * 0.88, (5.69 * h) / w)
      : max(5.1 + split * 0.64, (5.28 * h) / w);
    const half = span / (2 * zoom);
    Object.assign(cam, {
      top: half,
      bottom: -half,
      left: (-half * w) / h,
      right: (half * w) / h,
    });
    const origin = full
      ? new T.Vector3(0.3, 1.73 + 0.15 * split, 0)
      : new T.Vector3(0, i === 4 ? -0.255 : 0, 0);
    cam.position
      .set(12 * sin(yaw) * cos(elev), 12 * sin(elev), 12 * cos(yaw) * cos(elev))
      .add(origin);
    cam.lookAt(origin);
    cam.updateProjectionMatrix();
    if (full) {
      arm.pose(anim, split);
      details.forEach((g, k) => {
        g.visible = split > 0.005;
        g.scale[k > 2 ? "y" : "z"] = split;
      });
      for (let k = 0; k < 3; k++) {
        const g = details[k],
          b = [0.57, 0.46, 0.39][k];
        g.position.z = b + split * 0.028;
      }
    } else pieces[i].update(anim, v, split);
    render.render(scene, cam);
    return (full ? arm.anchors : pieces[i].pins).map((obj) =>
      obj.getWorldPosition(new T.Vector3()).project(cam),
    );
  }
  return { ...st, arm, set, draw };
}
function angles(i) {
  return i < 0
    ? [0.395, 0.271]
    : i === 4
      ? [0.29, 0.18]
      : i === 1
        ? [0.81, 0.35]
        : [0.49, 0.32];
}
export function still(i, canvas) {
  const st = assemble(canvas, true);
  st.render.setSize(1260, 1080, false);
  st.set(i);
  const [yaw, elev] = angles(i);
  const pts = st.draw({ i, yaw, elev }, 1260, 1080);
  const image = canvas.toDataURL("image/webp", 0.945);
  st.dispose();
  return {
    image,
    points: pts.map((p) => [
      +((1 + p.x) * 0.5).toFixed(4),
      +((1 - p.y) * 0.5).toFixed(4),
    ]),
  };
}
export function mountBench(scene, onSelect, onZoom, onGrip) {
  const canvas = scene.querySelector(".viewport"),
    axes = scene.querySelector(".axes").getContext("2d");
  const st = assemble(canvas);
  const { render, cam } = st;
  let i = -1,
    yaw,
    elev,
    zoom = 1,
    anim = 0,
    split = 0,
    target = 0,
    playing = false,
    frame = 0,
    last = 0,
    disposed = false,
    v = 0,
    w = 0,
    h = 0;
  const pointers = new Map();
  let pick = false,
    distance = 0;
  const ray = new T.Raycaster();
  function hit(e) {
    const b = canvas.getBoundingClientRect();
    ray.setFromCamera(
      {
        x: (2 * (e.clientX - b.left)) / w - 1,
        y: 1 - (2 * (e.clientY - b.top)) / h,
      },
      cam,
    );
    const hits = ray.intersectObject(st.arm.base, true);
    for (const item of hits) {
      let p = item.object,
        part;
      while (p) {
        if (!p.visible) {
          part = null;
          break;
        }
        part ??= p.userData.section;
        p = p.parent;
      }
      if (part != null) return part;
    }
    return -1;
  }
  function spinAxes() {
    axes.clearRect(0, 0, 156, 156);
    const center = new T.Vector3(0, 0, 0).project(cam);
    axes.textAlign = "center";
    axes.textBaseline = "middle";
    axes.font = "bold 20px monospace";
    for (const [p, l, c] of [
      [[1, 0, 0], "X", "#ff8047"],
      [[0, 0, -1], "Y", "#81c2b1"],
      [[0, 1, 0], "Z", "#88baf9"],
    ]) {
      const arrow = new T.Vector3(...p).project(cam).sub(center);
      const dx = (arrow.x * w) / h,
        dy = -arrow.y,
        m = 52 * cam.top;
      axes.beginPath();
      axes.moveTo(76, 82);
      axes.lineTo(76 + dx * m * 0.76, 82 + dy * m * 0.76);
      axes.lineWidth = 2.8;
      axes.strokeStyle = axes.fillStyle = c;
      axes.stroke();
      axes.fillText(l, 76 + dx * m * 1.12, 82 + dy * m * 1.12);
    }
    axes.fillStyle = "#cee1e8";
    axes.beginPath();
    axes.arc(76, 82, 5, 0, PI * 2);
    axes.fill();
  }
  function draw() {
    if (!w || !h || disposed) return;
    const anchors = st.draw({ i, yaw, elev, zoom, anim, split, v }, w, h);
    placeTags(
      scene,
      anchors.map((p) => ({ x: ((1 + p.x) * w) / 2, y: ((1 - p.y) * h) / 2 })),
      i >= 0,
      pointers.size > 0,
    );
    spinAxes();
  }
  function tick(now) {
    frame = 0;
    if (disposed) return;
    const dt = min(0.055, (now - last) / 1000);
    last = now;
    split += (target - split) * min(1, dt * 8);
    if (abs(target - split) < 0.002) split = target;
    if (playing) {
      anim += dt * ([0.73, 1.15, (v * PI) / 30, (v * PI) / 30, 1.7][i] ?? 1);
      if (i === 4) {
        v = Math.round(40 - 40 * cos(anim));
        onGrip(v);
      }
    }
    draw();
    if (playing || split !== target) wake();
  }
  function wake() {
    if (!frame && !disposed) frame = requestAnimationFrame(tick);
  }
  const resize = () => {
    w = scene.clientWidth;
    h = scene.clientHeight;
    if (!w || !h) return;
    render.setPixelRatio(min(devicePixelRatio, 2, 2100 / w));
    render.setSize(w, h, false);
    draw();
  };
  function magnify(factor) {
    zoom = clamp(zoom * factor, 0.55, 2.6);
    onZoom(Math.round(zoom * 100));
    wake();
  }
  function reset() {
    [yaw, elev] = angles(i);
    zoom = 1;
    onZoom(100);
    anim = 0;
    target = split = 0;
    playing = false;
    v = values[i];
    if (i === 4) anim = Math.acos(1 - v / 40);
    wake();
  }
  function pinch() {
    const [a, b] = [...pointers.values()];
    return Math.hypot(a.x - b.x, a.y - b.y);
  }
  canvas.onpointerdown = (e) => {
    canvas.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    pick = pointers.size === 1 && i < 0;
    if (pointers.size === 2) distance = pinch();
  };
  canvas.onpointermove = (e) => {
    const p = pointers.get(e.pointerId);
    if (!p) return;
    const dx = e.clientX - p.x,
      dy = e.clientY - p.y;
    if (pick && Math.hypot(dx, dy) < 4) return;
    pick = false;
    p.x = e.clientX;
    p.y = e.clientY;
    if (pointers.size === 2) {
      const d = pinch();
      if (distance > 0 && d > 0) magnify(d / distance);
      distance = d;
    } else {
      yaw -= dx * 0.007;
      elev = clamp(elev + dy * 0.006, i < 0 ? 0.025 : -1.38, 1.45);
    }
    wake();
  };
  canvas.onpointerup = (e) => {
    pointers.delete(e.pointerId);
    if (pick && i < 0) {
      const id = hit(e);
      if (id >= 0) onSelect(id);
    }
    pick = false;
    wake();
  };
  canvas.onlostpointercapture = canvas.onpointercancel = (e) => {
    pointers.delete(e.pointerId);
    wake();
  };
  canvas.onwheel = (e) => {
    e.preventDefault();
    magnify(Math.exp(-clamp(e.deltaY, -100, 100) * 0.00185));
  };
  canvas.onkeydown = (e) => {
    if (e.key.startsWith("Arrow")) {
      e.preventDefault();
      yaw += e.key === "ArrowLeft" ? 0.16 : e.key === "ArrowRight" ? -0.16 : 0;
      elev = clamp(
        elev + (e.key === "ArrowUp" ? 0.09 : e.key === "ArrowDown" ? -0.09 : 0),
        i < 0 ? 0.025 : -1.38,
        1.45,
      );
      wake();
    }
  };
  const ro = new ResizeObserver(resize);
  ro.observe(scene);
  return {
    select(index) {
      i = index;
      st.set(i);
      reset();
      resize();
    },
    setValue(value) {
      v = value;
      if (i === 4) {
        playing = false;
        anim = Math.acos(1 - v / 40);
      }
      wake();
    },
    command(op, active, explode) {
      playing = active;
      target = explode ? 1 : 0;
      if (op === "reset") reset();
      if (op === "plus" || op === "minus")
        magnify(op === "plus" ? 1.15 : 1 / 1.15);
      wake();
    },
    dispose() {
      disposed = true;
      cancelAnimationFrame(frame);
      ro.disconnect();
      st.dispose();
    },
  };
}
