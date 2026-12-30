import { mountGizmo } from "./gizmo.js";
import { Line2 } from "three/addons/lines/Line2.js";
import { LineGeometry } from "three/addons/lines/LineGeometry.js";
import { LineMaterial } from "three/addons/lines/LineMaterial.js";
import { smooth, reducedMotion } from "./motion.js";
import * as T from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { studio } from "../machine.js";
import { position, frame, reach, clamp } from "./model.js";

const V = T.Vector3,
  Z = new V(0, 0, 1),
  PI = Math.PI;
const steel = new T.MeshStandardMaterial({
  color: 0x8193aa,
  metalness: 0.67,
  roughness: 0.3,
});
const porcelain = new T.MeshStandardMaterial({
  color: 0xe3eaf4,
  metalness: 0.21,
  roughness: 0.32,
});
const dark = new T.MeshStandardMaterial({
  color: 0x243040,
  metalness: 0.52,
  roughness: 0.35,
});
const rubber = new T.MeshStandardMaterial({ color: 0x0d1727, roughness: 0.56 });
const accent = new T.MeshStandardMaterial({ color: 0xff641b, roughness: 0.3 });
const glow = new T.MeshBasicMaterial({ color: 0x79f1ff });
const selected = new T.MeshBasicMaterial({ color: 0xff8a3c });
const group = (p) => {
  const g = new T.Group();
  p.add(g);
  return g;
};
function part(g, shape, m, x = 0, y = 0, z = 0) {
  const a = new T.Mesh(shape, m);
  a.position.set(x, y, z);
  g.add(a);
  return a;
}
function disk(g, r, h, z, m, top = r, n = 40) {
  const a = part(g, new T.CylinderGeometry(top, r, h, n), m, 0, 0, z);
  a.rotation.x = PI / 2;
  return a;
}
function plate(g, w, d, h, z, m, x = 0, y = 0) {
  return part(
    g,
    new RoundedBoxGeometry(w, d, h, 2, Math.min(w, d, h) * 0.19),
    m,
    x,
    y,
    z,
  );
}
function bolts(g, r, z, n) {
  for (let i = 0; i < n; i++) {
    const a = (2 * PI * i) / n;
    const screw = disk(g, 0.052, 0.043, z, steel, 0.052, 6);
    screw.position.set(Math.cos(a) * r, Math.sin(a) * r, z);
  }
}
function motor(g, kind) {
  if (kind === "F") {
    disk(g, 0.68, 0.48, 0, steel);
    disk(g, 0.7, 0.13, 0, dark);
    return;
  }
  if (kind === "P") {
    plate(g, 1.45, 1.5, 1.7, 0, porcelain);
    for (const side of [-1, 1]) plate(g, 1.51, 1.57, 0.19, 0.8 * side, dark);
    for (const side of [-1, 1])
      plate(g, 0.21, 0.1, 1.32, 0, accent, side * 0.4, -0.75);
    return;
  }
  disk(g, 1, 1.42, 0, porcelain);
  for (const s of [-1, 1]) {
    disk(g, 0.96, 0.14, s * 0.73, steel);
    disk(g, 0.91, 0.16, s * 0.847, rubber);
    disk(g, 0.78, 0.07, s * 0.936, accent);
    disk(g, 0.67, 0.09, s * 0.984, dark);
    disk(g, 0.51, 0.038, s * 1.036, steel);
    disk(g, 0.43, 0.046, s * 1.056, rubber);
    disk(g, 0.23, 0.052, s * 1.085, accent);
    bolts(g, 0.59, s * 1.04, 6);
  }
}
function girder(g) {
  const body = group(g);
  disk(body, 0.83, 0.98, 0.5, porcelain, 0.65);
  disk(body, 0.86, 0.1, 0.11, dark, 0.83);
  disk(body, 0.806, 0.025, 0.174, accent);
  disk(body, 0.705, 0.08, 0.85, steel);
  for (const side of [1, -1]) {
    const cover = plate(body, 0.74, 0.12, 0.57, 0.51, dark, 0, side * 0.71);
    cover.rotation.x = side * 0.15;
    const trim = plate(body, 0.15, 0.055, 0.46, 0.52, accent, 0, side * 0.784);
    trim.rotation.x = side * 0.15;
  }
  const short = group(g);
  disk(short, 0.72, 1, 0.5, steel);
  disk(short, 0.74, 0.25, 0.5, dark);
  return (a, b, r) => {
    const vec = b.clone().sub(a),
      len = vec.length();
    g.visible = len > 0.001;
    if (!g.visible) return;
    g.position.copy(a);
    g.scale.set(r, r, len);
    g.quaternion.setFromUnitVectors(Z, vec.normalize());
    short.visible = len < r * 3.2;
    body.visible = !short.visible;
  };
}

