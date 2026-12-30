import { Matrix4, Vector3, Euler, MathUtils } from "three";

export const rad = Math.PI / 180;
export const clamp = MathUtils.clamp;
export const limit = 24;
export const identity = () => new Matrix4();
export const zAxis = [0, 0, 1];
export function joint(name, kind = "R", form = "xyz") {
  return {
    name,
    kind,
    form,
    lo: kind === "P" ? 0 : -180,
    hi: kind === "P" ? 200 : 180,
    q: 0,
    xyz: [0, 0, 0],
    rpy: [0, 0, 0],
    axis: [...zAxis],
    theta: 0,
    d: 0,
    a: 0,
    alpha: 0,
  };
}
const dh = (name, d, a, alpha, lo, hi, q, theta = 0, kind = "R") => ({
  ...joint(name, kind, "dh"),
  d,
  a,
  alpha,
  lo,
  hi,
  q,
  theta,
});
const base = () => dh("基座", 200, 52, 90, -170, 170, 10);
const arm = () => dh("肩关节", 0, 350, 0, -35, 155, 72);
const wrist = () => dh("法兰", 97, 0, 0, -360, 360, 20);
export const presets = [
  [
    "scara",
    "SC-04 · 四轴 SCARA",
    () => [
      dh("大臂", 325, 300, 0, -145, 145, 42),
      dh("小臂", 0, 245, 180, -150, 150, -76),
      dh("升降轴", 18, 0, 0, 0, 200, 85, 0, "P"),
      dh("法兰", 62, 0, 0, -360, 360, 28),
    ],
  ],
  [
    "five",
    "RV-05 · 五轴桌面臂",
    () => [
      base(),
      arm(),
      dh("肘关节", 0, 275, 0, -155, 25, -94),
      dh("腕部俯仰", 0, 30, 90, -110, 110, 42),
      wrist(),
    ],
  ],
  [
    "six",
    "RV-06 · 六轴工业臂",
    () => [
      base(),
      arm(),
      dh("肘关节", 0, 68, 90, -155, 50, -87, 90),
      dh("腕部旋转", 287, 0, -90, -180, 180, 5),
      dh("腕部俯仰", 66, 0, 90, -120, 120, -46),
      wrist(),
    ],
  ],
  [
    "seven",
    "RV-07 · 七轴协作臂",
    () => [
      dh("基座", 208, 0, -90, -170, 170, -12),
      dh("肩部俯仰", 0, 0, 90, -115, 115, 27),
      dh("上臂旋转", 320, 0, -90, -170, 170, 12),
      dh("肘关节", 0, 0, 90, -10, 150, 78),
      dh("前臂旋转", 277, 0, -90, -175, 175, -18),
      dh("腕部俯仰", 0, 0, 90, -120, 120, 39),
      wrist(),
    ],
  ],
  [
    "plane",
    "RR-02 · 平面二连杆",
    () => [
      dh("基座", 0, 300, 0, -180, 180, 62),
      dh("肘关节", 0, 200, 0, -180, 180, -87),
    ],
  ],
  ["blank", "从空白开始", () => []],
];
export function preset(id = "six") {
  const [, name, make] = presets.find((p) => p[0] === id);
  return { name, rows: make(), tcp: [0, 0, 0], origin: id };
}
export function validate(m) {
  const check = (yes, msg) => {
    if (!yes) throw Error(msg);
  };
  const scalar = (x) => Number.isFinite(x) && Math.abs(x) <= 1e6;
  const vector = (v) => Array.isArray(v) && v.length === 3 && v.every(scalar);
  check(
    m &&
      typeof m.name === "string" &&
      Array.isArray(m.rows) &&
      m.rows.length <= limit &&
      vector(m.tcp),
    "模型格式不正确或超过 24 个关节。",
  );
  m.rows.forEach((j, i) => {
    const label = "第 " + (i + 1) + " 行";
    check(
      j &&
        typeof j.name === "string" &&
        ["R", "P", "F"].includes(j.kind) &&
        ["dh", "mdh", "xyz"].includes(j.form),
      label + "关节类型或约定无效。",
    );
    check(
      [j.xyz, j.rpy, j.axis].every(vector) &&
        [j.lo, j.hi, j.q, j.theta, j.d, j.a, j.alpha].every(scalar),
      label + "参数必须是有限数值（绝对值 ≤ 10⁶）。",
    );
    check(
      j.kind === "F" || j.form !== "xyz" || Math.hypot(...j.axis) > 1e-9,
      label + "运动轴不能是零向量。",
    );
    check(j.lo <= j.hi, label + "下限不能大于上限。");
    j.q = j.kind === "F" ? 0 : clamp(j.q, j.lo, j.hi);
  });
  return m;
}

