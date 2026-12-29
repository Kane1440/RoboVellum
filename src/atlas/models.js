import * as T from "three";
import {
  white as W,
  ink as K,
  iron as I,
  orange as O,
  alu as A,
  deep as B,
  snow as S,
  group as G,
  mesh,
  box as box3,
  cyl as C,
  ring as R,
  decal,
  cord,
  mat,
} from "../machine.js";
import { joint, wheel, sensor, eye } from "../robots.js";
import { arc, steering, mecanum, struts } from "./variants.js";
const { sin, cos, tan, PI, sqrt, hypot } = Math,
  D = PI / 180,
  sides = [-1, 1],
  V = T.Vector3;
const light = new T.MeshBasicMaterial({ color: 0x63e6ff }),
  rubber = mat(0x506578, 0.15, 0.73);
const box = (p, m, x, y, z, w, h, d, r = 0.04) =>
  box3(p, m, x, y, z, w, h, d, Math.min(r, w * 0.4, h * 0.4, d * 0.4));
const ball = (g, m, x, y, z, r) =>
  mesh(g, new T.SphereGeometry(r, 24, 16), m, x, y, z);
const ell = (g, m, x, y, z, a, b, c) => {
  const q = ball(g, m, x, y, z, 1);
  q.scale.set(a, b, c);
  return q;
};
const result = (a, b, c, pose) => ({ anchors: [a, b, c], pose });
function rod(g, m, r) {
  const t = C(g, m, 0, 0, 0, r, 1, "y", r, 20);
  const set = (a, b) => {
    const v = new V(...a),
      w = new V(...b);
    t.position.copy(v).lerp(w, 0.5);
    t.scale.y = v.distanceTo(w);
    t.quaternion.setFromUnitVectors(new V(0, 1, 0), w.sub(v).normalize());
    return t;
  };
  return set;
}
const bar = (p, m, a, b, r = 0.048) => rod(p, m, r)(a, b);
function shaft(g, y, r) {
  C(g, K, 0, y, 0, r, 0.17);
  C(g, O, 0, y + 0.077, 0, r * 1.01, 0.038);
  C(g, S, 0, y + 0.153, 0, r * 0.93, 0.12);
  for (let i = 0; i < 8; i++)
    C(
      g,
      I,
      r * 0.79 * sin((i * PI) / 4),
      y + 0.221,
      r * 0.79 * cos((i * PI) / 4),
      0.026,
      0.018,
    );
}
function lens(g, x, y, z, w = 0.72) {
  const t = G(g, x, y, z);
  box(t, K, 0, 0, 0, w, 0.25, 0.2, 0.082);
  for (const s of sides) eye(t, w * 0.3 * s, 0, 0.098, 0.078);
  box(t, light, 0, 0, 0.105, w * 0.16, 0.029, 0.018);
  return t;
}
function spinner(g, x, y, z, r, vertical = false) {
  const t = G(g, x, y, z);
  if (vertical) t.rotation.x = -PI / 2;
  C(t, I, 0, 0, 0, 0.078, 0.27, "z");
  C(t, O, 0, 0, 0.149, 0.072, 0.075, "z", 0.023);
  for (const s of sides) {
    const blade = ell(t, K, s * r * 0.48, 0, 0.012, r * 0.52, 0.067, 0.028);
    blade.rotation.x = 0.44;
    box(t, O, s * r * 0.86, 0, 0.01, 0.062, 0.087, 0.036).rotation.x = 0.44;
  }
  return t;
}
function cobot(g) {
  const h = 1.45,
    scale = 1 / 197,
    shoulder = G(g, -1.38, h, 0);
  C(g, W, -1.38, 0.68, 0, 0.31, 1.25);
  shaft(G(g, -1.38, 0, 0), 0.025, 0.54);
  box(g, I, -0.7, 0.066, 0, 2.55, 0.12, 1.15);
  const arm = G(shoulder),
    elbow = G(arm),
    wrist = G(g, 0, h, 0);
  for (const p of [shoulder, elbow, wrist]) {
    joint(p, 0, 0, 0, 0.263, 0.45, "z");
    C(p, W, 0, 0, 0, 0.28, 0.38, "z");
  }
  const links = [0, 1].map(() => {
    const q = G(arm);
    C(q, S, 0, 0, 0, 0.16, 1.46);
    shaft(q, -0.48, 0.19);
    R(q, I, 0, 0.53, 0, 0.16, 0.017);
    return q;
  });
  const tip = G(wrist);
  C(tip, K, 0.32, 0, 0, 0.16, 0.36, "x");
  C(tip, O, 0.46, 0, 0, 0.175, 0.071, "x");
  for (const s of sides) box(tip, I, 0.609, 0.126 * s, 0, 0.3, 0.075, 0.129);
  return result(shoulder, elbow, tip, ([d, a, b]) => {
    const u = (d * scale) / 2,
      r = sqrt(340 ** 2 - (d / 2) ** 2) * scale;
    arm.rotation.x = a * D;
    elbow.position.set(u, r, 0);
    links.forEach((l, i) => {
      l.position.set(u * (i + 0.5), r / 2, 0);
      l.rotation.z = (i ? 1 : -1) * Math.atan2(u, r);
    });
    wrist.position.x = -1.38 + d * scale;
    tip.rotation.x = b * D;
  });
}
function twin(g) {
  box(g, K, 0, 0.12, -0.42, 3.78, 0.24, 1.74);
  const arms = sides.map((s) => {
    const q = G(g, s * 1.62, 0, -0.72);
    shaft(q, 0.24, 0.372);
    C(q, S, 0, 0.86, 0, 0.222, 1.08);
    const upper = G(q, 0, 1.4, 0);
    joint(upper, 0, 0, 0, 0.273, 0.45, "z");
    const a = rod(g, W, 0.164),
      b = rod(g, I, 0.136),
      e = G(g),
      hand = G(g);
    joint(e, 0, 0, 0, 0.232, 0.38, "z");
    C(hand, O, 0, -0.044, 0, 0.172, 0.117);
    box(hand, K, 0, 0.064, 0, 0.4, 0.13, 0.55);
    return { a, b, e, hand, s };
  });
  const beam = box(g, A, 0, 1.85, 0.45, 3.42, 0.224, 0.62);
  const load = G(g, 0, 2.25, 0.45);
  box(load, O, 0, 0, 0, 0.48, 0.58, 0.51);
  box(load, K, 0, 0.02, 0.258, 0.314, 0.093, 0.015);
  return result(arms[0].e, beam, load, ([d, m, e]) => {
    for (const { a, b, s, hand, e: j } of arms) {
      const x = (d * s) / 550,
        r = hypot(x - s * 1.62, 1.17),
        mid = [(x + s * 1.62) / 2, 1.5 + sqrt(1.11 ** 2 - (r * r) / 4), -0.135];
      j.position.set(...mid);
      a([s * 1.62, 1.4, -0.72], mid);
      b(mid, [x, 1.6, 0.45]);
      hand.position.set(x, 1.6, 0.45);
    }
    load.position.x = e / 275;
    load.scale.x = 0.5 + m / 16;
  });
}
function stewart(g) {
  const top = G(g);
  for (const [p, r] of [
    [g, 1.58],
    [top, 1.02],
  ]) {
    C(p, I, 0, 0, 0, r, 0.19);
    C(p, W, 0, 0.08, 0, r, 0.113);
    R(p, O, 0, 0.044, 0, r, 0.028);
    C(p, K, 0, 0.14, 0, r * 0.69, 0.02);
    R(p, A, 0, 0.154, 0, r * 0.6, 0.021);
  }
  g.position.y = 0.1;
  const legs = Array.from({ length: 6 }, () => [
    rod(g, I, 0.107),
    rod(g, A, 0.062),
    rod(g, O, 0.113),
    ball(g, K, 0, 0, 0, 0.13),
    ball(g, K, 0, 0, 0, 0.13),
  ]);
  return result(
    legs[0][3],
    legs[0][0]([0, 0, 0], [0, 1, 0]),
    top,
    ([z, a, b]) => {
      top.position.y = z / 200 + 0.38;
      top.rotation.set(b * D, 0, -a * D, "ZXY");
      struts(z, a, b).forEach(([[x, y], [u, v, h]], i) => {
        const f = (t) => [
          (x + (u - x) * t) / 200,
          0.19 + (t * h) / 200,
          -(y + (v - y) * t) / 200,
        ];
        const [tube, piston, cap, x1, x2] = legs[i];
        tube(f(0), f(0.54));
        cap(f(0.49), f(0.55));
        piston(f(0.53), f(1));
        x1.position.set(...f(0));
        x2.position.set(...f(1));
      });
    },
  );
}
function deck(g, w = 1.88, d = 2.7) {
  box(g, I, 0, 0.55, 0, w, 0.39, d, 0.135);
  box(g, O, 0, 0.71, 0, w + 0.026, 0.097, d + 0.05, 0.048);
  box(g, W, 0, 0.881, 0, w, 0.277, d, 0.104);
  box(g, K, 0, 1.025, 0, w * 0.81, 0.04, d * 0.8);
  return lens(g, 0, 0.82, d / 2, 0.85);
}
function vehicle(g, id) {
  const omni = id === "omni",
    wheels = [];
  const head = deck(g, omni ? 1.9 : 1.48, omni ? 2.4 : 3.12);
  sensor(g, 0, 1.04, -0.36, 0.319);
  for (const f of [1, -1])
    for (const s of [1, -1]) {
      const pivot = G(
        g,
        s * (omni ? 1.04 : 0.943),
        0.45,
        f * (omni ? 0.82 : 1.1),
      );
      let q;
      if (!omni) q = wheel(pivot, 0, 0, 0, 0.448, 0.297);
      else {
        q = G(pivot);
        C(q, K, 0, 0, 0, 0.364, 0.246, "x");
        C(q, A, 0.154 * s, 0, 0, 0.256, 0.045, "x");
        R(q, O, s * 0.182, 0, 0, 0.175, 0.032, "x");
        for (let i = 0; i < 10; i++) {
          const u = (i * PI) / 5,
            hub = G(q, 0, 0.372 * cos(u), 0.372 * sin(u));
          hub.rotation.x = u;
          const roller = ell(hub, I, 0, 0, 0, 0.241, 0.081, 0.081);
          roller.rotation.y = s * f * 0.785;
        }
      }
      wheels.push({ q, pivot });
    }
  return result(head, wheels[0].pivot, G(g, 0, 1.37, -0.36), ([a, b, c], t) => {
    const angles = omni ? [0, 0] : steering(a);
    const speeds = omni
      ? mecanum(a, b, c)
      : [1 - (0.4 * tan(a * D)) / 1.2, 1 + (0.4 * tan(a * D)) / 1.2];
    wheels.forEach(({ q, pivot }, i) => {
      pivot.rotation.y = (angles[i] || 0) * D;
      if (omni) q.rotation.x = t * speeds[i] * 9;
      else
        q.rotation.z =
          (-b * t * speeds[i % 2] * 6) / Math.cos(pivot.rotation.y);
    });
  });
}
function lift(g) {
  const body = G(g, 0, 0, -0.58);
  deck(body, 1.66, 1.92);
  for (const s of sides) {
    for (const z of [-1.23, 0.25]) wheel(g, s * 0.876, 0.365, z, 0.363, 0.22);
    box(g, I, 0.603 * s, 1.54, 0.56, 0.134, 2.89, 0.183);
    box(g, A, 0.603 * s, 1.54, 0.674, 0.065, 2.84, 0.047);
  }
  box(g, W, 0, 1.35, -0.8, 1.45, 0.75, 1.12, 0.18);
  sensor(g, 0, 1.73, -0.9, 0.26);
  box(g, K, 0, 2.955, 0.55, 1.35, 0.13, 0.233);
  const carriage = G(g);
  box(carriage, K, 0, 0.25, 0.81, 1.46, 0.51, 0.18);
  for (const s of sides)
    box(carriage, I, s * 0.421, 0.023, 1.5, 0.131, 0.097, 1.6);
  const crate = G(carriage, 0, 0.409, 1.53);
  box(crate, O, 0, 0, 0, 1.26, 0.69, 1.14, 0.048);
  for (const s of sides) box(crate, K, s * 0.41, 0, 0, 0.058, 0.7, 1.18);
  return result(
    G(body, 0.503, 1.33, -0.28),
    G(g, 0.6, 2.8, 0.62),
    crate,
    ([h, m]) => {
      carriage.position.y = 1.17 * h - 0.29;
      crate.scale.x = 0.69 + m / 1450;
    },
  );
}
function balance(g) {
  const body = G(g, 0, 0.44, 0);
  const ws = sides.map((s) => wheel(g, s * 0.575, 0.44, 0, 0.44, 0.216));
  box(body, I, 0, 0.2, 0, 1.01, 0.66, 0.58, 0.134);
  C(body, O, 0, 0.48, 0, 0.256, 0.22);
  const head = G(body);
  const shaft = rod(body, A, 0.113);
  box(head, W, 0, 0, 0, 0.92, 0.5, 0.49, 0.125);
  lens(head, 0, 0, 0.21);
  return result(ws[1], body, head, ([a, b, h], t) => {
    body.rotation.x = a * D;
    shaft([0, 0.48, 0], [0, 4 * h, 0]);
    head.position.y = h * 4;
    ws.forEach((w) => (w.rotation.z = -b * t));
  });
}