function clear(g) {
  const resources = new Set();
  g.traverse((o) => {
    if (o.geometry) resources.add(o.geometry);
    if (o.material && !Array.isArray(o.material)) resources.add(o.material);
  });
  resources.forEach((r) => r.dispose());
  g.clear();
}

export async function readMeshes(files, shapes) {
  const map = new Map(),
    missing = new Set();
  const needed = new Set(
    shapes
      .flat()
      .map((s) => s.file)
      .filter(Boolean),
  );
  for (const name of needed) {
    const f = files.find((x) => x.name === name);
    if (!f || !/[.](stl|obj)$/i.test(name)) {
      missing.add(name);
      continue;
    }
    if (f.size > 24e6) throw Error("单个网格文件请控制在 24 MB 内。");
    if (/\.stl$/i.test(name)) {
      const { STLLoader } = await import("three/addons/loaders/STLLoader.js");
      const buf = await f.arrayBuffer();
      const binary =
        buf.byteLength >= 84 &&
        84 + new DataView(buf).getUint32(80, true) * 50 === buf.byteLength;
      if (!binary && !/^solid/i.test(new TextDecoder().decode(buf.slice(0, 8))))
        throw Error("STL 文件长度或格式有误。");
      const geo = new STLLoader().parse(buf);
      map.set(name, [geo]);
    } else {
      const { OBJLoader } = await import("three/addons/loaders/OBJLoader.js");
      const obj = new OBJLoader().parse(await f.text()),
        parts = [];
      obj.traverse((o) => {
        if (o.isMesh) parts.push(o.geometry);
      });
      map.set(name, parts);
    }
  }
  for (const [name, parts] of map) {
    if (
      !parts.length ||
      parts.some(
        (g) =>
          !g.attributes.position?.count ||
          !g.attributes.position.array.every(Number.isFinite),
      )
    )
      throw Error(name + " 中未读到有效三角面。");
  }
  return { map, missing: [...missing] };
}

function addShapes(g, shapes, meshes) {
  for (const s of shapes) {
    const frameGroup = group(g);
    frameGroup.applyMatrix4(frame(s.xyz, s.rpy));
    const mat =
      s.color?.length === 3
        ? new T.MeshStandardMaterial({ color: new T.Color(...s.color) })
        : porcelain;
    if (s.shape === "cylinder") disk(frameGroup, s.radius, s.length, 0, mat);
    if (s.shape === "sphere")
      part(frameGroup, new T.SphereGeometry(s.radius, 32, 20), mat);
    if (s.shape === "box") part(frameGroup, new T.BoxGeometry(...s.size), mat);
    if (s.shape === "mesh")
      for (const geo of meshes.get(s.file) || [])
        part(frameGroup, geo, mat).scale.set(...s.scale);
  }
}