export function frame(xyz, rpy) {
  return identity()
    .makeRotationFromEuler(new Euler(...rpy.map((x) => x * rad), "ZYX"))
    .setPosition(...xyz);
}
export function angles(M) {
  const e = new Euler().setFromRotationMatrix(M, "ZYX");
  return [e.x / rad, e.y / rad, e.z / rad];
}
// All representations become: fixed transform · motion(axis,q) · fixed transform.
// Standard DH: Rz(theta) Tz(d) Tx(a) Rx(alpha). Craig MDH moves Tx/Rx first.
export function compile(m) {
  const steps = m.rows.map((j) => {
    const x = identity()
      .makeRotationX(j.alpha * rad)
      .setPosition(j.a, 0, 0);
    const z = identity()
      .makeRotationZ(j.theta * rad)
      .setPosition(0, 0, j.d);
    const xyz = j.form === "xyz";
    return {
      kind: j.kind,
      lo: j.lo,
      hi: j.hi,
      axis: new Vector3(...(xyz ? j.axis : zAxis)).normalize(),
      before: xyz ? frame(j.xyz, j.rpy) : j.form === "mdh" ? x.multiply(z) : z,
      after: j.form === "dh" ? x : identity(),
    };
  });
  const tcp = identity().makeTranslation(...m.tcp),
    matrix = identity(),
    motion = identity();
  function evaluate(q, trace) {
    matrix.identity();
    for (let i = 0; i < steps.length; i++) {
      const { axis, kind, before, after } = steps[i];
      matrix.multiply(before);
      const pivot = trace && matrix.clone();
      if (kind === "R")
        matrix.multiply(motion.makeRotationAxis(axis, q[i] * rad));
      if (kind === "P")
        matrix.multiply(
          motion.makeTranslation(axis.x * q[i], axis.y * q[i], axis.z * q[i]),
        );
      matrix.multiply(after);
      if (trace)
        trace.push({
          pivot,
          axis: axis.clone().transformDirection(pivot),
          end: matrix.clone(),
        });
    }
    // Reuse the output in the sampler; callers retaining a result must clone it.
    return matrix.multiply(tcp);
  }
  return { steps, evaluate };
}
export const position = (m) => new Vector3().setFromMatrixPosition(m);
export const values = (m) => m.rows.map((j) => j.q);
export const reach = (m) =>
  Math.max(
    1,
    Math.hypot(...m.tcp) +
      m.rows.reduce(
        (s, j) =>
          s +
          (j.form === "xyz"
            ? Math.hypot(...j.xyz)
            : Math.abs(j.a) + Math.abs(j.d)) +
          (j.kind === "P" ? Math.max(Math.abs(j.lo), Math.abs(j.hi)) : 0),
        0,
      ),
  );
const primes = [
  2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71,
  73, 79, 83, 89,
];
function halton(n, b) {
  let h = 0,
    f = 1;
  while (n > 0) {
    f /= b;
    h += (n % b) * f;
    n = Math.floor(n / b);
  }
  return h;
}
function sampleQ(steps, n, q) {
  for (let i = 0; i < steps.length; i++) {
    const s = steps[i];
    q[i] = s.kind === "F" ? 0 : s.lo + (s.hi - s.lo) * halton(n, primes[i]);
  }
  return q;
}
export function sampler(model, count) {
  const fk = compile(model),
    q = [],
    xyz = new Float32Array(count * 3);
  const min = [Infinity, Infinity, Infinity],
    max = [-Infinity, -Infinity, -Infinity];
  let radius = 0,
    index = 0;
  return {
    xyz,
    min,
    max,
    count,
    get radius() {
      return radius;
    },
    get progress() {
      return index / count;
    },
    pose: (i) => sampleQ(fk.steps, i + 1, []),
    advance(n) {
      const stop = Math.min(index + n, count);
      for (; index < stop; index++) {
        const a = fk.evaluate(sampleQ(fk.steps, index + 1, q)).elements;
        for (let k = 0; k < 3; k++) {
          const v = a[12 + k];
          xyz[3 * index + k] = v;
          min[k] = Math.min(min[k], v);
          max[k] = Math.max(max[k], v);
        }
        radius = Math.max(radius, Math.hypot(a[12], a[13]));
      }
      return this;
    },
  };
}

// Damped least squares on translation only. Normalize prismatic steps by reach.
export function inverse(model, target) {
  const fk = compile(model),
    goal = new Vector3(...target),
    L = reach(model);
  let best = { q: values(model), error: Infinity };
  for (let attempt = 0; attempt < 9; attempt++) {
    const q = attempt ? sampleQ(fk.steps, attempt, []) : values(model);
    let damping = 0.02;
    for (let n = 0; n < 110; n++) {
      const trace = [],
        p = position(fk.evaluate(q, trace)),
        e = goal.clone().sub(p);
      const error = e.length();
      if (error < best.error) best = { q: q.slice(), error };
      if (error < 0.05) return best;
      const jac = trace.map(({ pivot, axis }, i) => {
        const s = fk.steps[i];
        if (s.kind === "F" || s.lo === s.hi) return new Vector3();
        return s.kind === "P"
          ? axis.multiplyScalar(L)
          : axis.cross(p.clone().sub(position(pivot)));
      });
      const gram = identity(),
        a = gram.elements;
      a[0] = a[5] = a[10] = (damping * L) ** 2;
      for (const v of jac) {
        const c = v.toArray();
        for (let i = 0; i < 3; i++)
          for (let k = 0; k < 3; k++) a[4 * i + k] += c[i] * c[k];
      }
      const u = e.applyMatrix4(gram.invert());
      const delta = jac.map((v) => v.dot(u));
      const gain = Math.min(1, 0.4 / Math.max(...delta.map(Math.abs), 1e-10));
      const next = q.map((x, i) => {
        const s = fk.steps[i];
        return s.kind === "F"
          ? 0
          : clamp(
              x + gain * delta[i] * (s.kind === "P" ? L : 1 / rad),
              s.lo,
              s.hi,
            );
      });
      if (position(fk.evaluate(next)).distanceTo(goal) < error) {
        q.splice(0, q.length, ...next);
        damping = Math.max(0.00005, damping * 0.7);
      } else if ((damping *= 3) > 4) break;
    }
  }
  return best;
}
