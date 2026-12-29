import * as T from "three";
import {
  white,
  ink,
  deep,
  iron,
  alu,
  orange,
  snow,
  box,
  cyl,
  ring,
  bolt,
  cord,
  decal,
  group,
  mesh,
  orbit,
  robot,
  mobilePlatform,
  shadow,
} from "./machine.js";
const { PI, sin, cos, acos, sqrt } = Math,
  rad = PI / 180;
const led = new T.MeshBasicMaterial({ color: 0x6efaff });
const sides = [-1, 1];
export function joint(g, x, y, z, r = 0.19, w = 0.36, axis = "x") {
  const q = group(g, x, y, z);
  if (axis === "x") q.rotation.y = PI / 2;
  cyl(q, iron, 0, 0, 0, r, w, "z");
  for (const s of sides) {
    cyl(q, deep, 0, 0, s * w * 0.5, r * 0.86, 0.03, "z");
    cyl(q, alu, 0, 0, s * (w * 0.5 + 0.016), r * 0.64, 0.025, "z");
    cyl(q, ink, 0, 0, s * (w * 0.5 + 0.032), r * 0.5, 0.022, "z");
    ring(q, orange, 0, 0, s * (w * 0.5 + 0.046), r * 0.42, 0.009, "z");
  }
}
export function sensor(p, x, y, z, r) {
  cyl(p, iron, x, y, z, r, 0.08);
  cyl(p, white, x, y + 0.073, z, r * 0.98, 0.095);
  cyl(p, deep, x, y + 0.2, z, r * 0.92, 0.17);
  cyl(p, orange, x, y + 0.282, z, r * 0.95, 0.03);
  cyl(p, snow, x, y + 0.34, z, r * 0.96, 0.09);
  cyl(p, ink, x, y + 0.39, z, r * 0.62, 0.015);
}
export function eye(g, x, y, z, r) {
  for (const [m, k, h] of [
    [alu, 1, 0],
    [deep, 0.88, 0.016],
    [iron, 0.65, 0.032],
    [deep, 0.51, 0.047],
    [led, 0.18, 0.054],
  ])
    cyl(g, m, x, y, z + h, r * k, 0.022, "z");
}
export function wheel(g, x, y, z, r, w, axis = "x") {
  const q = group(g, x, y, z);
  if (axis === "x") q.rotation.y = PI / 2;
  const t = group(q);
  cyl(t, deep, 0, 0, 0, r * 0.966, w, "z");
  orbit(
    32,
    (x, y, a) =>
      (box(
        t,
        ink,
        0.95 * r * x,
        0.95 * r * y,
        0,
        r * 0.1,
        r * 0.156,
        w * 0.97,
        0.012,
      ).rotation.z = a),
  );
  for (const s of sides) {
    for (const [m, k, o] of [
      [iron, 0.76, 0.5],
      [alu, 0.65, 0.53],
      [ink, 0.55, 0.56],
      [orange, 0.29, 0.59],
      [deep, 0.18, 0.63],
    ])
      cyl(t, m, 0, 0, w * o * s, r * k, 0.042, "z");
    orbit(8, (x, y) =>
      cyl(t, alu, r * 0.44 * x, r * 0.44 * y, w * 0.61 * s, 0.022, 0.026, "z"),
    );
  }
  return t;
}
function chassis(p) {
  box(p, deep, 0, 0.4, 0, 1.81, 0.5, 2.1, 0.18);
  box(p, orange, 0, 0.63, 0, 1.97, 0.14, 2.27, 0.067);
  box(p, white, 0, 0.836, 0, 2, 0.373, 2.3, 0.162);
  box(p, ink, 0, 1.027, 0, 1.81, 0.072, 2.09, 0.035);
  box(p, alu, 0, 1.071, 0, 1.66, 0.028, 1.96, 0.012);
  box(p, ink, 0, 0.823, 1.135, 1.43, 0.227, 0.06, 0.03);
  for (const x of sides) {
    eye(p, 0.54 * x, 0.818, 1.162, 0.079);
    for (let j = 0; j < 6; j++)
      box(
        p,
        iron,
        x * 0.999,
        0.846,
        0.36 - j * 0.142,
        0.019,
        0.165,
        0.065,
        0.008,
      );
    for (const z of sides) bolt(p, x * 0.748, 1.089, z * 0.883, 0.038, "y");
  }
  box(p, led, 0, 0.824, 1.17, 0.47, 0.03, 0.014);
}
function amr(g) {
  chassis(g);
  const wheels = sides.map((s) => wheel(g, s * 0.984, 0.385, 0, 0.386, 0.276));
  for (const z of sides) {
    cyl(g, iron, 0, 0.23, z * 0.82, 0.18, 0.18);
    wheel(g, 0, 0.127, z * 0.82, 0.127, 0.16);
  }
  box(g, white, 0, 1.17, -0.19, 1.24, 0.2, 1.02, 0.087);
  box(g, ink, 0, 1.27, -0.19, 1.08, 0.047, 0.8);
  sensor(g, 0, 1.3, -0.19, 0.403);
  decal(g, "RV  /  D2", 0, 0.46, 1.056, 0.61, 0.15, "#f7f9ff");
  return {
    anchors: [
      group(g, 0, 1.5, 0.18),
      group(g, 1.19, 0.385, 0),
      group(g, 0, 0.81, 1.13),
    ],
    pose: ([l, r], t) =>
      wheels.forEach(
        (w, i) => (w.rotation.z = (t * (i ? l : r) * 0.01) / 0.08),
      ),
  };
}
function hand(p) {
  const palm = group(p, 0, -0.659, 0);
  cyl(palm, iron, 0, 0, 0, 0.113, 0.132);
  box(palm, ink, 0, -0.144, 0, 0.163, 0.22, 0.235, 0.046);
  box(palm, white, 0.061, -0.137, 0, 0.063, 0.169, 0.218, 0.025);
  for (let i = -1.5; i <= 1.5; i++) {
    const digit = group(palm, 0, -0.233, i * 0.056);
    box(digit, iron, 0, -0.041, 0, 0.052, 0.111, 0.046, 0.016);
    box(digit, ink, -0.019, -0.117, 0, 0.047, 0.074, 0.042, 0.013).rotation.z =
      -0.45;
  }
  box(palm, ink, -0.074, -0.187, 0.126, 0.063, 0.16, 0.06, 0.02).rotation.z =
    -0.42;
}
function upperBody(base) {
  const body = group(base);
  cyl(body, ink, 0, 0.13, 0, 0.315, 0.31);
  for (let j = 0; j < 4; j++)
    ring(body, j === 0 ? orange : iron, 0, 0.09 + j * 0.058, 0, 0.309, 0.019);
  box(body, iron, 0, 0.489, -0.036, 0.755, 0.521, 0.523, 0.131);
  box(body, white, 0, 0.82, 0, 1.06, 0.63, 0.614, 0.171);
  box(body, snow, 0, 0.552, 0.028, 0.833, 0.322, 0.543, 0.118);
  box(body, ink, 0, 0.891, 0.3, 0.73, 0.245, 0.086, 0.04);
  decal(body, "RV    //    H", 0, 0.9, 0.346, 0.379, 0.088, "#ffffff");
  box(body, orange, 0, 0.713, 0.307, 0.275, 0.041, 0.029);
  for (let j = 0; j < 3; j++)
    box(body, ink, 0, 0.372 + j * 0.061, 0.278, 0.456, 0.027, 0.075, 0.01);
  for (const s of sides) bolt(body, s * 0.323, 0.893, 0.35, 0.021);
  cyl(body, iron, 0, 1.195, 0, 0.177, 0.237);
  ring(body, orange, 0, 1.19, 0, 0.175, 0.016);
  const head = group(body, 0, 1.533, 0.038);
  box(head, white, 0, 0, 0, 0.677, 0.578, 0.61, 0.19);
  box(head, ink, 0, 0.02, 0.15, 0.678, 0.359, 0.416, 0.145);
  box(head, deep, 0, 0.028, 0.299, 0.545, 0.186, 0.152, 0.079);
  for (const s of sides) {
    eye(head, s * 0.165, 0.028, 0.37, 0.061);
    cyl(head, iron, 0.336 * s, 0, 0, 0.134, 0.067, "x");
    cyl(head, orange, 0.372 * s, 0, 0, 0.076, 0.019, "x");
  }
  box(head, iron, 0, -0.184, 0.29, 0.199, 0.034, 0.02, 0.008);
  const arms = sides.map((s) => {
    const shoulder = group(body, s * 0.696, 0.935, 0);
    joint(shoulder, 0, 0, 0, 0.222, 0.29);
    const arm = group(shoulder);
    arm.rotation.z = s * 0.125;
    cyl(arm, iron, 0, -0.37, 0, 0.117, 0.67);
    box(arm, snow, 0, -0.348, 0, 0.285, 0.39, 0.327, 0.089);
    box(arm, ink, 0, -0.35, 0.157, 0.14, 0.229, 0.03, 0.013);
    cyl(arm, orange, 0, -0.51, 0, 0.151, 0.048);
    const elbow = group(arm, 0, -0.695, 0);
    joint(elbow, 0, 0, 0, 0.163, 0.235);
    cyl(elbow, iron, 0, -0.349, 0, 0.107, 0.591);
    cyl(elbow, white, 0, -0.358, 0, 0.129, 0.379, "y", 0.165);
    ring(elbow, orange, 0, -0.554, 0, 0.121, 0.014);
    const fingers = group(elbow);
    fingers.scale.x = s;
    hand(fingers);
    return { shoulder, elbow };
  });
  return { body, head, arms };
}
function humanoid(g, mobile) {
  const stand = group(g);
  const wheels = [];
  if (mobile) {
    chassis(stand);
    for (const x of sides)
      for (const z of sides)
        wheels.push(wheel(stand, x * 0.975, 0.322, z * 0.701, 0.322, 0.274));
    cyl(stand, iron, 0, 1.21, 0, 0.5, 0.264);
    ring(stand, orange, 0, 1.346, 0, 0.49, 0.027);
    cyl(stand, white, 0, 1.565, 0, 0.424, 0.431, "y", 0.356);
    box(stand, ink, 0, 1.56, 0.377, 0.36, 0.22, 0.069, 0.024);
    eye(stand, 0, 1.56, 0.404, 0.079);
  }
  const hips = group(g);
  if (mobile) {
    cyl(hips, alu, 0, -0.52, 0, 0.31, 1.16);
    cyl(hips, ink, 0, -0.192, 0, 0.367, 0.209);
  } else {
    box(hips, ink, 0, -0.09, 0, 0.889, 0.326, 0.535, 0.132);
    box(hips, snow, 0, -0.068, 0.128, 0.831, 0.281, 0.37, 0.099);
    box(hips, orange, 0, -0.08, 0.314, 0.237, 0.049, 0.018);
  }
  const torso = upperBody(hips);
  const legs = mobile
    ? []
    : sides.map((s) => {
        const thigh = group(hips, s * 0.31, -0.185, 0);
        joint(thigh, 0, 0, 0, 0.214, 0.345);
        box(thigh, iron, 0, -0.412, 0, 0.299, 0.7, 0.304, 0.049);
        box(thigh, white, 0, -0.411, 0.037, 0.366, 0.499, 0.372, 0.099);
        box(thigh, ink, 0.176 * s, -0.4, 0, 0.051, 0.256, 0.163, 0.02);
        cyl(thigh, orange, 0, -0.659, 0, 0.17, 0.057);
        const knee = group(thigh, 0, -0.86, 0);
        joint(knee, 0, 0, 0, 0.216, 0.326);
        box(knee, ink, 0, -0.41, 0, 0.276, 0.716, 0.28, 0.054);
        box(knee, snow, 0, -0.416, 0.05, 0.318, 0.493, 0.306, 0.077);
        box(knee, iron, 0, -0.4, 0.201, 0.128, 0.275, 0.025, 0.011);
        for (let i = 0; i < 4; i++)
          box(knee, alu, 0, -0.32 - i * 0.052, 0.217, 0.102, 0.012, 0.011);
        const ankle = group(knee, 0, -0.86, 0);
        joint(ankle, 0, 0, 0, 0.145, 0.282);
        box(ankle, deep, 0, -0.168, 0.094, 0.436, 0.143, 0.789, 0.06);
        box(ankle, white, 0, -0.079, 0.173, 0.395, 0.117, 0.55, 0.049);
        box(ankle, orange, 0, -0.146, 0.487, 0.271, 0.028, 0.016);
        return { thigh, knee, ankle };
      });
  return {
    anchors: [torso.head, torso.arms[1].elbow, hips, legs[1]?.knee || stand],
    pose(v, t) {
      const half = mobile ? 0 : (v[0] * rad) / 2;
      hips.position.y = mobile
        ? 2.01 + v[0] / 40
        : 0.2395 + 1.72 * cos(half) + 0.185;
      for (const { thigh, knee, ankle } of legs) {
        thigh.rotation.x = -half;
        knee.rotation.x = half * 2;
        ankle.rotation.x = -half;
      }
      torso.body.rotation.y = mobile ? v[1] * rad : 0.095 * sin(t);
      torso.head.rotation.y = 0.24 * sin(t * 1.27);
      torso.arms.forEach(({ shoulder, elbow }, i) => {
        shoulder.rotation.x = mobile
          ? -v[2] * rad
          : -0.14 - 0.22 * sin(t + i * PI);
        elbow.rotation.x = mobile ? -0.34 : -0.54 - 0.28 * sin(t + i * PI);
      });
    },
  };
}
function dog(g) {
  box(g, iron, 0, 1.51, 0, 2.586, 0.534, 0.856, 0.16);
  box(g, snow, 0, 1.641, 0, 2.72, 0.424, 0.95, 0.144);
  box(g, ink, 0, 1.848, 0, 1.07, 0.046, 0.69, 0.022);
  for (let j = -4; j <= 4; j++)
    box(g, iron, j * 0.101, 1.887, 0, 0.051, 0.05, 0.65, 0.01);
  box(g, ink, 1.28, 1.579, 0, 0.274, 0.424, 0.797, 0.108);
  const front = group(g, 1.406, 1.591, 0);
  front.rotation.y = PI / 2;
  for (const s of sides) eye(front, s * 0.227, 0, 0, 0.087);
  for (const s of sides) {
    decal(g, "RV – Q4", 0, 1.676, s * 0.476, 0.636, 0.157).rotation.y =
      s === 1 ? 0 : PI;
    box(g, orange, 0.454, 1.666, s * 0.472, 0.055, 0.216, 0.025).rotation.z =
      -0.3;
  }
  const legs = [];
  for (const s of sides)
    for (const f of sides) {
      const hip = group(g, f * 0.974, 1.49, s * 0.546);
      joint(hip, 0, 0, 0, 0.241, 0.31, "z");
      const thigh = group(hip, 0, 0, s * 0.177);
      box(thigh, iron, 0, -0.456, 0, 0.18, 0.87, 0.181, 0.055);
      box(thigh, white, 0, -0.39, 0, 0.275, 0.57, 0.213, 0.088);
      box(thigh, ink, 0, -0.374, s * 0.106, 0.123, 0.296, 0.024, 0.012);
      const knee = group(thigh, 0, -0.9, 0);
      joint(knee, 0, 0, 0, 0.149, 0.173, "z");
      box(knee, ink, 0, -0.455, 0, 0.137, 0.863, 0.133, 0.044);
      cyl(knee, orange, 0, -0.718, 0, 0.095, 0.067);
      mesh(knee, new T.SphereGeometry(0.105, 20, 12), deep, 0, -0.9, 0);
      legs.push({ hip, thigh, knee, offset: s * f > 0 ? 0.5 : 0 });
    }
  return {
    anchors: [front, legs[3].hip, legs[3].knee],
    pose([stride, freq, lift], t) {
      for (const { thigh, knee, offset } of legs) {
        const u = (freq * t + offset) % 1,
          phase = u * 2 * PI;
        const x = ((0.5 * stride) / 25) * cos(phase),
          h = 1.385 - (u > 0.5 ? (lift / 25) * sin(phase) ** 2 : 0);
        const bend = 2 * acos(Math.min(1, Math.hypot(x, h) / 1.8));
        thigh.rotation.z = Math.atan2(x, h) - bend / 2;
        knee.rotation.z = bend;
      }
    },
  };
}
function tracked(g) {
  box(g, iron, 0, 0.59, 0, 3.15, 0.644, 1.537, 0.168);
  box(g, orange, 0, 0.889, 0, 3.12, 0.085, 1.554, 0.041);
  box(g, snow, 0, 1.013, 0, 3.065, 0.215, 1.549, 0.081);
  box(g, ink, 0, 1.129, 0, 2.581, 0.051, 1.29, 0.024);
  for (let i = 0; i < 10; i++)
    box(g, alu, -1.07 + i * 0.1, 1.184, 0, 0.052, 0.113, 1.04, 0.011);
  sensor(g, 0.773, 1.17, 0, 0.419);
  const r = 0.428,
    L = 2.547,
    P = 2 * L + 2 * PI * r;
  const belts = sides.map((s) => {
    const wheels = [-1, 0, 1].map((k) =>
      wheel(g, (k * L) / 2, 0.48, s * 0.92, 0.393, 0.39, "z"),
    );
    const pads = Array.from({ length: 50 }, () => {
      const m = group(g);
      box(m, deep, 0, 0, 0, 0.162, 0.069, 0.506, 0.013);
      box(m, iron, 0, 0.04, 0, 0.091, 0.028, 0.508);
      return m;
    });
    return { wheels, pads, s };
  });
  return {
    anchors: [
      group(g, 0.773, 1.47, 0.37),
      group(g, 1.27, 0.48, 1.136),
      group(g, -0.5, 0.48, 1.13),
    ],
    pose: ([l, rgt], t) => {
      belts.forEach(({ wheels, pads, s }, i) => {
        const travel = (t * (i ? rgt : l)) / 20;
        wheels.forEach((w) => (w.rotation.z = -travel / r));
        pads.forEach((p, k) => {
          const u = ((((k * P) / pads.length + travel) % P) + P) % P;
          let a, x, y;
          if (u < L) {
            a = 0;
            x = u - L / 2;
            y = r;
          } else if (u < L + PI * r) {
            a = (u - L) / r;
            x = L / 2 + r * sin(a);
            y = r * cos(a);
          } else if (u < 2 * L + PI * r) {
            a = PI;
            x = L / 2 - (u - L - PI * r);
            y = -r;
          } else {
            a = PI + (u - 2 * L - PI * r) / r;
            x = -L / 2 + r * sin(a);
            y = r * cos(a);
          }
          p.position.set(x, 0.48 + y, s * 0.92);
          p.rotation.z = -a;
        });
      });
    },
  };
}
function scara(g) {
  box(g, iron, -1.11, 0.151, 0, 1.28, 0.302, 1.03, 0.079);
  cyl(g, white, -1.11, 0.851, 0, 0.401, 1.193, "y", 0.32);
  cyl(g, ink, -1.11, 1.53, 0, 0.349, 0.282);
  cyl(g, orange, -1.11, 1.637, 0, 0.37, 0.078);
  const shoulder = group(g, -1.11, 1.752, 0);
  function link(p, len) {
    box(p, snow, len / 2, 0, 0, len, 0.356, 0.59, 0.123);
    for (const x of [0, len]) {
      cyl(p, white, x, 0, 0, 0.302, 0.346);
      cyl(p, iron, x, 0.194, 0, 0.253, 0.091);
      ring(p, orange, x, 0.24, 0, 0.196, 0.017);
    }
  }
  link(shoulder, 1.65);
  decal(shoulder, "RV–S4", 0.747, 0, 0.296, 0.576, 0.157);
  const elbow = group(shoulder, 1.65, 0.434, 0);
  link(elbow, 1.32);
  const carriage = group(elbow, 1.32, 0, 0);
  cyl(carriage, alu, 0, -0.023, 0, 0.095, 2.073);
  cyl(carriage, iron, 0, -1.023, 0, 0.159, 0.187);
  cyl(carriage, orange, 0, -1.125, 0, 0.148, 0.044);
  for (const s of sides)
    box(carriage, ink, s * 0.117, -1.24, 0, 0.058, 0.179, 0.15, 0.019);
  cord(shoulder, deep, 0.044, [
    [0, 0.23, 0],
    [0.21, 0.953, 0],
    [1.329, 1.13, 0],
    [1.65, 0.65, 0],
  ]);
  return {
    anchors: [shoulder, elbow, carriage],
    pose: ([a, b, d, w]) => {
      shoulder.rotation.y = a * rad;
      elbow.rotation.y = b * rad;
      carriage.position.y = -d * 0.005;
      carriage.rotation.y = w * rad;
    },
  };
}
function gantry(g) {
  box(g, iron, 0, 0.115, 0, 4.096, 0.23, 2.607, 0.058);
  for (let i = -5; i <= 5; i++)
    box(g, snow, 0, 0.245, i * 0.211, 3.81, 0.07, 0.184, 0.014);
  const bridge = group(g),
    cart = group(bridge),
    z = group(cart);
  for (const s of sides) {
    box(g, ink, s * 1.845, 0.361, 0, 0.257, 0.173, 2.54, 0.026);
    box(g, alu, s * 1.845, 0.469, 0, 0.12, 0.055, 2.45);
    box(bridge, orange, s * 1.845, 0.565, 0, 0.337, 0.165, 0.545, 0.036);
    box(bridge, white, s * 1.845, 1.254, 0, 0.28, 1.334, 0.454, 0.037);
    box(bridge, iron, s * 1.845, 1.254, 0.224, 0.111, 0.997, 0.037);
  }
  box(bridge, snow, 0, 1.868, 0, 3.911, 0.45, 0.442, 0.044);
  for (const k of sides)
    box(bridge, iron, 0, 1.87 + k * 0.132, 0.224, 3.541, 0.048, 0.071);
  cyl(bridge, alu, 0, 1.87, 0.247, 0.053, 3.545, "x");
  box(bridge, ink, 2.153, 1.88, 0.05, 0.427, 0.327, 0.348, 0.05);
  box(cart, orange, 0, 1.876, 0.345, 0.501, 0.545, 0.191, 0.035);
  box(z, iron, 0, 1.912, 0.511, 0.321, 1.49, 0.17, 0.03);
  box(z, white, 0, 1.839, 0.616, 0.254, 1.32, 0.108, 0.035);
  cyl(z, ink, 0, 1.19, 0.584, 0.119, 0.33);
  cyl(z, alu, 0, 0.981, 0.584, 0.053, 0.127);
  return {
    anchors: [
      group(bridge, -1.48, 1.9, 0.13),
      group(cart, 0, 1.91, 0.435),
      group(z, 0, 1.08, 0.58),
    ],
    pose: ([x, y, h]) => {
      cart.position.x = x / 200;
      bridge.position.z = -0.58 - y / 200;
      z.position.y = -h / 200;
    },
  };
}
function drone(g) {
  const body = group(g, 0, 0.987, 0);
  box(body, ink, 0, 0, 0, 1.077, 0.303, 1.19, 0.133);
  box(body, snow, 0, 0.157, 0, 1.054, 0.283, 1.167, 0.135);
  box(body, orange, 0, 0.3, 0.132, 0.15, 0.023, 0.72, 0.01);
  box(body, iron, 0, -0.283, 0, 0.548, 0.287, 0.634, 0.044);
  eye(body, 0, -0.293, 0.328, 0.16);
  const rotors = [];
  for (const s of sides)
    for (const j of sides) {
      const arm = group(body);
      arm.rotation.y = Math.atan2(s, j);
      box(arm, iron, 0, 0, 1.029, 0.189, 0.191, 1.72, 0.039);
      box(arm, orange, 0, 0.094, 1.41, 0.191, 0.02, 0.14);
      cyl(arm, ink, 0, 0, 1.875, 0.218, 0.343);
      cyl(arm, alu, 0, 0.144, 1.875, 0.223, 0.152);
      cyl(arm, orange, 0, 0.217, 1.875, 0.225, 0.043);
      const prop = group(arm, 0, 0.329, 1.875);
      cyl(prop, iron, 0, 0, 0, 0.115, 0.168);
      for (const k of sides) {
        box(prop, deep, 0.546 * k, 0, 0, 1.02, 0.046, 0.16, 0.023).rotation.x =
          j * s * 0.27;
        box(prop, snow, 0.973 * k, 0, 0, 0.065, 0.055, 0.161).rotation.x =
          j * s * 0.27;
      }
      rotors.push({ s: s * j, prop });
    }
  for (const s of sides) {
    box(body, iron, s * 0.46, -0.356, 0, 0.068, 0.642, 0.073).rotation.z =
      s * 0.21;
    cyl(body, ink, s * 0.53, -0.659, 0, 0.061, 1.321, "z");
  }
  return {
    anchors: [body, rotors[3].prop, group(body, 0.51, -0.65, 0.46)],
    pose: ([m, angle], t) => {
      body.rotation.z = angle * rad;
      rotors.forEach(
        ({ prop, s }) =>
          (prop.rotation.y = 0.44 + s * 6 * t * sqrt(m / cos(angle * rad))),
      );
    },
  };
}
import { deltaAngles } from "./kinematics.js";
import { make, cameras } from "./atlas/models.js";
export const views = {
  ...cameras,
  delta: [0, 1.8, 4.6, 0.56, 0.19],
  rov: [0, 1.15, 3.9, 0.7, 0.34],
  six: [0.3, 1.81, 5.75, 0.395, 0.27],
  rover: [0, 1.88, 5.94, 0.54, 0.405],
  car: [0, 0.851, 3.38, 0.65, 0.385],
  human: [0, 1.99, 4.86, 0.42, 0.12],
  wheeled: [0, 2.17, 5.73, 0.5, 0.2],
  dog: [0, 0.92, 3.16, 0.66, 0.253],
  tread: [0, 0.83, 3.32, 0.54, 0.42],
  scara: [0, 1.63, 4.68, 0.474, 0.349],
  xyz: [0, 1.282, 4.677, 0.551, 0.414],
  drone: [0, 1.11, 4.951, 0.54, 0.527],
};
export function buildRobot(g, id) {
  if (make[id]) return make[id](g);
  if (id === "six" || id === "rover") {
    const mobile = id === "rover" ? mobilePlatform(g) : null,
      arm = mobile?.arm || robot(g);
    const anchors = mobile?.anchors || arm.anchors;
    if (!mobile) anchors.push(arm.tcp);
    return {
      anchors,
      arm,
      pose(v, t) {
        if (!v) {
          arm.pose(t, 0);
          return;
        }
        if (mobile) {
          arm.articulate([v[0], v[1], 108, 0, 69, 0]);
        } else arm.articulate(v);
      },
    };
  }
  return {
    delta,
    rov,
    car: amr,
    human: (g) => humanoid(g, false),
    wheeled: (g) => humanoid(g, true),
    dog,
    tread: tracked,
    scara,
    xyz: gantry,
    drone,
  }[id](g);
}
function delta(g) {
  const origin = group(g, 0, 3.29, 0);
  cyl(origin, iron, 0, 0.16, 0, 1.454, 0.279, "y", 1.455, 6);
  cyl(origin, white, 0, 0.32, 0, 1.47, 0.142, "y", 1.47, 6);
  cyl(origin, ink, 0, 0.42, 0, 0.893, 0.115);
  ring(origin, orange, 0, 0.481, 0, 0.81, 0.026);
  const tool = group(origin);
  cyl(tool, snow, 0, 0, 0, 0.414, 0.123, "y", 0.414, 6);
  cyl(tool, ink, 0, -0.156, 0, 0.14, 0.261);
  cyl(tool, orange, 0, -0.31, 0, 0.193, 0.085, "y", 0.073);
  const chains = [0, 1, 2].map((i) => {
    const base = group(origin);
    base.rotation.y = (i * 2 * PI) / 3;
    const arm = group(base, 1.05, 0, 0);
    joint(arm, 0, 0, 0, 0.238, 0.535, "z");
    box(arm, snow, 0.489, 0, 0, 0.868, 0.209, 0.316, 0.065);
    box(arm, orange, 0.491, 0, 0.153, 0.37, 0.09, 0.034);
    joint(arm, 0.95, 0, 0, 0.136, 0.467, "z");
    const rods = sides.map((s) => {
      const rod = group(base);
      cyl(rod, ink, 0, -1.15, 0, 0.043, 2.3);
      for (const h of [0, -2.3])
        mesh(rod, new T.SphereGeometry(0.079, 16, 14), alu, 0, h, 0);
      cyl(rod, orange, 0, -0.25, 0, 0.051, 0.112);
      return rod;
    });
    return { arm, rods };
  });
  return {
    anchors: [tool, chains[0].arm, group(chains[1].rods[0], 0, -1.12, 0)],
    pose: (v) => {
      const angles = deltaAngles(v);
      tool.position.set(v[0] / 200, -v[2] / 200, -v[1] / 200);
      chains.forEach(({ arm, rods }, i) => {
        const beta = (i * 2 * PI) / 3,
          a = angles[i];
        arm.rotation.z = -a;
        rods.forEach((r, k) => {
          const offset = sides[k] * 0.176;
          r.position.set(1.05 + 0.95 * cos(a), -0.95 * sin(a), offset);
          const end = tool.position
            .clone()
            .applyAxisAngle(new T.Vector3(0, 1, 0), -beta);
          end.x += 0.3;
          end.z += offset;
          r.quaternion.setFromUnitVectors(
            new T.Vector3(0, -1, 0),
            end.sub(r.position).normalize(),
          );
        });
      });
    },
  };
}
function rov(g) {
  const frame = group(g, 0, 1.146, 0),
    spinners = [];
  function thruster(x, y, z, vertical) {
    const q = group(frame, x, y, z);
    if (vertical) q.rotation.x = -PI / 2;
    for (const s of sides) {
      ring(q, ink, 0, 0, s * 0.16, 0.297, 0.041, "z");
      ring(q, alu, 0, 0, s * 0.185, 0.261, 0.013, "z");
    }
    for (let i = 0; i < 16; i++) {
      const a = (i * PI) / 8;
      box(
        q,
        ink,
        0.292 * cos(a),
        0.292 * sin(a),
        0,
        0.051,
        0.122,
        0.32,
      ).rotation.z = a;
    }
    const rotor = group(q);
    cyl(rotor, iron, 0, 0, 0, 0.079, 0.39, "z");
    orbit(4, (x, y, a) =>
      box(
        rotor,
        orange,
        x * 0.149,
        y * 0.149,
        0,
        0.174,
        0.089,
        0.041,
        0.016,
      ).rotation.set(0.34, 0, a, "ZXY"),
    );
    spinners.push([rotor, vertical]);
  }
  for (const s of sides) {
    for (const k of sides) {
      box(frame, deep, 0.967 * s, 0, 1.014 * k, 0.152, 1.51, 0.138, 0.043);
      thruster(1.33 * s, 0.058, 0.647 * k, true);
      box(frame, iron, s * 0.582, k * 0.658, 0, 0.121, 0.136, 2.475, 0.034);
    }
    box(frame, ink, 0, 0.648 * s, 0, 2.19, 0.121, 2.165, 0.05);
    box(frame, orange, 0.525 * s, 0.808, 0, 0.916, 0.262, 2.37, 0.116);
    box(frame, snow, 0.525 * s, 0.934, 0, 0.75, 0.047, 2.04, 0.023);
    box(frame, ink, s * 0.876, -0.793, 0, 0.149, 0.18, 2.59, 0.078);
    box(frame, ink, s * 1.133, 0.008, 0, 0.432, 0.129, 2.061);
    thruster(s * 0.638, 0.013, 1.082, false);
    eye(frame, s * 0.776, 0.44, 1.045, 0.081);
  }
  cyl(frame, alu, 0, 0, 0, 0.334, 2.14, "z");
  for (const z of [-0.84, 0.66, 1.03])
    ring(frame, deep, 0, 0, z, 0.342, 0.064, "z");
  eye(frame, 0, 0, 1.081, 0.292);
  return {
    anchors: [
      frame,
      group(frame, 1.33, 0.16, 0.65),
      group(frame, -0.57, 0.93, 0.2),
    ],
    pose: ([a, b, c], t) => {
      spinners.forEach(
        ([p, vertical]) =>
          (p.rotation.z = vertical ? t * (a - (b * c) / 1000) * 4 : 0),
      );
    },
  };
}
