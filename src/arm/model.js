import { Matrix4, Vector3, Quaternion, Euler, MathUtils } from "three";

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
  const a = M.elements,
    cp = Math.hypot(a[0], a[1]);
  // Choose roll=0 at the ZYX singularity. Away from it, preserve small pitch offsets.
  const roll = cp < 1e-10 ? 0 : Math.atan2(a[6], a[10]);
  const yaw = cp < 1e-10 ? Math.atan2(-a[4], a[5]) : Math.atan2(a[1], a[0]);
  return [roll / rad, Math.atan2(-a[2], cp) / rad, yaw / rad];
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

export function unitQuaternion(xyzw) {
  if (xyzw.length !== 4 || !xyzw.every(Number.isFinite))
    throw Error("四元数需要四个有效分量。");
  const norm = Math.hypot(...xyzw);
  if (!Number.isFinite(norm) || norm < 1e-12)
    throw Error("四元数长度不能为零，请检查 X、Y、Z、W。");
  return new Quaternion(...xyzw.map((v) => v / norm));
}
export const orientation = (m) =>
  new Quaternion().setFromRotationMatrix(m).normalize().toArray();
export const rotationMatrix = (xyzw) =>
  identity().makeRotationFromQuaternion(unitQuaternion(xyzw));

export function fromRotationVector(xyz) {
  const axis = new Vector3(...xyz),
    angle = axis.length();
  return angle
    ? new Quaternion().setFromAxisAngle(axis.normalize(), angle).toArray()
    : [0, 0, 0, 1];
}

// Principal SO(3) logarithm. Antipodal unit quaternions describe the same rotation.
function logRotation(q) {
  const v = new Vector3(q.x, q.y, q.z),
    s = v.length();
  if (s < 1e-14) return v.set(0, 0, 0);
  const flip = q.w < 0 || (q.w === 0 && (q.x || q.y || q.z) < 0);
  return v.multiplyScalar(((flip ? -2 : 2) * Math.atan2(s, Math.abs(q.w))) / s);
}
export const rotationVector = (xyzw) =>
  logRotation(unitQuaternion(xyzw)).toArray();

const dot = (u, v) => u.reduce((a, x, i) => a + x * v[i], 0);
// Solve (J Jᵀ + λ² I)u = e via Cholesky in task space (3 or 6 rows).
function dampedStep(columns, e, damping) {
  const n = e.length;
  const a = Array.from({ length: n }, () => new Float64Array(n));
  const u = e.slice();
  for (let i = 0; i < n; i++) {
    for (let j = 0; j <= i; j++) {
      let x = i === j ? damping * damping : 0;
      for (const c of columns) x += c[i] * c[j];
      for (let k = 0; k < j; k++) x -= a[i][k] * a[j][k];
      a[i][j] = i === j ? Math.sqrt(x) : x / a[j][j];
    }
    for (let j = 0; j < i; j++) u[i] -= a[i][j] * u[j];
    u[i] /= a[i][i];
  }
  for (let i = n - 1; i >= 0; i--) {
    for (let j = i + 1; j < n; j++) u[i] -= a[j][i] * u[j];
    u[i] /= a[i][i];
  }
  return columns.map((c) => dot(c, u));
}

export const positionTolerance = 0.1; // millimetres
export const angleTolerance = 0.1; // degrees

// XYZ in mm, optional target orientation as [x,y,z,w] in the base frame.
export function inverse(model, target, xyzw = null, { local = false } = {}) {
  const fk = compile(model),
    goal = new Vector3(...target),
    L = reach(model);
  const desired = xyzw == null ? null : unitQuaternion(xyzw);
  const start = values(model),
    weight = 0.35;
  function residual(m) {
    const p = position(m),
      dp = goal.clone().sub(p);
    const error = dp.length(),
      e = dp.multiplyScalar(1 / L).toArray();
    let angleError = 0;
    if (desired) {
      const current = new Quaternion().setFromRotationMatrix(m).normalize();
      // Spatial error matches the world-space axes in the geometric Jacobian.
      const dr = logRotation(desired.clone().multiply(current.invert()));
      angleError = dr.length() / rad;
      e.push(...dr.multiplyScalar(weight).toArray());
    }
    const ok = error <= positionTolerance && angleError <= angleTolerance;
    return { p, e, error, angleError, ok, cost: dot(e, e) };
  }
  let best = null;
  for (let attempt = 0; attempt < (local ? 1 : desired ? 48 : 9); attempt++) {
    const q = attempt ? sampleQ(fk.steps, attempt, []) : start.slice();
    let damping = 0.02;
    for (let n = 0; n < (local ? 25 : 100); n++) {
      const trace = [];
      const { p, e, error, angleError, ok, cost } = residual(
        fk.evaluate(q, trace),
      );
      if (!best || (ok && !best.ok) || (ok === best.ok && cost < best.cost)) {
        const solution = q.map((v, i) => {
          const s = fk.steps[i];
          if (s.kind !== "R") return v;
          const nearest = clamp(
            Math.round((start[i] - v) / 360),
            Math.ceil((s.lo - v) / 360),
            Math.floor((s.hi - v) / 360),
          );
          return v + 360 * nearest;
        });
        best = { q: solution, error, angleError, ok, cost };
      }
      if (error < 0.001 && angleError < 0.001) return best;
      const jac = trace.map(({ pivot, axis }, i) => {
        const s = fk.steps[i];
        if (s.kind === "F" || s.hi === s.lo) return Array(e.length).fill(0);
        const linear =
          s.kind === "P"
            ? axis
            : axis
                .clone()
                .cross(p.clone().sub(position(pivot)))
                .multiplyScalar(1 / L);
        const c = linear.toArray();
        if (desired)
          c.push(
            ...(s.kind === "R"
              ? axis.multiplyScalar(weight).toArray()
              : [0, 0, 0]),
          );
        return c;
      });
      // If an axis at a hard stop points out of range, solve again on the remaining axes.
      let delta;
      for (let pass = 0; pass <= jac.length; pass++) {
        delta = dampedStep(jac, e, damping);
        let blocked = false;
        delta.forEach((v, i) => {
          const s = fk.steps[i];
          if ((q[i] <= s.lo && v < 0) || (q[i] >= s.hi && v > 0)) {
            jac[i].fill(0);
            blocked = true;
          }
        });
        if (!blocked) break;
      }
      const peak = Math.max(0, ...delta.map(Math.abs));
      if (peak < 1e-12) break;
      const gain = Math.min(1, 0.45 / peak);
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
      if (residual(fk.evaluate(next)).cost < cost) {
        q.splice(0, q.length, ...next);
        damping = Math.max(0.00001, damping * 0.65);
      } else if ((damping *= 3) > 4) break;
    }
    if (best.ok) break;
  }
  return best;
}
