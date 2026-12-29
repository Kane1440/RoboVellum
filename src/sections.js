import * as T from "three";
import {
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
  orbit,
  bolt,
} from "./machine.js";
const { PI, cos, sin } = Math,
  tau = 2 * PI;
const steel = mat(0x8997a5, 0.82, 0.28),
  silver = mat(0xc7d1d6, 0.67, 0.28),
  brass = mat(0xda8136, 0.63, 0.3),
  carbon = mat(0x303941, 0.62, 0.34);
function disc(p, m, r, z, h) {
  return cyl(p, m, 0, 0, z, r, h, "z", r, 100);
}
function sleeve(p, m, r, hole, z, d, arc = tau, alpha = 0) {
  const s = new T.Shape();
  s.absarc(0, 0, r, alpha, alpha + arc, false);
  if (arc === tau) {
    const path = new T.Path();
    path.absarc(0, 0, hole, 0, tau, true);
    s.holes.push(path);
  } else {
    s.absarc(0, 0, hole, alpha + arc, alpha, true);
    s.closePath();
  }
  return mesh(
    p,
    new T.ExtrudeGeometry(s, {
      depth: d,
      bevelThickness: 0.007,
      bevelSize: 0.007,
      bevelSegments: 2,
      curveSegments: 64,
    }),
    m,
    0,
    0,
    z - d / 2,
  );
}
function gear(p, m, r, n, z, d, offset = 0) {
  const shape = new T.Shape(),
    h = 0.048;
  for (let i = 0; i < n; i++)
    for (const [pos, dh] of [
      [-0.5, -1.1],
      [-0.32, -1.1],
      [-0.17, 1],
      [0.17, 1],
      [0.32, -1.1],
    ]) {
      const a = offset + ((i + pos) * tau) / n;
      shape[!i && pos === -0.5 ? "moveTo" : "lineTo"](
        (r + h * dh) * cos(a),
        (r + h * dh) * sin(a),
      );
    }
  const cut = new T.Path();
  cut.absarc(0, 0, 0.13, 0, tau, true);
  shape.holes.push(cut);
  return mesh(
    p,
    new T.ExtrudeGeometry(shape, {
      depth: d,
      bevelThickness: 0.007,
      bevelSize: 0.006,
      bevelSegments: 2,
      curveSegments: 20,
    }),
    m,
    0,
    0,
    z - d / 2,
  );
}
function fasteners(p, r, z, n, s = 0.042) {
  orbit(n, (x, y) => bolt(p, r * x, r * y, z, s));
}
function cover(p, r, d) {
  const start = PI * 0.31,
    arc = 1.35 * PI;
  sleeve(p, white, r, r - 0.112, -0.03, d, arc, start);
  sleeve(p, orange, r + 0.005, r - 0.118, d / 2 - 0.139, 0.066, arc, start);
  sleeve(p, iron, r + 0.003, r - 0.114, -d * 0.38, 0.08, arc, start);
  sleeve(p, steel, r, r - 0.112, d / 2 - 0.02, 0.036, arc, start);
  for (let i = 0; i < 9; i++) {
    const a = start + 0.09 + ((arc - 0.18) * i) / 8;
    bolt(p, (r - 0.057) * cos(a), (r - 0.057) * sin(a), d / 2, 0.033);
  }
}
export function section(scene, index) {
  const root = group(scene),
    rear = group(root),
    core = group(root),
    front = group(root);
  const pins = [];
  const pin = (p, ...xyz) => pins.push(group(p, ...xyz));
  let animate;
  if (index === 2) {
    cover(rear, 1.58, 0.93);
    disc(rear, ink, 1.445, -0.438, 0.09);
    sleeve(core, steel, 1.445, 1.344, 0, 0.55);
    orbit(
      54,
      (x, y, a) =>
        (box(
          core,
          silver,
          1.328 * x,
          1.328 * y,
          0,
          0.075,
          0.064,
          0.531,
          0.008,
        ).rotation.z = a),
    );
    const carrier = group(core),
      sun = group(core),
      planets = [];
    disc(carrier, iron, 1.24, -0.305, 0.08);
    gear(sun, brass, 0.45, 18, 0, 0.42);
    disc(sun, ink, 0.19, 0.212, 0.04);
    disc(sun, steel, 0.116, 0.243, 0.08);
    box(sun, orange, 0, 0.072, 0.291, 0.055, 0.065, 0.012);
    orbit(3, (x, y, a) => {
      const g = group(carrier, 0.9 * x, 0.9 * y, 0);
      planets.push(g);
      gear(g, silver, 0.45, 18, 0, 0.425, PI / 18);
      disc(g, iron, 0.192, 0.211, 0.043);
      ring(g, ink, 0, 0, 0.239, 0.133, 0.014, "z");
      disc(g, alu, 0.105, 0.244, 0.067);
      fasteners(g, 0.312, 0.217, 6, 0.031);
      const bridge = group(front);
      bridge.rotation.z = a;
      box(bridge, carbon, 0.58, 0, 0.355, 0.93, 0.156, 0.088, 0.045);
      cyl(bridge, steel, 0.9, 0, 0.364, 0.134, 0.108, "z");
      bolt(bridge, 0.9, 0, 0.435, 0.062);
    });
    sleeve(front, steel, 0.306, 0.201, 0.361, 0.12);
    fasteners(front, 0.25, 0.426, 6, 0.027);
    pin(core, -1.08, 0.89, 0.284);
    pin(carrier, 0.9, 0.29, 0.23);
    pin(sun, 0, 0, 0.298);
    animate = (a, v, s) => {
      sun.rotation.z = a;
      carrier.rotation.z = front.rotation.z = a / 4;
      for (const g of planets) g.rotation.z = (-3 * a) / 4;
    };
  } else if (index === 1) {
    cover(rear, 1.5, 1.64);
    disc(rear, ink, 1.375, -0.83, 0.163);
    sleeve(core, iron, 1.34, 1.208, -0.06, 1.195);
    for (let i = 0; i < 12; i++) {
      const angle = (i * PI) / 6,
        g = group(core);
      g.rotation.z = angle;
      box(g, steel, 1.04, 0, -0.023, 0.48, 0.13, 1.12, 0.01);
      for (let j = 0; j < 8; j++) {
        const z = group(g, 0.862 + j * 0.049, 0, 0);
        box(z, j % 2 ? copper : brass, 0, 0, 0, 0.045, 0.329, 1.223, 0.022);
      }
      box(g, silver, 0.809, 0, 0, 0.055, 0.373, 1.085, 0.013);
    }
    const rotor = group(core);
    disc(rotor, deep, 0.693, 0, 1.085);
    orbit(8, (x, y, a, i) =>
      sleeve(rotor, i % 2 ? steel : alu, 0.754, 0.699, 0, 1.045, 0.73, a),
    );
    disc(rotor, iron, 0.624, 0.534, 0.06);
    fasteners(rotor, 0.47, 0.576, 8);
    disc(rotor, orange, 0.342, 0.582, 0.076);
    disc(rotor, silver, 0.231, 0.43, 1.7);
    box(rotor, ink, 0.18, 0, 1.053, 0.115, 0.095, 0.48, 0.008);
    sleeve(front, carbon, 1.352, 1.173, 0.674, 0.084);
    fasteners(front, 1.272, 0.72, 12);
    pin(core, -0.92, 0.524, 0.611);
    pin(core, 0.555, 0, 0.581);
    pin(rotor, 0, 0, 1.281);
    animate = (a) => (rotor.rotation.z = a);
  } else if (index === 3) {
    cover(rear, 1.53, 1);
    sleeve(core, alu, 1.36, 1.151, 0, 0.753);
    sleeve(core, iron, 1.328, 1.302, 0.379, 0.019);
    const inner = group(core),
      cage = group(core),
      balls = [];
    sleeve(inner, silver, 0.76, 0.554, 0, 0.78);
    sleeve(inner, iron, 0.721, 0.698, 0.396, 0.017);
    box(inner, orange, 0, 0.644, 0.411, 0.058, 0.158, 0.02);
    orbit(12, (x, y, a) => {
      const g = group(cage, 0.956 * x, 0.956 * y, 0);
      g.rotation.z = a;
      const ball = group(g);
      balls.push(ball);
      mesh(ball, new T.SphereGeometry(0.191, 40, 22), silver, 0, 0, 0);
      const o = a + PI / 12;
      cyl(cage, brass, 0.956 * cos(o), 0.956 * sin(o), 0, 0.05, 0.319, "z");
      bolt(cage, 0.956 * cos(o), 0.956 * sin(o), 0.171, 0.036);
    });
    for (const z of [-0.164, 0.164])
      sleeve(
        cage,
        brass,
        1.057,
        0.86,
        z,
        0.024,
        z < 0 ? tau : PI * 0.89,
        PI * 0.71,
      );
    sleeve(front, ink, 1.35, 1.187, 0.436, 0.08, PI * 0.94, PI * 0.69);
    pin(core, -0.823, 0.959, 0.39);
    pin(cage, 0.956, 0, 0.19);
    pin(core, 0.02, -0.66, 0.41);
    animate = (a) => {
      inner.rotation.z = a;
      cage.rotation.z = 0.4 * a;
      balls.forEach((b) => (b.rotation.z = -2.4 * a));
    };
  } else if (index === 0) {
    cover(rear, 1.527, 1.2);
    disc(rear, ink, 1.38, -0.565, 0.113);
    const shaft = group(core),
      disk = group(shaft);
    disc(shaft, steel, 0.291, 0.125, 1.631);
    disc(shaft, iron, 0.61, -0.229, 0.192);
    disc(disk, carbon, 1.252, -0.04, 0.065);
    sleeve(disk, alu, 0.878, 0.785, 0.005, 0.038);
    disc(disk, steel, 0.719, 0.006, 0.052);
    disc(disk, iron, 0.419, 0.055, 0.095);
    fasteners(disk, 0.58, 0.038, 8);
    const bars = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), silver, 256);
    disk.add(bars);
    box(front, ink, -0.246, 0.999, 0.207, 0.617, 0.414, 0.328, 0.046);
    box(front, orange, -0.246, 1.01, 0.38, 0.505, 0.289, 0.036, 0.015);
    bolt(front, -0.435, 1, 0.406, 0.04);
    bolt(front, -0.056, 1, 0.406, 0.04);
    box(shaft, orange, 0.264, 0, 0.701, 0.074, 0.102, 0.489, 0.012);
    pin(front, -0.24, 1, 0.41);
    pin(core, 1, 0.219, 0.034);
    pin(shaft, 0, 0, 0.951);
    let previous = 0;
    animate = (a, v) => {
      shaft.rotation.z = a;
      if (v !== previous) {
        previous = v;
        bars.count = v;
        const dummy = new T.Object3D();
        orbit(v, (x, y, r, i) => {
          dummy.position.set(1.063 * x, 1.063 * y, 0.002);
          dummy.scale.set(0.288, 2.93 / v, 0.026);
          dummy.rotation.z = r;
          dummy.updateMatrix();
          bars.setMatrixAt(i, dummy.matrix);
        });
        bars.instanceMatrix.needsUpdate = true;
      }
    };
  } else {
    box(rear, iron, 0, 0.184, -0.441, 3.46, 1.476, 0.231, 0.115);
    for (const y of [-0.462, 0.83]) {
      box(rear, snow, 0, y, -0.081, 3.48, 0.16, 0.911, 0.051);
      for (const i of [-1, 1]) bolt(rear, i * 1.591, y, 0.38, 0.054);
    }
    const hub = group(core, 0, 0.18, 0);
    gear(hub, brass, 0.302, 12, 0, 0.371);
    disc(hub, steel, 0.151, 0.048, 0.61);
    bolt(hub, 0, 0, 0.362, 0.081);
    const jaws = [];
    for (const i of [-1, 1]) {
      const g = group(core);
      jaws.push(g);
      const y = 0.18 + i * 0.403;
      box(g, steel, -i * 0.825, y, 0, 1.91, 0.171, 0.384, 0.02);
      for (let n = 0; n < 11; n++)
        box(
          g,
          silver,
          -i * (n * 0.158 + 0.021),
          y - i * 0.125,
          0,
          0.072,
          0.088,
          0.37,
          0.012,
        );
      box(g, ink, 0, (y - 0.719) / 2, -0.021, 0.336, y + 0.84, 0.568, 0.039);
      box(g, alu, 0, -0.761, 0, 0.469, 0.191, 0.671, 0.037);
      box(g, iron, 0, -1.127, 0, 0.267, 0.682, 0.405, 0.024);
      box(g, ink, -i * 0.129, -1.306, 0, 0.127, 0.385, 0.416, 0.023);
      for (let k = 0; k < 6; k++)
        box(g, silver, -i * 0.2, -1.16 - k * 0.055, 0, 0.02, 0.022, 0.401);
      bolt(g, 0, y, 0.293, 0.072);
      bolt(g, 0, -1.02, 0.214, 0.068);
    }
    for (const i of [-1, 1]) {
      box(front, white, i * 1.445, 0.181, 0.421, 0.557, 1.219, 0.133, 0.043);
      box(front, orange, i * 1.452, 0.19, 0.501, 0.375, 0.122, 0.018);
      for (const y of [-0.294, 0.674]) bolt(front, i * 1.46, y, 0.49, 0.053);
    }
    pin(core, -0.355, 0.581, 0.201);
    pin(hub, 0, 0, 0.39);
    pin(jaws[1], 0, -1.305, 0.21);
    animate = (a, v) => {
      const t = (v * PI) / 180;
      hub.rotation.z = -t;
      jaws.forEach(
        (g, i) => (g.position.x = (i ? 1 : -1) * (0.59 + t * 0.302)),
      );
    };
  }
  return {
    root,
    pins,
    update(a, v, s) {
      rear.position.z = -0.88 * s;
      front.position.z = 0.81 * s;
      animate(a, v, s);
    },
  };
}