function legs(g, rolling) {
  const body = G(g, 0, 1.56, 0),
    limbs = [];
  box(body, I, 0, 0, 0, 1.01, 0.446, 2.26, 0.17);
  box(body, W, 0, 0.167, 0, 1.105, 0.305, 2.321, 0.15);
  box(body, O, 0, 0.071, 0, 1.113, 0.08, 2.33);
  const head = lens(body, 0, 0.093, 1.15, 0.823);
  sensor(body, 0, 0.325, -0.21, 0.21);
  for (const s of sides)
    for (const i of rolling ? [-1, 1] : [-1, 0, 1]) {
      const hip = G(body, s * 0.559, 0, i * 0.893);
      joint(hip, 0, 0, 0, 0.193, 0.175);

      const a = rod(g, W, 0.097),
        b = rod(g, K, 0.076),
        j = G(g),
        toe = G(g);
      joint(j, 0, 0, 0, 0.125, 0.17);
      const w = rolling
        ? wheel(toe, 0, 0, 0, 0.287, 0.172)
        : ball(toe, O, 0, 0, 0, 0.084);
      limbs.push({ i, s, hip, a, b, j, toe, w });
    }
  return result(
    rolling ? body : head,
    limbs.at(-1).j,
    limbs.at(-1).toe,
    ([a, b, c], t) => {
      body.position.y = rolling ? 0.29 + 1.37 * cos(a * D) : 1.23;
      for (const { i, s, a: upper, b: lower, j, toe, w } of limbs) {
        const z = i * 0.893,
          u = (t * c + ((i === 0) === s > 0 ? 0.5 : 0)) % 1,
          stance = a / 100;
        let y, x, f;
        if (rolling) {
          x = s * 0.827;
          f = 1.37 * sin(a * D);
          y = 0.29;
          w.rotation.z = (-t * (c + 0.42 * cos(a * D) * b * D)) / 0.09;
        } else {
          x = s * 1.414;
          f =
            (u < stance
              ? 0.5 - u / stance
              : (u - stance) / (1 - stance) - 0.5) *
            b *
            0.035;
          y =
            0.084 +
            (u > stance ? 0.314 * sin(((u - stance) / (1 - stance)) * PI) : 0);
        }
        const end = [x, y, z + f],
          mid = rolling
            ? [s * 0.824, (body.position.y + y) / 2, z + f / 2 - 0.26]
            : [s * 1.242, 1.02 + 0.45 * y, z + f * 0.43];
        upper([s * 0.589, body.position.y, z], mid);
        lower(mid, end);
        j.position.set(...mid);
        toe.position.set(...end);
      }
    },
  );
}
function snake(g) {
  const chain = G(g, 0, 0.262, 0),
    links = [];
  for (let i = 0; i < 9; i++) {
    const q = G(chain);
    box(q, i % 2 ? S : W, 0, 0, 0, 0.432, 0.407, 0.494, 0.102);
    box(q, K, 0, -0.025, 0, 0.456, 0.125, 0.498, 0.051);
    C(q, I, 0, 0.22, 0, 0.145, 0.053);
    R(q, O, 0, 0.25, 0, 0.119, 0.012);
    C(q, B, -0.253, 0, 0, 0.135, 0.312);
    if (i === 8) lens(q, 0.231, 0, 0, 0.428).rotation.y = PI / 2;
    links.push(q);
  }
  return result(links[8], links[4], links[0], ([a, b, f], t) => {
    let x = 0,
      z = 0,
      yaw = 0;
    links.forEach((q, i) => {
      if (i) yaw += a * D * sin(t * 2 * PI * f - (i - 1) * b * D);
      x += cos(yaw) * 0.26;
      z -= sin(yaw) * 0.26;
      q.position.set(x, 0, z);
      q.rotation.y = yaw;
      x += 0.26 * cos(yaw);
      z -= 0.26 * sin(yaw);
    });
    const center = new T.Box3()
      .setFromPoints(links.map((q) => q.position))
      .getCenter(new V());
    chain.position.set(-center.x, 0.262, -center.z);
  });
}
function airframe(g, tilt) {
  const body = G(g, 0, 1.64, 0);
  ell(body, W, 0, 0, 0, 0.318, 0.335, 1.69);
  ell(body, B, 0, 0.224, 0.56, 0.232, 0.194, 0.672);
  eye(body, 0, -0.044, 1.612, 0.115);
  const rotors = [];
  for (const s of sides) {
    const wing = G(body, s * 1.38, 0, 0);
    wing.rotation.y = -s * 0.15;
    box(wing, S, 0, 0, 0, 2.6, 0.135, 0.652, 0.06);
    box(wing, O, s * 1.13, 0, 0, 0.224, 0.144, 0.66);
    box(wing, I, 0, 0, -0.365, 2.27, 0.091, 0.16);
    box(body, W, s * 0.505, 0.12, -1.28, 1.01, 0.075, 0.392).rotation.z =
      s * 0.13;
    box(body, O, s * 0.59, 0.304, -1.33, 0.064, 0.558, 0.408).rotation.z =
      -s * 0.31;
    if (tilt) {
      const pod = G(body, s * 2.024, 0.15, 0.34);
      C(pod, I, 0, 0.118, 0, 0.137, 0.688);
      C(pod, O, 0, 0.451, 0, 0.14, 0.081);
      rotors.push([pod, spinner(pod, 0, 0.613, 0, 0.913, true), s]);
    }
  }
  const prop = tilt ? null : spinner(body, 0, 0, 1.758, 0.715);
  return result(
    tilt ? G(body, -1.43, 0, 0) : body,
    tilt ? rotors[1][0] : G(body, 2.35, 0, 0),
    G(body, 0.61, 0.54, -1.28),
    ([a, v], t) => {
      if (tilt)
        rotors.forEach(([p, r, s]) => {
          p.rotation.x = a * D;
          r.rotation.z = t * sqrt(v) * s * 3;
        });
      else {
        body.rotation.z = a * D;
        prop.rotation.z = t * v;
      }
    },
  );
}
function usv(g) {
  const hulls = sides.map((s) => {
    const q = G(g);
    ell(q, S, 0, 0.39, 0, 0.34, 0.34, 1.944);
    ell(q, O, 0, 0.299, 0, 0.349, 0.239, 1.943);
    box(q, K, 0, 0.59, -0.13, 0.552, 0.259, 2.89, 0.124);
    C(q, I, 0, 0.192, -1.554, 0.18, 0.46, "z");
    return { q, s, r: spinner(q, 0, 0.185, -1.84, 0.179) };
  });
  box(g, I, 0, 0.827, 0, 2.77, 0.188, 1.56);
  box(g, W, 0, 1.014, 0, 1.444, 0.261, 1.384, 0.12);
  C(g, A, 0, 1.58, -0.26, 0.058, 1.1);
  sensor(g, 0, 2.034, -0.26, 0.18);
  lens(g, 0, 1.629, -0.26);
  return result(
    G(hulls[1].q, 0, 0.504, 1.223),
    G(g, 0, 1.63, -0.26),
    hulls[1].r,
    ([l, r, b], t) =>
      hulls.forEach(({ q, s, r: rot }, i) => {
        q.position.x = s * b * 1.16;
        rot.rotation.z = t * (i ? l : r) * 0.6;
      }),
  );
}
function submarine(g, glide) {
  const q = G(g, 0, glide ? 1.62 : 0.86, 0);
  C(q, W, 0, 0, 0, 0.379, 2.68, "z");
  ell(q, O, 0, 0, 1.312, 0.38, 0.38, 0.638);
  C(q, I, 0, 0, -1.652, 0.136, 0.71, "z", 0.379);
  for (const z of [-1.25, -0.65, 0.82, 1.31])
    R(q, K, 0, 0, z, 0.38, 0.035, "z");
  for (const s of sides) {
    box(
      q,
      S,
      s * (glide ? 1 : 0.538),
      0,
      0,
      glide ? 1.74 : 0.55,
      0.073,
      0.516,
    ).rotation.y = -s * 0.22;
    box(
      q,
      O,
      s * (glide ? 1.774 : 0.736),
      0,
      glide ? 0.18 : 0.044,
      0.19,
      0.082,
      0.51,
    ).rotation.y = -s * 0.22;
    box(q, I, 0, s * 0.337, -1.578, 0.055, 0.516, 0.356);
    box(q, I, s * 0.406, 0, -1.577, 0.516, 0.055, 0.356);
  }
  C(q, K, 0, 0.363, 0.251, 0.116, 0.163);
  eye(q, 0, 0, 1.923, 0.094);
  const prop = glide ? null : spinner(q, 0, 0, -2.043, 0.333);
  if (glide) bar(q, I, [0, 0.364, -1.591], [0, 0.63, -2.35], 0.027);
  return result(
    G(q, 0, 0, 1.694),
    G(q, glide ? 1.18 : 0.24, 0.12, 0.1),
    G(q, 0, 0.143, -1.77),
    ([a], t) => {
      if (glide) q.rotation.x = a * D;
      else prop.rotation.z = t * a * 10;
    },
  );
}
function hand(g) {
  shaft(g, 0.076, 0.554);
  C(g, I, 0, 0.449, 0, 0.379, 0.435);
  const palm = G(g, 0, 1.33, 0);
  box(palm, S, 0, 0, 0, 1.54, 1.46, 0.533, 0.2);
  box(palm, K, 0, 0, 0.231, 1.12, 1.022, 0.16, 0.087);
  for (let j = 0; j < 4; j++)
    box(palm, O, 0, 0.254 - j * 0.147, 0.332, 0.748, 0.047, 0.031);
  const fingers = Array.from({ length: 5 }, (_, i) => {
    const thumb = i === 4;
    const base = G(
      palm,
      thumb ? -0.759 : (i - 1.5) * 0.373,
      thumb ? -0.31 : 0.764,
      0,
    );
    if (thumb) base.rotation.z = 0.72;
    base.scale.y = [1, 1.11, 1.041, 0.82, 0.85][i];
    const root = G(base),
      tip = G(root, 0, 0.684, 0);
    for (const q of [root, tip]) {
      joint(q, 0, 0, 0, 0.139, 0.23);
      box(q, q === root ? W : I, 0, 0.332, 0, 0.256, 0.459, 0.28, 0.083);
      box(q, B, 0, 0.329, 0.14, 0.192, 0.349, 0.054);
    }
    ell(tip, K, 0, 0.596, 0, 0.128, 0.159, 0.141);
    return [root, tip];
  });
  return result(palm, fingers[1][0], fingers[3][1], ([a, b]) =>
    fingers.forEach(([p, q]) => {
      p.rotation.x = a * D;
      q.rotation.x = b * D;
    }),
  );
}
function flex(g, soft) {
  const base = G(g, 0, soft ? 2.31 : 0.3, 0);
  if (!soft) shaft(g, 0.13, 0.76);
  C(base, I, 0, 0, 0, 0.68, 0.28);
  C(base, O, 0, 0.112, 0, 0.705, 0.087);
  const roots = Array.from({ length: soft ? 3 : 1 }, (_, i) => {
    const axis = G(base);
    axis.rotation.y = (i * PI * 2) / 3;
    const body = G(axis, soft ? 1.08 : 0, 0, 0);
    if (soft) {
      body.rotation.z = PI;
      box(axis, W, 0.768, 0, 0, 0.914, 0.305, 0.442, 0.065);
      C(axis, I, 1.08, 0.182, 0, 0.09, 0.186);
      cord(axis, K, 0.052, [
        [0.3, 0.132, 0],
        [0.63, 0.41, 0],
        [0.974, 0.4, 0],
        [1.08, 0.23, 0],
      ]);
    }
    const nodes = Array.from({ length: 16 }, (_, j) => {
      const p = G(body);
      if (soft) {
        box(p, j % 3 ? W : S, 0, 0, 0, 0.21, 0.1, 0.32, 0.019);
        box(p, O, 0.101, 0, 0, 0.03, 0.115, 0.32, 0.006);
      } else {
        C(p, j === 15 ? K : j % 4 ? W : I, 0, 0, 0, 0.257, 0.117);
        R(p, O, 0, 0.046, 0, 0.26, 0.014);
        for (const s of sides) C(p, I, 0.195 * s, -0.079, 0, 0.031, 0.18);
      }
      return p;
    });
    return { nodes, axis };
  });
  return result(base, roots[0].nodes[7], roots.at(-1).nodes[15], ([a, b, l]) =>
    roots.forEach(({ axis, nodes }) => {
      const angle = soft ? a * b : a;
      if (!soft) axis.rotation.y = -b * D;
      nodes.forEach((p, i) => {
        const f = (i + 0.5) / 16,
          [x, y] = arc((soft ? 1.68 : l / 93) * f, angle * f);
        p.position.set(x, y + 0.151, 0);
        p.rotation.z = -angle * f * D;
      });
    }),
  );
}
function exo(g) {
  const legs = sides.map((s) => {
    const base = G(g, 0.56 * s, 3.16, 0);
    joint(base, 0, 0, 0, 0.244, 0.32);
    box(base, W, 0, -0.674, 0, 0.241, 1.281, 0.349);
    box(base, I, -s * 0.158, -0.661, 0, 0.477, 0.331, 0.557, 0.133);
    const knee = G(base, 0, -1.311, 0);
    joint(knee, 0, 0, 0, 0.235, 0.417);
    box(knee, A, 0, -0.729, 0, 0.21, 1.35, 0.219);
    for (const y of [-0.478, -1.135])
      box(knee, K, -s * 0.097, y, 0, 0.437, 0.197, 0.516, 0.045);
    box(knee, I, 0, -1.523, 0.199, 0.46, 0.132, 0.965);
    box(knee, O, 0, -1.519, 0.691, 0.437, 0.104, 0.065);
    return { base, knee };
  });
  const waist = box(g, I, 0, 3.238, -0.24, 1.41, 0.445, 0.38, 0.15);
  box(g, S, 0, 3.352, -0.366, 1.022, 0.479, 0.353, 0.122);
  return result(waist, legs[1].knee, legs[0].base, ([a]) =>
    legs.forEach(({ base, knee }) => {
      base.rotation.x = (-a * D) / 2;
      knee.rotation.x = a * D;
    }),
  );
}
function rcm(g) {
  box(g, I, 0, 0.116, 0, 3.17, 0.199, 1.662);
  C(g, W, -1.32, 1.92, -0.511, 0.166, 3.587);
  shaft(G(g, -1.32, 0, -0.51), 0.155, 0.29);
  const pivot = G(g, 0.33, 1.81, 0),
    tube = G(pivot);
  R(g, O, 0.33, 1.81, 0, 0.213, 0.065);
  box(g, K, -0.59, 1.81, -0.013, 1.49, 0.12, 0.119);
  const slide = G(pivot, 0, 1.27, -0.275);
  box(slide, I, 0, 0.032, 0, 0.29, 1.36, 0.289);
  box(tube, W, 0, 1.815, 0, 0.374, 0.807, 0.429, 0.109);
  C(tube, A, 0, 0.002, 0, 0.039, 3.03);
  C(tube, K, 0, -1.521, 0, 0.067, 0.113);
  const upper = rod(g, W, 0.113);
  return result(slide, pivot, G(tube, 0, -1.583, 0), ([a, d, e]) => {
    pivot.rotation.z = a * D;
    pivot.position.x = 0.33 + e / 119;
    tube.position.y = 1.58 - d / 119;
    upper(
      [-1.32, 3.473, -0.51],
      [pivot.position.x - 1.27 * sin(a * D), 1.81 + 1.27 * cos(a * D), -0.275],
    );
  });
}