export function mountScene(host, select, pick, pickXY, dragTarget) {
  const canvas = host.querySelector(".armCanvas"),
    overlay = host.querySelector(".armLabels");
  const { render, scene, cam, dispose } = studio(canvas);
  render.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  cam.up.copy(Z);
  const controls = new OrbitControls(cam, canvas);
  controls.enableDamping = false;
  controls.minZoom = 0.1;
  controls.maxZoom = 50;
  const assembly = group(scene),
    space = group(scene),
    floor = group(scene);
  const path = group(scene);
  function trajectory(points) {
    clear(path);
    if (points) {
      const line = new T.Line(
        new T.BufferGeometry().setFromPoints(points),
        new T.LineDashedMaterial({
          color: 0x84ffdf,
          transparent: true,
          opacity: 0.62,
          dashSize: L * 0.009,
          gapSize: L * 0.005,
          depthWrite: false,
        }),
      );
      line.computeLineDistances();
      path.add(line);
      const traveled = new Line2(
        new LineGeometry().setPositions(points.flatMap((p) => p.toArray())),
        new LineMaterial({
          linewidth: 2.4,
          color: 0x83ffea,
          transparent: true,
          opacity: 0.94,
          depthWrite: false,
        }),
      );
      traveled.geometry.instanceCount = 0;
      path.add(traveled);
    }
    styleCloud();
    schedule();
  }
  const tcp = group(scene),
    target = group(scene);
  const gizmoControl = mountGizmo(
    host,
    cam,
    controls,
    cancelFlight,
    dragTarget,
  );
  let gripMode = "base";
  const cursor = new T.MeshBasicMaterial({ color: 0xffac52 });
  const diamond = part(target, new T.OctahedronGeometry(1), cursor);
  const hoop = part(target, new T.TorusGeometry(1.8, 0.1, 8, 40), cursor);
  const goalAxes = group(target);
  [0xff5b51, 0x57f18c, 0x448dff].forEach((color, i) => {
    const direction = new V().setComponent(i, 1);
    const arrow = new T.ArrowHelper(direction, new V(), 9, color, 1.7, 0.86);
    for (const child of arrow.children) {
      child.material.depthTest = false;
      child.material.depthWrite = false;
      child.material.transparent = true;
      child.renderOrder = 4;
    }
    goalAxes.add(arrow);
  });
  target.visible = false;
  const plane = new T.GridHelper(2, 20, 0xff803e, 0xffb676);
  plane.rotation.x = PI / 2;
  plane.material.transparent = true;
  plane.material.opacity = 0.5;
  plane.visible = false;
  scene.add(plane);
  function picking(on) {
    plane.visible = on;
    host.classList.toggle("picking", on);
    plane.scale.setScalar(L);
    plane.position.z = target.position.z;
    schedule();
  }
  part(tcp, new T.SphereGeometry(0.13, 18, 10), glow);
  const axes = new T.AxesHelper(1.24);
  tcp.add(axes);
  const directions = {
    iso: [0.68, -1.55, 0.75],
    front: [0, -1, 0],
    side: [1, 0, 0],
    top: [0, -0.00001, 1],
  };
  const compass = host.querySelector(".armCompass"),
    ctx = compass.getContext("2d");
  const colors = ["#ff8467", "#7de0b4", "#77baff"];
  let L = 1,
    unit,
    trace = [],
    end,
    rows = [],
    flags = {},
    width = 1,
    height = 1,
    frustum = 1,
    points,
    alive = true,
    request = 0,
    focusCloud = false,
    dir = "iso",
    tip,
    wire,
    original;
  const gizmo = () => {
    ctx.clearRect(0, 0, 156, 156);
    ctx.font = "bold 20px monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const q = cam.quaternion.clone().invert();
    const axes = [
      [1, 0, 0],
      [0, 1, 0],
      [0, 0, 1],
    ]
      .map((u, i) => ({ i, v: new V(...u).applyQuaternion(q) }))
      .sort((a, b) => a.v.z - b.v.z);
    for (const { v, i } of axes) {
      const x = v.x * 51,
        y = -v.y * 51;
      ctx.beginPath();
      ctx.moveTo(78, 78);
      ctx.lineTo(78 + x, 78 + y);
      ctx.lineWidth = 3;
      ctx.strokeStyle = colors[i];
      ctx.stroke();
      ctx.fillStyle = colors[i];
      ctx.fillText("XYZ"[i], 78 + x * 1.22, 78 + y * 1.22);
    }
  };
  function draw(now) {
    request = 0;
    if (!alive) return;
    if (flight) advanceCamera(now);
    // Project the handles with this frame’s view, even before WebGL renders.
    cam.updateMatrixWorld();
    hoop.quaternion.copy(cam.quaternion);
    const handle = gizmoControl.draw(
      target.visible && !plane.visible ? target.position : null,
      goalAxes.quaternion,
      gripMode,
      width,
      height,
    );
    hoop.visible = diamond.visible = !handle;
    render.render(scene, cam);
    gizmo();
    const used = [];
    function label(el, p) {
      const ndc = p.clone().project(cam);
      const x = ((ndc.x + 1) * width) / 2,
        y = ((1 - ndc.y) * height) / 2;
      if (
        handle &&
        Math.hypot(x - handle.x, y - handle.y) < handle.radius + 24
      ) {
        el.hidden = true;
        return;
      }
      const d = height < 420 ? 17 : 24;
      const offsets = [
        [0, -d],
        [0, d],
        [36, -d],
        [-36, -d],
        [36, d],
        [-36, d],
        [0, -2 * d],
        [0, 2 * d],
      ];
      const candidate = offsets.find(
        ([dx, dy]) =>
          x + dx >= 19 &&
          x + dx <= width - 19 &&
          y + dy >= (height < 420 ? 46 : 58) &&
          y + dy <= height - 10 &&
          !used.some(
            ([px, py]) =>
              Math.abs(px - x - dx) < 35 && Math.abs(py - y - dy) < d - 1,
          ),
      );
      el.hidden = !candidate;
      if (!candidate) return;
      const u = x + candidate[0],
        v = y + candidate[1];
      used.push([u, v]);
      el.style.transform = `translate(${Math.round(u)}px,${Math.round(v)}px) translate(-50%,-50%)`;
    }
    if (end) label(overlay.lastElementChild, position(end));
    rows.forEach((r) => label(r.el, r.hub.position));
  }
  function schedule() {
    if (!request && alive) request = requestAnimationFrame(draw);
  }
  controls.addEventListener("change", schedule);
  function project() {
    const aspect = width / height;
    cam.left = -frustum * aspect;
    cam.right = -cam.left;
    cam.top = frustum;
    cam.bottom = -frustum;
    cam.near = L / 10000;
    cam.far = Math.max(L, frustum) * 100;
    cam.updateProjectionMatrix();
    schedule();
  }
  function styleCloud() {
    if (!points) return;
    const density = Math.sqrt(
      16000 / Math.max(16000, points.geometry.attributes.position.count),
    );
    points.material.size = Math.max(
      1,
      2.15 * Math.min(1, height / 580) * Math.sqrt(density),
    );
    points.material.opacity =
      flags.opacity *
      density *
      (height < 420 ? 0.74 : 1) *
      (path.children.length ? 0.48 : 1);
  }
  function resize() {
    width = Math.max(1, host.clientWidth);
    height = Math.max(1, host.clientHeight);
    render.setSize(width, height, false);
    styleCloud();
    project();
  }
  const observer = new ResizeObserver(resize);
  observer.observe(host);
  resize();
  let flight = null,
    framed = false;
  function cancelFlight() {
    flight = null;
    host.classList.remove("reframing");
  }
  controls.addEventListener("start", cancelFlight);
  function advanceCamera(now) {
    const f = flight;
    const t = reducedMotion() ? 1 : clamp((now - f.start) / 400, 0, 1);
    const k = smooth(t);
    const yaw = f.yaw + f.turn * k,
      pitch = T.MathUtils.lerp(f.pitch, f.endPitch, k);
    const radius = T.MathUtils.lerp(f.radius, f.endRadius, k);
    controls.target.lerpVectors(f.from, f.center, k);
    cam.position
      .set(
        Math.sin(yaw) * Math.cos(pitch),
        -Math.cos(yaw) * Math.cos(pitch),
        Math.sin(pitch),
      )
      .multiplyScalar(radius)
      .add(controls.target);
    // Fold manual orthographic zoom into the starting view before easing the scale.
    cam.zoom = 1;
    frustum = f.size * (f.endSize / f.size) ** k;
    controls.update();
    project();
    if (t === 1) cancelFlight();
  }
  function fit(view = dir, cloud = focusCloud, bounds) {
    dir = view;
    focusCloud = cloud;
    const box = new T.Box3().expandByPoint(new V());
    if (cloud && points) {
      if (!points.geometry.boundingBox) points.geometry.computeBoundingBox();
      if (!points.geometry.boundingBox.isEmpty())
        box.union(points.geometry.boundingBox);
    }
    for (const t of trace) {
      box.expandByPoint(position(t.pivot));
      box.expandByPoint(position(t.end));
    }
    if (end) box.expandByPoint(position(end));
    if (flags.visual) box.expandByObject(original);
    if (target.visible && target.position.length() < L * 2)
      box.expandByPoint(target.position);
    if (bounds) box.union(bounds);
    const center = box.getCenter(new V()),
      sz = box.getSize(new V());
    const span = Math.max(sz.x, sz.y, sz.z, unit * 4);
    const space = (cloud ? 0.67 : 0.81) * (height < 420 ? 1.1 : 1);
    const endSize = Math.max(span * space, (span * 0.78 * height) / width);
    const offset = cam.position.clone().sub(controls.target);
    const dst = new V(...directions[view]).normalize();
    const yaw = Math.atan2(offset.x, -offset.y);
    const angle = Math.atan2(dst.x, -dst.y) - yaw;
    const turn = Math.atan2(Math.sin(angle), Math.cos(angle));
    const start = performance.now();
    flight = {
      start,
      from: controls.target.clone(),
      center,
      yaw,
      turn,
      pitch: Math.atan2(offset.z, Math.hypot(offset.x, offset.y)),
      endPitch: Math.asin(dst.z),
      radius: offset.length(),
      endRadius: Math.max(L, span) * 5,
      size: frustum / cam.zoom,
      endSize,
    };
    if (!framed || reducedMotion()) {
      advanceCamera(start + 400);
      framed = true;
    } else {
      host.classList.add("reframing");
      schedule();
    }
  }
  function build(model, visuals) {
    cancelFlight();
    framed = false;
    clear(assembly);
    clear(floor);
    overlay.replaceChildren();
    setCloud(null);
    L = reach(model);
    unit = L * 0.055;
    const size = 10 ** Math.floor(Math.log10(L / 6));
    const step =
      [1, 2, 5, 10].map((n) => n * size).find((n) => n >= L / 13) || size * 10;
    const grid = new T.GridHelper(step * 44, 44, 0x7596ac, 0x58738f);
    grid.rotation.x = PI / 2;
    grid.position.z = -unit * 0.08;
    grid.material.transparent = true;
    grid.material.opacity = 0.23;
    floor.add(grid);
    const axes = new T.AxesHelper(unit * 2.9);
    floor.add(axes);
    host.querySelector(".armScale").textContent =
      "网格 " + +step.toPrecision(4) + " mm";
    wire = group(assembly);
    original = group(assembly);
    const mount = group(wire);
    mount.scale.setScalar(unit);
    disk(mount, 1.82, 0.23, 0.03, rubber);
    disk(mount, 1.77, 0.23, 0.23, steel);
    disk(mount, 1.65, 0.23, 0.45, porcelain, 1.34);
    disk(mount, 1.34, 0.09, 0.6, accent);
    bolts(mount, 1.54, 0.44, 10);
    const makeVisual = (i) => {
      const g = group(original);
      g.userData.idx = i - 1;
      if (visuals) addShapes(g, visuals.shapes[i] || [], visuals.map);
      return g;
    };
    makeVisual(0);
    rows = model.rows.map((j, i) => {
      const g = group(wire);
      g.userData.idx = i;
      const hub = group(g);
      motor(hub, j.kind);
      const halo = part(hub, new T.TorusGeometry(1.12, 0.035, 8, 64), selected);
      const frameAxes = new T.AxesHelper(unit * 2.2);
      assembly.add(frameAxes);
      const el = document.createElement("button");
      el.textContent = "J" + (i + 1);
      el.dataset.index = i;
      el.title = j.name;
      overlay.append(el);
      const r = unit * (1.07 - (0.45 * i) / Math.max(1, model.rows.length - 1));
      hub.scale.setScalar(r);
      return {
        hub,
        r,
        kind: j.kind,
        halo,
        el,
        frameAxes,
        obj: makeVisual(i + 1),
        in: girder(group(g)),
        out: girder(group(g)),
      };
    });
    tip = girder(group(wire));
    const label = document.createElement("span");
    label.textContent = "TCP";
    overlay.append(label);
    tcp.scale.setScalar(unit);
    target.scale.setScalar(unit * 0.21);
    settings(flags);
  }
  function move(data, matrix, progress) {
    if (progress !== undefined && path.children.length) {
      const g = path.children[1].geometry;
      g.instanceCount = Math.floor(progress * g.attributes.instanceStart.count);
    }
    trace = data;
    end = matrix;
    let prev = new V();
    trace.forEach(({ pivot, axis, end }, i) => {
      const r = rows[i],
        p = position(pivot),
        q = position(end);
      r.in(prev, p, r.r);
      r.out(p, q, r.r * 0.94);
      r.hub.position.copy(p);
      if (r.kind === "P")
        r.hub.position.copy(
          position(pivot).addScaledVector(axis, q.clone().sub(p).dot(axis)),
        );
      else if (
        p.distanceTo(prev) > 2.7 * r.r &&
        Math.abs(axis.dot(p.clone().sub(prev).normalize())) > 0.99
      ) {
        r.hub.position.lerp(
          prev,
          Math.min(0.42, (1.15 * r.r) / prev.distanceTo(p)),
        );
      }
      r.hub.quaternion.setFromUnitVectors(Z, axis);
      r.frameAxes.position.copy(q);
      r.frameAxes.quaternion.setFromRotationMatrix(end);
      r.obj.position.copy(q);
      r.obj.quaternion.setFromRotationMatrix(end);
      prev = q;
    });
    const p = position(matrix);
    tip(prev, p, unit * 0.34);
    tcp.position.copy(p);
    tcp.quaternion.setFromRotationMatrix(matrix);
    schedule();
  }
  function settings(next) {
    flags = next;
    floor.visible = !!flags.grid;
    overlay.hidden = !flags.labels;
    if (wire) wire.visible = !flags.visual;
    if (original) original.visible = !!flags.visual;
    space.visible = !!flags.cloud;
    styleCloud();
    rows.forEach((r, i) => {
      r.frameAxes.visible = !!flags.frames;
      r.halo.visible = i === flags.selected;
      r.el.classList.toggle("on", r.halo.visible);
    });
    schedule();
  }
  function setCloud(sample, slice) {
    clear(space);
    points = null;
    if (!sample) {
      schedule();
      return 0;
    }
    const { xyz, min, max } = sample;
    const positions = [],
      color = [],
      ids = [];
    const c = new T.Color(),
      low = new T.Color(0x5565ed),
      mid = new T.Color(0x2eaad9),
      high = new T.Color(0x5affc5);
    for (let i = 0; i < sample.count; i++) {
      const j = i * 3,
        h = xyz[j + 2];
      if (slice && Math.abs(h - slice.z) > slice.width / 2) continue;
      positions.push(xyz[j], xyz[j + 1], h);
      ids.push(i);
      const t = clamp((h - min[2]) / (max[2] - min[2] || 1), 0, 1);
      c.copy(t < 0.5 ? low : mid).lerp(
        t < 0.5 ? mid : high,
        t < 0.5 ? t * 2 : t * 2 - 1,
      );
      color.push(c.r, c.g, c.b);
    }
    const geometry = new T.BufferGeometry();
    geometry.setAttribute(
      "position",
      new T.Float32BufferAttribute(positions, 3),
    );
    geometry.setAttribute("color", new T.Float32BufferAttribute(color, 3));
    points = new T.Points(
      geometry,
      new T.PointsMaterial({
        size: 2.15,
        vertexColors: true,
        transparent: true,
        depthWrite: false,
        sizeAttenuation: false,
        opacity: flags.opacity,
      }),
    );
    points.userData.ids = ids;
    space.add(points);
    styleCloud();
    schedule();
    return ids.length;
  }
  let start;
  canvas.addEventListener("pointerdown", (e) => {
    start = [e.clientX, e.clientY];
  });
  canvas.addEventListener("click", (e) => {
    if (!start || Math.hypot(e.clientX - start[0], e.clientY - start[1]) > 4)
      return;
    const rect = canvas.getBoundingClientRect(),
      ray = new T.Raycaster();
    ray.setFromCamera(
      new T.Vector2(
        (2 * (e.clientX - rect.left)) / width - 1,
        1 - (2 * (e.clientY - rect.top)) / height,
      ),
      cam,
    );
    if (plane.visible) {
      const v = ray.ray;
      if (Math.abs(v.direction.z) < 0.01) {
        pickXY(null);
        return;
      }
      const p = v.intersectPlane(new T.Plane(Z, -plane.position.z), new V());
      pickXY(p ? [p.x, p.y] : null);
      return;
    }
    const hit = ray
      .intersectObject(flags.visual ? original : wire)
      .find(
        (h) =>
          h.object.visible &&
          h.object.parent.visible &&
          h.object.parent.parent?.visible !== false,
      );
    if (hit) {
      let o = hit.object;
      while (o && o.userData.idx === undefined) o = o.parent;
      if (o?.userData.idx >= 0) select(o.userData.idx);
    } else if (flags.cloud && points) {
      ray.params.Points.threshold = (frustum * 12) / height / cam.zoom;
      const h = ray
        .intersectObject(points)
        .sort((a, b) => a.distanceToRay - b.distanceToRay)[0];
      if (h) pick(points.userData.ids[h.index]);
    }
  });
  return {
    build,
    move,
    trajectory,
    settings,
    fit,
    setCloud,
    picking,
    goal(xyz, xyzw = null, mode = "base", full = false) {
      gripMode = mode;
      goalAxes.visible = full && !!xyzw && mode !== "tool";
      if (xyzw) goalAxes.quaternion.fromArray(xyzw);
      target.visible = !!xyz;
      if (xyz) {
        target.position.set(...xyz);
        plane.position.z = xyz[2];
      }
      schedule();
    },
    destroy() {
      alive = false;
      gizmoControl.destroy();
      observer.disconnect();
      controls.removeEventListener("start", cancelFlight);
      controls.dispose();
      cancelAnimationFrame(request);
      dispose();
    },
  };
}
