import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
const PI = Math.PI,
  tau = 2 * PI;
const mat = (color, metalness = 0.18, roughness = 0.38) =>
  new T.MeshStandardMaterial({ color, metalness, roughness });
const snow = mat(0xe0e4e7, 0.26, 0.31),
  white = mat(0xf7f8fa, 0.19, 0.31),
  iron = mat(0x424850, 0.72, 0.34),
  ink = mat(0x171b20, 0.48, 0.38),
  alu = mat(0xaeb6bb, 0.84, 0.25),
  deep = mat(0x080b0f, 0.18, 0.54),
  orange = mat(0xff5306, 0.24, 0.27),
  copper = mat(0xc5571a, 0.68, 0.31);
const pos = (parent, obj, x, y, z) => {
  parent.add(obj);
  obj.position.set(x, y, z);
  return obj;
};
const group = (p, x = 0, y = 0, z = 0) => pos(p, new T.Group(), x, y, z);
const mesh = (p, g, m, x, y, z) => {
  let q = pos(p, new T.Mesh(g, m), x, y, z);
  q.castShadow = true;
  q.receiveShadow = true;
  return q;
};
function box(p, m, x, y, z, w, h, d, r = 0) {
  return mesh(
    p,
    r ? new RoundedBoxGeometry(w, h, d, 3, r) : new T.BoxGeometry(w, h, d),
    m,
    x,
    y,
    z,
  );
}
function cyl(p, m, x, y, z, r, h, axis = "y", r2 = r, n = 64) {
  let o = mesh(p, new T.CylinderGeometry(r2, r, h, n), m, x, y, z);
  if (axis == "z") o.rotation.x = PI / 2;
  if (axis == "x") o.rotation.z = -PI / 2;
  return o;
}
function ring(p, m, x, y, z, r, t, ax = "y") {
  const q = mesh(p, new T.TorusGeometry(r, t, 12, 72), m, x, y, z);
  if (ax == "y") q.rotation.x = PI / 2;
  if (ax == "x") q.rotation.y = PI / 2;
  return q;
}
function cord(p, m, r, pts) {
  return mesh(
    p,
    new T.TubeGeometry(
      new T.CatmullRomCurve3(pts.map((a) => new T.Vector3(...a))),
      48,
      r,
      12,
      false,
    ),
    m,
    0,
    0,
    0,
  );
}
function orbit(n, fn, offset = 0) {
  for (let i = 0; i < n; i++) {
    const a = (i * tau) / n + offset;
    fn(Math.cos(a), Math.sin(a), a, i);
  }
}
function bolt(p, x, y, z, s, axis = "z") {
  cyl(p, alu, x, y, z, s, 0.46 * s, axis, s, 18);
  cyl(
    p,
    deep,
    x,
    y + (axis == "y" ? 0.24 * s : 0),
    z + (axis == "z" ? 0.24 * s : 0),
    s * 0.56,
    0.035 * s,
    axis,
    s * 0.56,
    6,
  );
}
function shell(p, m, length, r1, r2, depth, offset = 0) {
  const shape = new T.Shape();
  shape.moveTo(-r1, 0);
  shape.absarc(0, 0, r1, PI, 2 * PI, false);
  shape.lineTo(r2, length);
  shape.absarc(0, length, r2, 0, PI, false);
  shape.closePath();
  const bevel = Math.min(0.063, depth * 0.22);
  const g = new T.ExtrudeGeometry(shape, {
    depth: depth - 2 * bevel,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 6,
    curveSegments: 24,
  });
  return mesh(p, g, m, 0, 0, offset - depth / 2 + bevel);
}
function decal(p, str, x, y, z, w, h, color = "#252931") {
  const c = document.createElement("canvas");
  c.width = 720;
  c.height = 160;
  const ctx = c.getContext("2d");
  ctx.fillStyle = color;
  ctx.textAlign = "center";
  ctx.font = "bold 124px Arial";
  ctx.fillText(str, 360, 123, 700);
  const map = new T.CanvasTexture(c);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  const m = new T.MeshBasicMaterial({
    map,
    transparent: true,
    depthWrite: false,
  });
  let o = mesh(p, new T.PlaneGeometry(w, h), m, x, y, z);
  o.castShadow = false;
  return o;
}
function flange(p, r, detail = true) {
  const g = group(p);
  g.scale.setScalar(r);
  for (const [m, z, rad, h] of [
    [ink, 0, 1, 0.16],
    [alu, 0.105, 0.91, 0.064],
    [iron, 0.16, 0.86, 0.07],
    [deep, 0.2, 0.68, 0.045],
    [orange, 0.246, 0.61, 0.08],
    [orange, 0.303, 0.56, 0.043],
  ]) {
    cyl(g, m, 0, 0, z, rad, h, "z");
  }
  ring(g, iron, 0, 0, 0.2, 0.84, 0.02, "z");
  orbit(10, (a, b) => bolt(g, a * 0.765, b * 0.765, 0.202, 0.054));
  if (detail) {
    cyl(g, ink, 0, 0, 0.34, 0.38, 0.072, "z");
    cyl(g, iron, 0, 0, 0.383, 0.31, 0.04, "z");
    ring(g, alu, 0, 0, 0.406, 0.29, 0.01, "z");
    for (let i = -1; i < 2; i++)
      box(g, white, i * 0.105, 0, 0.407, 0.05, 0.25, 0.01).rotation.z = -0.35;
  }
  return g;
}
function plinth(p) {
  for (const [m, y, r, h, t = r] of [
    [deep, 0.045, 0.81, 0.09],
    [iron, 0.122, 0.825, 0.08],
    [alu, 0.18, 0.79, 0.045],
    [ink, 0.235, 0.705, 0.085],
    [snow, 0.399, 0.704, 0.25, 0.623],
    [white, 0.543, 0.624, 0.042, 0.597],
    [deep, 0.586, 0.56, 0.061],
    [orange, 0.64, 0.566, 0.058],
    [ink, 0.72, 0.56, 0.105],
    [iron, 0.795, 0.535, 0.05],
  ]) {
    cyl(p, m, 0, y, 0, r, h, "y", t);
  }
  orbit(12, (c, s) => bolt(p, c * 0.744, 0.215, s * 0.744, 0.037, "y"));
  orbit(24, (c, s, a, i) => {
    if (i < 5 || i > 17) return;
    box(
      p,
      iron,
      c * 0.679,
      0.345,
      s * 0.679,
      0.033,
      0.073,
      0.022,
      0.006,
    ).rotation.y = -a;
  });
  box(p, ink, 0, 0.389, 0.679, 0.324, 0.125, 0.061, 0.019);
  box(p, orange, -0.06, 0.393, 0.714, 0.132, 0.027, 0.018);
}
export function robot(scene) {
  const base = group(scene, 0.84, 0, 0);
  plinth(base);
  const swivel = group(base, 0, 0.78, 0);
  box(swivel, snow, 0, 0.23, 0, 0.99, 0.58, 0.835, 0.13);
  cyl(swivel, snow, 0, 0.398, 0, 0.49, 0.808, "z");
  cyl(swivel, iron, 0, 0.4, 0, 0.407, 0.95, "z");
  const a = group(swivel, 0, 0.4, 0);
  const upper = group(a);
  shell(upper, white, 1.86, 0.373, 0.311, 0.645);
  shell(upper, alu, 1.86, 0.328, 0.257, 0.04, -0.34);
  // Exposed rear service lines and panel seams.
  for (const z of [-0.18, -0.047])
    cord(upper, ink, 0.05, [
      [0.12, -0.15, z],
      [0.55, 0.12, z],
      [0.51, 1.2, z],
      [0.5, 1.82, z],
      [0.15, 2.07, z],
    ]);
  box(upper, iron, 0.409, 0.81, 0.025, 0.092, 0.18, 0.49, 0.028);
  box(upper, snow, 0, 0.91, 0.294, 0.66, 1.048, 0.108, 0.065);
  box(upper, ink, 0.02, 0.905, 0.351, 0.435, 0.79, 0.018, 0.05);
  for (let i = 0; i < 9; i++)
    box(upper, iron, 0.02, 0.61 + 0.073 * i, 0.365, 0.358, 0.033, 0.022, 0.01);
  for (let i of [-1, 1])
    for (let j of [-1, 1])
      bolt(upper, i * 0.264, 0.907 + j * 0.433, 0.35, 0.023);
  const armCap = group(a, 0, 0, 0.49);
  flange(armCap, 0.404);
  const elbow = group(a, 0, 1.86, 0);
  const fore = group(elbow);
  const L = 2.53;
  shell(fore, white, 1.96, 0.335, 0.24, 0.638);
  cyl(fore, iron, 0, 0, 0, 0.37, 0.815, "z");
  const elbowCap = group(elbow, 0, 0, 0.415);
  flange(elbowCap, 0.365);
  for (let i of [-1, 1])
    for (let j of [0.54, 1.71])
      bolt(fore, i * (0.25 - 0.045 * j), j, 0.323, 0.021);
  decal(fore, "RV–06", 0, 0.934, 0.323, 0.62, 0.165).rotation.z = -PI / 2;
  for (let j = 0; j < 3; j++)
    box(
      fore,
      j === 0 ? orange : ink,
      0,
      1.387 + 0.073 * j,
      0.323,
      0.2,
      0.042,
      0.011,
    ).rotation.z = -0.27;
  for (let j = 0; j < 5; j++)
    box(fore, iron, -0.267, 1.66 + j * 0.049, 0.019, 0.026, 0.023, 0.31, 0.009);
  for (let j = 0; j < 2; j++)
    cord(fore, j ? ink : iron, j ? 0.048 : 0.061, [
      [0.01, -0.28, -0.32],
      [-0.475, 0.05, -0.25],
      [-0.464, 0.64, -0.236],
      [-0.395, 1.52, -0.24],
      [-0.29, 1.94, -0.263],
      [-0.127, 2.12, -0.263],
    ]);
  for (const i of [0.5, 1.45])
    box(fore, ink, -0.397, i, -0.204, 0.174, 0.112, 0.269, 0.03);
  cord(fore, ink, 0.046, [
    [-0.09, -0.22, -0.32],
    [0.423, 0.05, -0.255],
    [0.58, 0.7, -0.24],
    [0.511, 1.39, -0.18],
    [0.32, 1.86, -0.12],
    [0.246, 2.13, -0.03],
  ]);
  for (let y of [0.56, 1.81])
    box(fore, iron, 0.333, y, -0.119, 0.146, 0.14, 0.24, 0.026);
  box(fore, orange, 0.36, 1.79, -0.118, 0.151, 0.071, 0.248, 0.015);
  // J4 rotates the wrist assembly about the longitudinal forearm axis.
  cyl(fore, iron, 0, 2.15, 0, 0.317, 0.18);
  ring(fore, orange, 0, 2.234, 0, 0.303, 0.02);
  const roll = group(fore, 0, L, 0);
  cyl(roll, alu, 0, -0.235, 0, 0.29, 0.105);
  cyl(roll, white, 0, -0.114, 0, 0.305, 0.205);
  box(roll, orange, 0, -0.12, 0.305, 0.064, 0.164, 0.018);
  const wrist = group(roll);
  const hand = group(wrist);
  cyl(hand, ink, 0, 0, 0, 0.283, 0.72, "z");
  const cap = group(wrist, 0, 0, 0.371);
  flange(cap, 0.25, false);
  for (let i of [-1, 1])
    shell(hand, snow, 0.438, 0.204, 0.176, 0.173, i * 0.185);
  for (const [m, y, r, h] of [
    [iron, 0.475, 0.26, 0.179],
    [deep, 0.577, 0.27, 0.039],
    [orange, 0.626, 0.264, 0.068],
    [alu, 0.693, 0.238, 0.074],
    [iron, 0.752, 0.218, 0.045],
    [deep, 0.809, 0.233, 0.084],
  ])
    cyl(hand, m, 0, y, 0, r, h);
  const tool = group(hand, 0, 0.91, 0);
  box(tool, iron, 0, 0, 0, 0.677, 0.266, 0.38, 0.045);
  box(tool, ink, 0, 0.14, 0, 0.635, 0.105, 0.37, 0.022);
  box(tool, alu, 0, 0.204, 0, 0.61, 0.06, 0.304, 0.015);
  box(tool, orange, 0, -0.007, 0.197, 0.33, 0.105, 0.024, 0.014);
  const fingers = [];
  for (let i of [-1, 1]) {
    bolt(tool, i * 0.269, 0, 0.19, 0.032);
    const jaw = group(tool, 0, 0.225, 0);
    fingers.push(jaw);
    box(jaw, ink, 0, 0.073, 0, 0.196, 0.169, 0.276, 0.025);
    box(jaw, iron, i * 0.022, 0.264, 0, 0.111, 0.283, 0.2, 0.014);
    box(jaw, ink, -i * 0.004, 0.446, 0, 0.143, 0.186, 0.192, 0.011);
    box(jaw, alu, -i * 0.083, 0.455, 0, 0.02, 0.153, 0.195);
    for (let k = 0; k < 4; k++)
      box(jaw, ink, -i * 0.097, 0.406 + k * 0.033, 0, 0.013, 0.013, 0.184);
    bolt(jaw, 0, 0.063, 0.139, 0.026);
    bolt(jaw, i * 0.021, 0.197, 0.101, 0.024);
  }
  const pins = [
    group(tool, 0, 0.31, 0.1),
    group(elbowCap, 0, 0, 0.151),
    group(armCap, 0, 0, 0.2),
  ];
  const tcp = group(tool, 0, 0.675, 0);
  const axes = [swivel, a, elbow, roll, wrist, tool];
  function articulate(q) {
    axes.forEach(
      (node, j) =>
        (node.rotation[[1, 2, 4].includes(j) ? "z" : "y"] = (q[j] * PI) / 180),
    );
  }
  function pose(t, s) {
    roll.rotation.y = 0.49 * Math.sin(t * 1.1);
    tool.rotation.y = 0.77 * Math.sin(t * 0.91);
    swivel.rotation.y = -0.015 + 0.18 * Math.sin(t * 0.83);
    a.rotation.z = -0.52 + 0.16 * Math.sin(t * 0.95);
    elbow.rotation.z = 1.37 - a.rotation.z + 0.113 * Math.sin(t * 1.31);
    wrist.rotation.z =
      2.58 - 1.37 - 0.113 * Math.sin(t * 1.31) + 0.13 * Math.sin(t * 1.55);
    fingers.forEach(
      (jaw, i) =>
        (jaw.position.x =
          (i ? 1 : -1) * (0.223 + 0.075 * Math.sin(2.1 * t) + 0.085 * s)),
    );
    swivel.position.y = 0.78 + s * 0.4;
    armCap.position.z = 0.49 + s * 0.55;
    elbowCap.position.z = 0.415 + s * 0.71;
    cap.position.z = 0.371 + s * 0.45;
    tool.position.y = 0.91 + s * 0.38;
  }
  pose(0, 0);
  for (const [i, obj] of [base, swivel, elbow, wrist, tool].entries())
    obj.userData.section = i;
  const anchors = [
    group(base, 0, 0.42, 0.675),
    pins[2],
    pins[1],
    group(cap, 0, 0, 0.086),
    pins[0],
  ];
  return {
    base,
    axes,
    tcp,
    articulate,
    pose,
    anchors,
    swivel,
    a,
    elbow,
    wrist,
    tool,
    armCap,
    elbowCap,
    cap,
    upper,
    fore,
    hand,
  };
}
function shadow(scene, x, z, w, d, alpha) {
  const cvs = document.createElement("canvas");
  cvs.width = cvs.height = 256;
  let ctx = cvs.getContext("2d"),
    g = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
  g.addColorStop(0, "rgba(13,21,32," + alpha + ")");
  g.addColorStop(0.55, "rgba(42,53,65," + alpha * 0.5 + ")");
  g.addColorStop(1, "rgba(26,39,62,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  const s = mesh(
    scene,
    new T.PlaneGeometry(w, d),
    new T.MeshBasicMaterial({
      map: new T.CanvasTexture(cvs),
      transparent: true,
      depthWrite: false,
    }),
    x,
    0.003,
    z,
  );
  s.rotation.x = -PI / 2;
  s.castShadow = false;
  return s;
}
export function studio(canvas, preserve = false) {
  const render = new T.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    preserveDrawingBuffer: preserve,
  });
  render.toneMapping = T.NeutralToneMapping;
  render.toneMappingExposure = 1.02;
  const scene = new T.Scene(),
    cam = new T.OrthographicCamera(-3, 3, 2.25, -2.25, 0.01, 100);
  const gen = new T.PMREMGenerator(render),
    room = new RoomEnvironment();
  const target = gen.fromScene(room, 0.04);
  scene.environment = target.texture;
  scene.environmentIntensity = 0.77;
  room.dispose();
  gen.dispose();
  const light = new T.DirectionalLight(0xfff4e8, 1.67);
  light.position.set(-3, 7, 4);
  scene.add(light);
  const rim = new T.DirectionalLight(0xcee2ff, 2.25);
  rim.position.set(1, 4, -5);
  scene.add(rim);
  scene.add(new T.HemisphereLight(0xf7faff, 0x9ca3b2, 0.39));
  function dispose() {
    const used = new Set();
    scene.traverse((o) => {
      if (o.geometry) used.add(o.geometry);
      if (o.material) {
        used.add(o.material);
        if (o.material.map) used.add(o.material.map);
      }
    });
    used.forEach((x) => x.dispose());
    target.dispose();
    render.dispose();
  }
  return { render, scene, cam, dispose };
}
export {
  mat,
  snow,
  white,
  iron,
  ink,
  alu,
  deep,
  orange,
  copper,
  group,
  mesh,
  box,
  cyl,
  ring,
  cord,
  orbit,
  bolt,
  decal,
  shadow,
  flange,
};
// The index illustrations use the same studio materials as the interactive arm.
export function artifact(i, canvas) {
  const { render, scene, cam, dispose } = studio(canvas, true),
    p = group(scene);
  render.setSize(600, 500, false);
  let d = 3.55;
  cam.position.set(4.7, 4.3, 8);
  cam.lookAt(0, 0, 0);
  function gear(g, r, n, finish) {
    let s = new T.Shape();
    for (let k = 0; k < n; k++)
      for (const [q, l] of [
        [0, 0.835],
        [0.12, 0.835],
        [0.24, 1],
        [0.58, 1],
        [0.7, 0.835],
      ]) {
        const a = (tau * (k + q)) / n;
        s[k || q ? "lineTo" : "moveTo"](
          l * r * Math.cos(a),
          l * r * Math.sin(a),
        );
      }
    s.closePath();
    let hole = new T.Path();
    hole.absarc(0, 0, 0.31 * r, 0, tau);
    s.holes.push(hole);
    orbit(6, (x, y) => {
      let h = new T.Path();
      h.absarc(0.58 * r * x, 0.58 * r * y, 0.108 * r, 0, tau);
      s.holes.push(h);
    });
    mesh(
      g,
      new T.ExtrudeGeometry(s, {
        depth: 0.3,
        bevelSize: 0.019,
        bevelThickness: 0.017,
        bevelSegments: 3,
      }),
      finish,
      0,
      0,
      -0.15,
    );
    for (let w of [0.36, 0.75]) ring(g, iron, 0, 0, 0.172, r * w, 0.014, "z");
    ring(g, finish, 0, 0, 0.186, 0.356 * r, 0.05, "z");
  }
  if (i === 0) {
    p.rotation.set(-0.57, 0.08, 0.21);
    gear(group(p, -0.44, 0.1, -0.12), 1.27, 18, alu);
    const q = group(p, 1.05, -0.53, 0.08);
    gear(q, 0.71, 10, orange);
    q.rotation.z = 0.1;
  } else if (i === 1) {
    p.rotation.set(-0.23, -1.18, 0.02);
    for (const [z, r, h, m] of [
      [-0.79, 0.76, 1.12, iron],
      [-1.37, 0.7, 0.07, ink],
      [-0.47, 0.77, 0.08, orange],
      [-0.17, 0.87, 0.19, alu],
      [0.13, 0.63, 0.51, ink],
      [0.52, 0.78, 0.095, iron],
      [0.64, 0.83, 0.12, snow],
      [0.75, 0.59, 0.1, iron],
      [0.81, 0.45, 0.04, orange],
      [0.9, 0.31, 0.2, alu],
      [1.26, 0.19, 0.71, alu],
      [1.615, 0.08, 0.01, ink],
    ])
      cyl(p, m, 0, 0, z, r, h, "z");
    orbit(12, (x, y, a) => {
      for (let j = 0; j < 7; j++)
        ring(
          p,
          copper,
          x * 0.61,
          y * 0.61,
          0.022 + j * 0.066,
          0.175,
          0.04,
          "z",
        );
      bolt(p, x * 0.68, y * 0.68, 0.7, 0.048);
      box(
        p,
        ink,
        x * 0.753,
        y * 0.753,
        -0.927,
        0.072,
        0.09,
        0.74,
        0.02,
      ).rotation.z = a;
    });
    for (let i = 0; i < 3; i++)
      cord(p, i === 1 ? orange : ink, 0.042, [
        [0, 0, -1.36],
        [0.1, 0.3, -1.61],
        [0.5, 0.51 + i * 0.12, -1.56],
        [0.84, 0.61 + i * 0.12, -1.36],
      ]);
    d = 3.2;
  } else if (i === 2) {
    for (let [y, r, h, m] of [
      [-0.87, 1, 0.2, iron],
      [-0.65, 0.927, 0.26, white],
      [-0.46, 0.962, 0.09, alu],
      [-0.36, 0.941, 0.11, orange],
      [0.11, 0.91, 0.85, mat(0x101c2c, 0.46, 0.15)],
      [0.59, 0.94, 0.13, iron],
      [0.716, 0.922, 0.12, snow],
      [0.807, 0.846, 0.08, white],
      [0.858, 0.61, 0.021, alu],
      [0.873, 0.54, 0.03, ink],
    ])
      cyl(p, m, 0, y, 0, r, h);
    orbit(14, (x, y) => bolt(p, 0.75 * x, 0.865, 0.75 * y, 0.034, "y"));
    for (let j = 0; j < 3; j++)
      box(p, orange, 0.05 * (j - 1), 0.9, (j - 1) * 0.136, 0.47, 0.025, 0.064);
    for (let j = -3; j < 4; j++)
      box(p, iron, j * 0.109, -0.616, 0.916, 0.05, 0.142, 0.031);
    ring(p, alu, 0, -0.2, 0, 0.911, 0.009);
    d = 3.25;
  } else if (i === 3) {
    let g = group(p);
    g.rotation.set(-0.28, -0.09, 0);
    box(g, iron, 0, 0, -0.09, 2.91, 1.97, 1.1, 0.15);
    box(g, white, 0, 0, 0.43, 2.89, 1.96, 0.27, 0.1);
    box(g, ink, -0.27, 0, 0.575, 2.06, 1.61, 0.12, 0.07);
    const grid = mat(0x37434c);
    for (let i = -4; i <= 4; i++)
      box(g, grid, -0.27 + i * 0.211, 0, 0.64, 0.009, 1.42, 0.006);
    for (let i = -3; i <= 3; i++)
      box(g, grid, -0.27, i * 0.207, 0.64, 1.91, 0.009, 0.006);
    const pts = Array.from({ length: 61 }, (_, i) => [
      -1.19 + i * 0.031,
      i < 8
        ? -0.44
        : 0.26 - 0.69 * Math.cos((i - 8) * 0.28) * Math.exp(-(i - 8) * 0.069),
      0.664,
    ]);
    cord(g, orange, 0.039, pts);
    for (let y of [-0.6, -0.2, 0.2, 0.6]) {
      cyl(g, iron, 1.07, y, 0.62, 0.163, 0.137, "z");
      cyl(g, y > 0.3 ? orange : alu, 1.07, y, 0.72, 0.138, 0.094, "z");
    }
  } else if (i === 4) {
    for (let j = 0; j < 3; j++) {
      const g = group(p, 0, (j - 1) * 0.69, 0);
      box(g, j === 1 ? orange : iron, 0, 0, 0, 2.28, 0.24, 1.92, 0.095);
      box(g, snow, 0, 0.14, 0, 2.24, 0.09, 1.88, 0.035);
      for (let x of [-0.97, 0.97])
        for (let z of [-0.79, 0.79]) bolt(g, x, 0.19, z, 0.066, "y");
      for (let i = 0; i < 5; i++)
        box(g, ink, -0.85 + i * 0.161, 0, 0.958, 0.093, 0.11, 0.048);
      box(g, ink, 0.04, 0.227, 0, 1.08, 0.21, 0.94, 0.065);
      for (let x of [-1, 0, 1])
        box(g, orange, x * 0.17, 0.343, 0, 0.088, 0.017, 0.46).rotation.y =
          -0.31;
    }
  } else if (i === 5) {
    p.rotation.y = 0.25;
    box(p, iron, 0, -0.59, 0, 2.54, 0.18, 2.54, 0.055);
    for (let i = -2; i <= 2; i++)
      for (let j = -2; j <= 2; j++) {
        const h =
          (i === -1 && j >= -1 && j < 2) || (i === 1 && j <= 0) ? 0.97 : 0.145;
        box(
          p,
          h > 0.5 ? iron : snow,
          i * 0.5,
          -0.506 + h / 2,
          j * 0.5,
          0.484,
          h,
          0.484,
          0.023,
        );
      }
    const path = [
      [-2, 2],
      [0, 2],
      [0, 1],
      [0, 0],
      [0, -1],
      [0, -2],
      [-1, -2],
      [-2, -2],
    ];
    cord(
      p,
      orange,
      0.058,
      path.map(([x, z]) => [x * 0.5, -0.26, z * 0.5]),
    );
    for (let [x, z] of [path[0], path.at(-1)])
      cyl(p, orange, x * 0.5, -0.19, z * 0.5, 0.136, 0.24);
    p.rotation.x = 0.26;
  } else if (i === 6) {
    const ball = new T.SphereGeometry(0.135, 22, 16);
    for (let i = -1; i <= 1; i++)
      for (let j = -1; j <= 1; j++)
        for (let k = -1; k <= 1; k++) {
          mesh(
            p,
            ball,
            i + j + k === 1 || k + j === -2 ? orange : iron,
            i * 0.885,
            j * 0.885,
            k * 0.885,
          );
          if (i < 1)
            cyl(
              p,
              alu,
              (i + 0.5) * 0.885,
              j * 0.885,
              k * 0.885,
              0.024,
              0.87,
              "x",
            );
          if (j < 1)
            cyl(p, alu, i * 0.885, (j + 0.5) * 0.885, k * 0.885, 0.024, 0.87);
          if (k < 1)
            cyl(
              p,
              alu,
              i * 0.885,
              j * 0.885,
              (k + 0.5) * 0.885,
              0.024,
              0.87,
              "z",
            );
        }
  } else if (i === 7) {
    p.rotation.y = 0.28;
    box(p, iron, 0, -0.246, 0, 1.82, 0.53, 2.15, 0.16);
    box(p, orange, 0, 0.02, 0, 1.855, 0.16, 2.21, 0.07);
    box(p, white, 0, 0.238, 0, 1.86, 0.36, 2.18, 0.134);
    for (let x of [-1, 1])
      for (let z of [-0.69, 0.69]) {
        cyl(p, ink, x, -0.41, z, 0.419, 0.257, "x");
        cyl(p, alu, x * 1.132, -0.41, z, 0.279, 0.026, "x");
        cyl(p, iron, x * 1.15, -0.41, z, 0.144, 0.03, "x");
      }
    cyl(p, iron, 0, 0.57, 0, 0.53, 0.32);
    cyl(p, white, 0, 0.8, 0, 0.55, 0.16);
    box(p, ink, 0, 0.213, 1.095, 1.23, 0.237, 0.066, 0.04);
    for (let x of [-0.451, 0.451])
      cyl(p, alu, x, 0.219, 1.136, 0.09, 0.02, "z");
  } else if (i === 9) {
    render.setSize(1440, 1080, false);
    d = 5.18;
    cam.position.set(6.5, 6.0, 11);
    cam.lookAt(0, 1.88, 0);
    mobilePlatform(p);
  } else {
    robot(scene);
    shadow(scene, 0.84, 0, 2.7, 2.7, 0.68);
    shadow(scene, 1.66, -0.21, 4.6, 3.2, 0.24);
    shadow(scene, -0.62, -0.07, 4, 2.38, 0.1);
    render.setSize(1450, 1000, false);
    cam.position.set(
      12 * Math.sin(0.41) * Math.cos(0.32),
      1.82 + 12 * Math.sin(0.32),
      12 * Math.cos(0.41) * Math.cos(0.32),
    );
    cam.lookAt(0, 1.82, 0);
    d = 4.78;
  }
  const aspect = canvas.width / canvas.height;
  Object.assign(cam, {
    left: (-d * aspect) / 2,
    right: (d * aspect) / 2,
    top: d / 2,
    bottom: -d / 2,
  });
  cam.updateProjectionMatrix();
  render.render(scene, cam);
  let url = canvas.toDataURL("image/webp", 0.96);
  dispose();
  return url;
}