function pipe(g) {
  const body = G(g, 0, 1.43, 0);
  C(body, W, 0, 0, 0, 0.496, 2.875, "z");
  C(body, K, 0, 0, 1.35, 0.485, 0.41, "z");
  eye(body, 0, 0, 1.57, 0.312);
  for (const s of sides) R(body, O, 0, 0, s * 1.158, 0.507, 0.062, "z");
  const arms = Array.from({ length: 3 }, (_, i) => {
    const q = G(body);
    q.rotation.z = (i * 2 * PI) / 3;
    const truck = G(q);
    box(truck, I, 0, 0, 0, 0.221, 0.119, 2.385);
    const ws = sides.map((s) => wheel(truck, 0, 0, s * 1.091, 0.208, 0.188));
    const links = sides.map(() => rod(q, A, 0.077));
    return { truck, ws, links };
  });
  return result(G(body, 0, 0, 1.649), arms[0].truck, arms[2].ws[1], ([d], t) =>
    arms.forEach(({ truck, ws, links }) => {
      truck.position.y = Math.min(d, 330) / 230 - 0.22;
      links.forEach((set, i) => {
        const k = sides[i];
        set([0, 0.398, k * 0.177], [0, truck.position.y, k * 0.915]);
        ws[i].rotation.z = -2 * t;
      });
    }),
  );
}
function wall(g) {
  const p = G(g, 0, 1.49, 0);
  box(p, I, 0, 0, -0.75, 3.42, 3.074, 0.087);
  for (const s of sides) {
    box(p, K, s * 1.018, 0, -0.372, 0.368, 2.348, 0.586, 0.16);
    for (let j = -6; j <= 6; j++)
      box(p, A, s * 1.015, j * 0.171, -0.069, 0.348, 0.04, 0.072);
  }
  C(p, S, 0, 0, -0.21, 0.989, 0.711, "z");
  R(p, O, 0, 0, 0.163, 0.885, 0.068, "z");
  C(p, I, 0, 0, 0.17, 0.756, 0.118, "z");
  const rotor = G(p, 0, 0, 0.264);
  for (let i = 0; i < 11; i++) {
    const a = (i * 2 * PI) / 11;
    box(
      rotor,
      A,
      0.396 * cos(a),
      0.396 * sin(a),
      0,
      0.556,
      0.086,
      0.096,
    ).rotation.z = a + 0.41;
  }
  C(rotor, K, 0, 0, 0.074, 0.209, 0.136, "z");
  C(rotor, O, 0, 0, 0.161, 0.128, 0.055, "z");
  lens(p, 0, 1.092, -0.201);
  return result(
    G(p, 0.975, -0.586, 0),
    rotor,
    G(p, 0.01, 1.097, -0.13),
    ([a], t) => (rotor.rotation.z = -t * a * 1.7),
  );
}
function planet(g) {
  const p = G(g, 0, 1.17, 0);
  box(p, I, 0, 0, 0, 1.699, 0.502, 2.596, 0.126);
  box(p, S, 0, 0.252, 0, 1.787, 0.227, 2.662, 0.075);
  for (const s of sides) {
    box(p, K, s * 0.48, 0.411, -0.27, 0.779, 0.082, 1.702);
    for (let i = 0; i < 6; i++)
      box(p, rubber, s * 0.48, 0.469, i * 0.257 - 0.917, 0.724, 0.021, 0.227);
  }
  C(p, W, 0, 1.017, 0.715, 0.119, 1.35);
  const head = lens(p, 0, 1.716, 0.715, 1.04);
  const wheels = [];
  for (const s of sides) {
    const x = s * 1.103;
    for (const z of [-1.447, 0, 1.447])
      wheels.push(wheel(p, x, -0.725, z, 0.432, 0.322));
    for (const [[z1, y1], [z2, y2]] of [
      [
        [0, 0.295],
        [-0.728, -0.169],
      ],
      [
        [0, 0.295],
        [1.447, -0.725],
      ],
      [
        [-0.728, -0.169],
        [0, -0.725],
      ],
      [
        [-0.728, -0.169],
        [-1.447, -0.725],
      ],
    ])
      bar(p, A, [x, y1, z1], [x, y2, z2], 0.088);
    C(p, O, s * 0.988, 0.276, 0, 0.173, 0.45, "x");
  }
  return result(head, G(p, 1.12, -0.195, -0.728), wheels[5], ([a], t) => {
    p.rotation.x = -a * D;
    p.position.y = 1.17 + 1.38 * sin(a * D);
    wheels.forEach((w) => (w.rotation.z = -t * 0.75));
  });
}
function orbit(g) {
  const body = G(g, 0, 1.312, 0);
  box(body, W, 0, 0, 0, 1.705, 1.669, 1.514, 0.271);
  for (const s of sides) {
    box(body, I, 0.764 * s, 0, 0, 0.375, 1.754, 1.627, 0.151);
    for (const k of sides) {
      C(body, K, 0.765 * s, 0.443 * k, 0.819, 0.158, 0.085, "z");
      R(body, O, 0.765 * s, 0.443 * k, 0.867, 0.152, 0.016, "z");
      R(body, A, s * 0.969, 0.327 * k, 0, 0.203, 0.034, "x");
    }
  }
  lens(body, 0, 0.304, 0.773, 0.939);
  box(body, B, 0, -0.263, 0.782, 0.977, 0.472, 0.103, 0.044);
  for (const s of sides)
    box(body, light, 0, -0.256 + 0.076 * s, 0.84, 0.68, 0.047, 0.023);
  const arm = G(body, 0, 0.938, 0);
  shaft(body, 0.826, 0.236);
  box(arm, I, 0.616, 0.17, 0, 1.373, 0.149, 0.171);
  C(arm, O, 1.33, 0.17, 0, 0.148, 0.215);
  box(arm, S, 1.667, 0.17, 0, 0.621, 0.133, 0.154);
  for (const s of sides) box(arm, K, 2, 0.17, 0.11 * s, 0.211, 0.16, 0.049);
  return result(
    G(body, 0.766, 0.47, 0.801),
    G(body, 0, 0.3, 0.771),
    G(arm, 2, 0.17, 0),
    ([a, b, c]) => {
      body.rotation.y = (-a * c * D) / (b + c);
      arm.rotation.y = a * D;
    },
  );
}
function farm(g) {
  const posts = sides.map((s) => {
    const q = G(g);
    box(q, W, 0, 1.201, 0, 0.274, 1.849, 0.72);
    box(q, I, 0, 0.425, 0, 0.285, 0.343, 2.367);
    box(q, O, 0, 1.743, 0, 0.306, 0.228, 0.742);
    const ws = sides.map((k) => wheel(q, 0, 0.364, k * 0.989, 0.363, 0.245));
    return { s, q, ws };
  });
  box(g, K, 0, 2.136, 0, 3.165, 0.177, 0.773);
  box(g, S, 0, 2.285, 0, 1.37, 0.197, 0.71);
  sensor(g, 0, 2.394, 0, 0.209);
  const head = lens(g, 0, 1.928, 0.197, 0.707);
  head.rotation.x = PI / 2;
  const row = G(g);
  for (let i = 0; i < 7; i++) {
    const p = G(row, 0, 0, i * 0.387 - 1.125);
    C(p, I, 0, 0.235, 0, 0.027, 0.477);
    for (const s of sides)
      ell(p, rubber, s * 0.216, 0.498, 0, 0.267, 0.071, 0.132).rotation.z =
        s * 0.443;
  }
  return result(
    G(posts[1].q, 0, 1.743, 0),
    head,
    G(row, 0, 0.52, 0),
    ([b, w, h], t) => {
      posts.forEach(({ q, s, ws }) => {
        q.position.x = s * b * 0.9;
        ws.forEach((p) => (p.rotation.z = -t));
      });
      row.scale.set(w * 1.91, (1.82 - h) / 0.666, 1);
    },
  );
}
function digger(g) {
  box(g, I, 0, 0.583, 0, 1.18, 0.681, 1.29, 0.134);
  for (const s of sides) {
    box(g, K, 0, 0.292, 0.663 * s, 2.17, 0.555, 0.372, 0.234);
    for (let j = -2; j <= 2; j++)
      C(g, A, 0.397 * j, 0.284, 0.86 * s, 0.164, 0.046, "z");
    for (let j = -6; j <= 6; j++)
      box(g, I, 0.133 * j, 0.561, 0.66 * s, 0.083, 0.052, 0.4);
  }
  shaft(g, 0.829, 0.668);
  box(g, O, -0.17, 1.307, 0, 1.682, 0.582, 1.364, 0.128);
  box(g, K, -0.383, 1.876, -0.328, 0.761, 0.791, 0.698, 0.113);
  box(g, S, -0.383, 2.267, -0.328, 0.817, 0.093, 0.75);
  const upper = G(g, 0.29, 1.364, 0.316),
    fore = G(upper, 1.914, 0, 0);
  for (const [p, l] of [
    [upper, 1.914],
    [fore, 1.392],
  ]) {
    box(p, W, l * 0.5, 0, 0, l, 0.268, 0.258, 0.067);
    joint(p, 0, 0, 0, 0.209, 0.351, "z");
    C(p, I, l * 0.339, 0.2, 0, 0.056, l * 0.571, "x");
    C(p, A, l * 0.741, 0.2, 0, 0.032, l * 0.31, "x");
  }
  const bucket = G(fore, 1.392, 0, 0);
  C(bucket, I, 0, 0, 0, 0.34, 0.724, "z");
  box(bucket, K, -0.168, -0.228, 0, 0.534, 0.118, 0.8);
  R(bucket, O, 0, 0, 0.366, 0.231, 0.049, "z");
  return result(upper, fore, bucket, ([a, b]) => {
    upper.rotation.z = a * D;
    fore.rotation.z = -b * D;
    bucket.rotation.z = (b - a) * D;
  });
}
function cleaner(g) {
  C(g, I, 0, 0.367, 0, 1.31, 0.434);
  C(g, O, 0, 0.552, 0, 1.32, 0.117);
  C(g, S, 0, 0.683, 0, 1.295, 0.184);
  sensor(g, 0, 0.798, -0.331, 0.342);
  lens(g, 0, 0.454, 1.263);
  const brushes = sides.map((s) => {
    const q = G(g, 0, 0.111, 0.882);
    C(q, I, 0, 0, 0, 0.184, 0.175);
    for (let j = 0; j < 4; j++) {
      const a = (j * PI) / 2;
      box(
        q,
        O,
        0.281 * cos(a),
        0,
        0.281 * sin(a),
        0.571,
        0.046,
        0.086,
      ).rotation.y = -a;
    }
    return q;
  });
  return result(
    G(g, 0, 1.068, -0.331),
    G(g, 0, 0.45, 1.318),
    brushes[1],
    ([w, , v], t) =>
      brushes.forEach((q, i) => {
        q.position.x = sides[i] * (w / 34 - 0.478);
        q.rotation.y = sides[i] * t * v * 9;
      }),
  );
}
function swarm(g) {
  const units = Array.from({ length: 12 }, (_, i) => {
    const q = G(g);
    C(q, K, 0, 0.147, 0, 0.231, 0.238);
    C(q, i ? S : O, 0, 0.294, 0, 0.246, 0.127);
    C(q, B, 0, 0.381, 0, 0.147, 0.062);
    box(q, light, 0, 0.42, 0.05, 0.042, 0.032, 0.178);
    return q;
  });
  const links = [];
  for (let i = 0; i < 12; i++)
    for (let j = i + 1; j < 12; j++)
      links.push({ i, j, draw: rod(g, light, 0.008) });
  return result(units[0], units[1], units[3], ([a, r, l], t) => {
    units.forEach((q, i) => {
      const k = (i * 2 * PI) / a + t * 0.27;
      q.visible = i < a;
      q.position.set(r * sin(k), 0, r * cos(k));
      q.rotation.y = k + PI / 2;
    });
    links.forEach(({ i, j, draw }) => {
      const p = units[i].position,
        v = units[j].position;
      const link = draw([p.x, 0.135, p.z], [v.x, 0.135, v.z]);
      link.visible = j < a && p.distanceTo(v) <= l + 1e-9;
    });
  });
}
export const make = {
  cobot,
  twin,
  stewart,
  ack: (g) => vehicle(g, "ack"),
  omni: (g) => vehicle(g, "omni"),
  lift,
  balance,
  hex: (g) => legs(g, false),
  wheelleg: (g) => legs(g, true),
  snake,
  wing: (g) => airframe(g, false),
  tilt: (g) => airframe(g, true),
  usv,
  auv: (g) => submarine(g, false),
  glide: (g) => submarine(g, true),
  hand,
  soft: (g) => flex(g, true),
  tendon: (g) => flex(g, false),
  exo,
  rcm,
  pipe,
  wall,
  planet,
  orbit,
  farm,
  digger,
  clean: cleaner,
  swarm,
};
export const cameras = {
  cobot: [0.1, 1.65, 4.52, 0.47, 0.25],
  twin: [0, 1.37, 4.45, 0.49, 0.37],
  stewart: [0, 1.33, 4, 0.4, 0.31],
  ack: [0, 0.85, 4.08, 0.724, 0.425],
  omni: [0, 0.78, 3.85, 0.639, 0.45],
  lift: [0, 1.5, 4.74, 0.806, 0.29],
  balance: [0, 1.36, 3.64, 0.593, 0.22],
  hex: [0, 1, 4.16, 0.622, 0.422],
  wheelleg: [0, 1.14, 3.6, 0.756, 0.362],
  snake: [0, 0.32, 4.36, 0.29, 0.84],
  wing: [0, 1.62, 5.76, 0.71, 0.51],
  tilt: [0, 1.72, 6.38, 0.69, 0.49],
  usv: [0, 0.92, 5.11, 0.742, 0.35],
  auv: [0, 0.826, 4.412, 1.019, 0.4],
  glide: [0, 1.65, 4.86, 0.856, 0.317],
  hand: [0, 1.59, 4.36, 0.373, 0.263],
  soft: [0, 1.34, 3.5, 0.817, 0.25],
  tendon: [0.492, 1.43, 3.966, 0.59, 0.218],
  exo: [0, 1.936, 4.453, 0.613, 0.205],
  rcm: [0, 2.173, 5.456, 0.449, 0.236],
  pipe: [0, 1.522, 4.392, 0.891, 0.27],
  wall: [0, 1.543, 4, 0.369, 0.26],
  planet: [0, 1.635, 5.14, 0.63, 0.339],
  orbit: [0.338, 1.495, 4.253, 0.53, 0.268],
  farm: [0, 1.443, 4.22, 0.695, 0.261],
  digger: [1.03, 1.642, 5.047, 0.59, 0.219],
  clean: [0, 0.63, 3.618, 0.58, 0.55],
  swarm: [0, 0.219, 4.746, 0.39, 0.876],
};
