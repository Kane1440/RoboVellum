import { ranges, calculations, waves } from "./atlas/variants.js";
const { PI, sin, cos, hypot, abs, sqrt } = Math,
  D = PI / 180;
// [label, min, max, default, increment, unit]
export const parameters = {
  ...ranges,
  six: [
    ["J1 基座回转", -150, 150, 0, 1, "°"],
    ["J2 肩部俯仰", -65, 20, -30, 1, "°"],
    ["J3 肘部俯仰", 0, 145, 108, 1, "°"],
    ["J4 前臂滚转", -180, 180, 0, 1, "°"],
    ["J5 腕部俯仰", -115, 115, 69, 1, "°"],
    ["J6 工具自转", -180, 180, 0, 1, "°"],
  ],
  car: [
    ["左轮线速度", -80, 80, 32, 1, "cm/s"],
    ["右轮线速度", -80, 80, 48, 1, "cm/s"],
    ["积分时长", 1, 10, 4, 1, "s"],
  ],
  human: [
    ["双膝屈曲角", 0, 105, 28, 1, "°"],
    ["质心水平偏移", -90, 90, 15, 1, "mm"],
    ["水平加速度", -2, 2, 0.6, 0.05, "m/s²"],
  ],
  wheeled: [
    ["立柱升程", 0, 32, 12, 1, "cm"],
    ["腰部偏航", -80, 80, 18, 1, "°"],
    ["双臂前摆", 0, 90, 40, 1, "°"],
    ["双手总负载", 0, 20, 8, 0.5, "kg"],
  ],
  dog: [
    ["足端前后行程", 8, 32, 22, 1, "cm"],
    ["步频", 0.5, 3, 1.2, 0.1, "Hz"],
    ["摆动高度", 2, 16, 8, 1, "cm"],
  ],
  tread: [
    ["左带速度", -65, 65, 15, 1, "cm/s"],
    ["右带速度", -65, 65, 49, 1, "cm/s"],
    ["等效轮距倍率", 1, 2.5, 1.35, 0.05, "×"],
  ],
  rover: [
    ["机械臂基座回转", -90, 90, 0, 1, "°"],
    ["肩部俯仰", -48, -18, -30, 1, "°"],
    ["底盘偏航误差", -5, 5, 1, 0.1, "°"],
    ["平移偏差", 0, 50, 5, 1, "mm"],
  ],
  scara: [
    ["第一关节", -90, 90, -20, 1, "°"],
    ["第二关节", -135, 135, 60, 1, "°"],
    ["垂直下探", 0, 150, 58, 1, "mm"],
    ["法兰自转", -180, 180, 0, 1, "°"],
  ],
  xyz: [
    ["X 横向位移", -280, 280, -90, 1, "mm"],
    ["Y 纵向位移", -90, 90, 20, 1, "mm"],
    ["Z 下探深度", 0, 112, 45, 1, "mm"],
    ["合成速度上限", 50, 550, 310, 10, "mm/s"],
  ],
  drone: [
    ["起飞质量", 0.5, 3, 1.4, 0.1, "kg"],
    ["横滚角", -20, 20, 8, 1, "°"],
    ["单桨最大推力", 3, 12, 6, 0.25, "N"],
  ],
  delta: [
    ["平台 X", -90, 90, 42, 1, "mm"],
    ["平台 Y", -90, 90, 25, 1, "mm"],
    ["向下距离", 345, 505, 425, 1, "mm"],
  ],
  rov: [
    ["总质量", 9, 15, 12, 0.1, "kg"],
    ["排水体积", 9, 15, 12, 0.1, "L"],
    ["流体密度", 990, 1040, 1025, 1, "kg/m³"],
  ],
};
export const defaults = (id) => parameters[id].map((p) => p[3]);
const amplitudes = {
  ...waves,
  six: [18, 7, -7, 32, 11, 53],
  human: [17],
  wheeled: [6, 16, 13],
  rover: [18, 6],
  scara: [28, -19, 43, 45],
  xyz: [99, 36, 39],
  drone: [0, 8],
  delta: [43, -35, 30],
};
export const cycle = (id, v, t) => {
  const amplitude = amplitudes[id];
  if (!amplitude || !t) return v;
  const f = sin(t * 1.5);
  return v.map((x, i) => {
    const [, lo, hi] = parameters[id][i];
    return Math.min(hi, Math.max(lo, x + (amplitude[i] || 0) * f));
  });
};
// Express the WebGL Y-up model in a right-handed Z-up frame. Lengths are mm.
export function forward(q) {
  const [a, b, c, d, e, f] = q.map((x) => x * D);
  let R = [
      [1, 0, 0],
      [0, 1, 0],
      [0, 0, 1],
    ],
    p = [0, 0, 236];
  function rotate(i, j, t) {
    R = R.map((row) => {
      const u = [...row];
      u[i] = row[i] * cos(t) + row[j] * sin(t);
      u[j] = row[j] * cos(t) - row[i] * sin(t);
      return u;
    });
  }
  const advance = (l) => (p = p.map((x, k) => x + R[k][2] * l));
  rotate(0, 1, a);
  rotate(2, 0, -b);
  advance(372);
  rotate(2, 0, -c);
  advance(506);
  rotate(0, 1, d);
  rotate(2, 0, -e);
  rotate(0, 1, f);
  advance(317);
  return { R, p };
}
const n = (v, k = 2) => Number(v.toFixed(k));
export function solve(id, v) {
  if (calculations[id]) return calculations[id](v);
  const [a, b, c, d] = v;
  switch (id) {
    case "six": {
      const { R, p } = forward(v);
      const mat = R.map((r, i) => [...r, p[i]]).concat([[0, 0, 0, 1]]);
      const front = 372 * sin(b * D) + 506 * sin((b + c) * D);
      const loss =
        Math.abs(sin(v[4] * D)) < 1e-7
          ? "腕部奇异"
          : Math.abs(sin(c * D)) < 1e-7
            ? "肘部奇异"
            : abs(front) < 1e-5
              ? "腕心位于轴线"
              : "非奇异";
      return {
        metrics: [
          ["X", n(p[0], 1) + " mm"],
          ["Y", n(p[1], 1) + " mm"],
          ["Z", n(p[2], 1) + " mm"],
          ["构型", p[2] < 0 ? "末端低于基面" : loss],
        ],
        mat,
      };
    }
    case "car": {
      const s = (a + b) / 200,
        w = (b - a) / 40,
        theta = w * c;
      const distance =
        s * c * (abs(theta) < 1e-8 ? 1 : sin(theta / 2) / (theta / 2));
      return {
        metrics: [
          ["前向速度", n(s, 3) + " m/s"],
          ["偏航角速度", n(w, 3) + " rad/s"],
          [
            "终点 (x, y)",
            n(distance * cos(theta / 2)) +
              " , " +
              n(distance * sin(theta / 2)) +
              " m",
          ],
          ["累计转角", n(theta / D, 1) + "°"],
        ],
      };
    }
    case "human": {
      const hip = 0.0958 + 0.688 * cos((a * D) / 2),
        h = hip + 0.155,
        z = b - (1000 * h * c) / 9.81;
      return {
        metrics: [
          ["踝至髋垂距", n((hip - 0.0958) * 1000, 1) + " mm"],
          ["质心高度估计", n(h, 3) + " m"],
          ["ZMP 前向位置", n(z, 1) + " mm"],
          ["距近端边界", n(Math.min(118 - z, z + 118), 1) + " mm"],
        ],
      };
    }
    case "wheeled": {
      const r =
        0.4 * cos(0.125) * (0.695 * sin(c * D) + 1.03 * sin(c * D + 0.34));
      const margin = 0.28 - (d * r * cos(b * D)) / (52 + d);
      return {
        metrics: [
          ["肩部高度", n(0.4 * (2.945 + a / 40)) + " m"],
          ["手部前伸", n(r * 1000, 1) + " mm"],
          ["负载俯仰矩", n(d * 9.81 * r * cos(b * D)) + " N·m"],
          ["前缘静态余量", n(1000 * margin, 1) + " mm"],
        ],
      };
    }
    case "dog": {
      const ext = hypot(a / 2, 34.625),
        k = 2 * Math.acos(ext / 45);
      return {
        metrics: [
          ["周期", n(1 / b, 3) + " s"],
          ["摆动时长", n(0.5 / b, 3) + " s"],
          ["最小膝屈角", n(k / D, 1) + "°"],
          ["峰值抬足速度", n((2 * PI * b * c) / 100) + " m/s"],
        ],
      };
    }
    case "tread": {
      const w = (b - a) / 46;
      return {
        metrics: [
          ["等效轮距", n(0.46 * c, 3) + " m"],
          ["理想偏航率", n(w, 3) + " rad/s"],
          ["修正偏航率", n(w / c, 3) + " rad/s"],
          ["2 s 航向差", n(((w - w / c) * 2) / D, 1) + "°"],
        ],
      };
    }
    case "rover": {
      const { p } = forward([a, b, 108, 0, 69, 0]);
      const x = (-0.97 + 0.84 * 0.712) * 200 + p[0] * 0.712,
        y = 24 + p[1] * 0.712,
        r = hypot(x, y);
      const err = 2 * r * abs(sin((c * D) / 2));
      return {
        metrics: [
          ["底盘至工具水平距", n(r, 1) + " mm"],
          ["转角引入偏差", n(err, 2) + " mm"],
          ["一阶近似", n(r * abs(c * D), 2) + " mm"],
          ["合成误差上界", n(err + d, 2) + " mm"],
        ],
      };
    }
    case "scara": {
      const u = a * D,
        w = (a + b) * D;
      return {
        metrics: [
          ["X", n(330 * cos(u) + 264 * cos(w), 1) + " mm"],
          ["Y", n(330 * sin(u) + 264 * sin(w), 1) + " mm"],
          ["相对下探", c.toFixed(1) + " mm"],
          ["平面雅可比行列式", n(330 * 264 * sin(b * D), 0) + " mm²"],
        ],
      };
    }
    case "xyz": {
      const s = hypot(a, b, c),
        acc = 800,
        tr = s <= (d * d) / acc,
        t = tr ? 2 * sqrt(s / acc) : s / d + d / acc;
      return {
        metrics: [
          ["空间线段", n(s) + " mm"],
          ["速度曲线", s === 0 ? "静止" : tr ? "三角形" : "梯形"],
          ["峰值速度", n(Math.min(d, sqrt(acc * s))) + " mm/s"],
          ["单程时间", n(t, 3) + " s"],
        ],
      };
    }
    case "delta": {
      const angles = deltaAngles(v);
      return {
        metrics: [
          ...angles.map((a, i) => [
            "支链 " + (i + 1),
            a == null ? "越界" : n(a / D, 1) + "°",
          ]),
          [
            "角度极差",
            n((Math.max(...angles) - Math.min(...angles)) / D, 1) + "°",
          ],
        ],
      };
    }
    case "rov": {
      const force = ((b * c) / 1000 - a) * 9.81;
      return {
        metrics: [
          ["浮力", n(b * c * 0.00981) + " N"],
          ["净上浮力", n(force) + " N"],
          ["中性排水量", n((a * 1000) / c, 3) + " L"],
          ["单台垂向补偿", n(-force / 4) + " N"],
        ],
      };
    }
    case "drone": {
      const force = (a * 9.81) / cos(b * D);
      return {
        metrics: [
          ["总推力需求", n(force) + " N"],
          ["单桨需求", n(force / 4) + " N"],
          ["推力余量", n(c * 4 - force) + " N"],
          ["横向加速度", n(9.81 * Math.tan(b * D)) + " m/s²"],
        ],
      };
    }
  }
}
export function deltaAngles([x, y, h]) {
  return [0, 1, 2].map((i) => {
    const u = (i * 2 * PI) / 3;
    const a = x * cos(u) + y * sin(u) - 150,
      b = y * cos(u) - x * sin(u);
    const ratio =
      (a * a + b * b + h * h + 190 ** 2 - 460 ** 2) / (380 * hypot(a, h));
    if (abs(ratio) > 1) return null;
    return Math.atan2(h, a) - Math.acos(ratio);
  });
}