export function mobilePlatform(p) {
  const rover = group(p, 0, 0, 0),
    body = group(rover, 0, 0, 0),
    wheels = [];
  box(body, iron, 0, 0.53, 0, 3.61, 0.56, 2.05, 0.19);
  box(body, orange, 0, 0.82, 0, 3.74, 0.15, 2.12, 0.07);
  box(body, white, 0, 1.038, 0, 3.73, 0.4, 2.14, 0.125);
  box(body, ink, 0, 1.244, 0, 3.4, 0.062, 1.88, 0.03);
  box(body, alu, 0, 1.284, 0, 3.31, 0.039, 1.79, 0.019);
  for (let j = -6; j <= 6; j++)
    for (let h of [-1, 1]) bolt(body, j * 0.243, 1.303, 0.8 * h, 0.03, "y");
  for (let x of [-1.24, 1.24])
    for (let sign of [-1, 1]) {
      let tire = group(body, x, 0.474, sign * 1.12);
      wheels.push(tire);
      if (sign < 0) tire.rotation.y = PI;
      cyl(tire, deep, 0, 0, 0, 0.444, 0.42, "z");
      orbit(
        30,
        (a, b, r) =>
          (box(
            tire,
            ink,
            0.454 * a,
            0.454 * b,
            0,
            0.055,
            0.079,
            0.405,
            0.012,
          ).rotation.z = r),
      );
      cyl(tire, iron, 0, 0, 0.202, 0.349, 0.055, "z");
      ring(tire, alu, 0, 0, 0.232, 0.32, 0.019, "z");
      cyl(tire, ink, 0, 0, 0.236, 0.27, 0.032, "z");
      orbit(8, (a, b) => bolt(tire, 0.21 * a, 0.21 * b, 0.255, 0.027));
      cyl(tire, orange, 0, 0, 0.263, 0.128, 0.034, "z");
      cyl(tire, iron, 0, 0, 0.29, 0.085, 0.034, "z");
    }
  box(body, deep, 0, 1.04, 1.07, 1.06, 0.24, 0.056, 0.028);
  for (let x of [-0.39, 0.39]) {
    cyl(body, alu, x, 1.04, 1.12, 0.088, 0.05, "z");
    cyl(body, ink, x, 1.04, 1.15, 0.063, 0.023, "z");
  }
  decal(body, "RV    /    08", 0, 1.04, 1.101, 0.49, 0.112, "#d4e1f4");
  for (let j = -6; j <= 6; j++)
    box(body, ink, j * 0.089, 0.496, 1.025, 0.046, 0.259, 0.027, 0.006);
  for (let j = -5; j <= 5; j++)
    box(body, iron, 1.864, 1.02, j * 0.11, 0.019, 0.195, 0.05, 0.005);
  const mount = group(body, -0.97, 1.31, -0.12);
  mount.scale.setScalar(0.712);
  const manipulator = robot(mount);
  const lidar = group(body, 1.13, 1.305, 0.35);
  for (let [m, y, r, h] of [
    [iron, 0.06, 0.37, 0.12],
    [white, 0.19, 0.332, 0.16],
    [deep, 0.38, 0.314, 0.23],
    [orange, 0.5, 0.317, 0.046],
    [white, 0.549, 0.309, 0.065],
    [ink, 0.59, 0.237, 0.032],
  ])
    cyl(lidar, m, 0, y, 0, r, h);
  box(body, ink, 1.15, 2.24, -0.54, 0.195, 1.87, 0.18, 0.048);
  for (let i = 0; i < 4; i++)
    box(body, alu, 1.15, 1.5 + i * 0.39, -0.54, 0.213, 0.041, 0.195, 0.01);
  const head = group(body, 1.15, 3.28, -0.54);
  head.rotation.y = 0.19;
  box(head, snow, 0, 0, 0, 1.45, 0.43, 0.37, 0.115);
  box(head, ink, 0, 0, 0.175, 1.366, 0.356, 0.094, 0.046);
  for (let x of [-0.497, 0, 0.497]) {
    cyl(head, iron, x, 0, 0.227, 0.132, 0.041, "z");
    cyl(head, deep, x, 0, 0.255, 0.102, 0.024, "z");
    cyl(head, mat(0x354665, 0.48, 0.15), x, 0, 0.27, 0.072, 0.01, "z");
    cyl(head, white, x - 0.02, 0.023, 0.281, 0.016, 0.01, "z");
  }
  box(head, orange, 0.253, 0, 0.226, 0.089, 0.032, 0.013);
  box(body, iron, 0.159, 1.456, 0.455, 0.83, 0.304, 0.67, 0.04);
  for (let j = -4; j <= 4; j++)
    box(body, ink, 0.159 + 0.087 * j, 1.625, 0.455, 0.045, 0.088, 0.607, 0.011);
  for (let j = -2; j <= 2; j++)
    box(
      body,
      j === 2 ? orange : alu,
      0.159 + 0.14 * j,
      1.46,
      0.794,
      0.102,
      0.068,
      0.028,
    );
  cord(body, ink, 0.027, [
    [0.31, 1.62, 0.13],
    [0.47, 1.93, -0.26],
    [1.15, 1.9, -0.57],
    [1.04, 2.61, -0.57],
    [1.15, 3.18, -0.6],
  ]);

  return {
    arm: manipulator,
    wheels,
    anchors: [
      group(head, 0, 0, 0.3),
      group(lidar, 0, 0.43, 0.31),
      group(body, 1.24, 0.47, 1.419),
      group(body, 0.159, 1.6, 0.795),
      group(body, 0.7, 0.77, 1.05),
    ],
  };
}
