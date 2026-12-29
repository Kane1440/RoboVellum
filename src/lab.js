import { embodied } from "./embodied/lessons.js";
import { animateEmbodied } from "./embodied/labs.js";
const pi = Math.PI,
  tau = 2 * pi,
  rad = pi / 180,
  { sin, cos, atan2, abs, sqrt, hypot, min, max, floor, round, exp } = Math;
const O = "#fa591b",
  B = "#2870ce",
  K = "#203047",
  G = "#0c9276",
  R = "#d94040",
  L = "#cad4dd",
  A = "#79899a",
  W = "#fff";
const range = (n, f) => Array.from({ length: n }, (_, i) => f(i));
const fmt = (v, n = 2) => Number(v.toFixed(n)).toString();
const clamp = (v, l, h) => max(l, min(h, v));
const polar = ([x, y], r, a) => [x + r * cos(a), y + r * sin(a)];
const dist = ([x, y], [a, b]) => hypot(x - a, y - b);
const lerp = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t);
function segment(a, b, c) {
  let dx = b[0] - a[0],
    dy = b[1] - a[1];
  return dist(
    c,
    lerp(
      a,
      b,
      clamp(
        ((c[0] - a[0]) * dx + (c[1] - a[1]) * dy) / (dx * dx + dy * dy || 1),
        0,
        1,
      ),
    ),
  );
}
export function paint(ctx, id, v, time) {
  const [a, b, c] = v,
    t = time,
    p = t * tau,
    mid = [330, 168];
  let stats = [];
  const stat = (...vals) => (stats = vals);
  function path(points, color = K, w = 3, dotted = false, fill = false) {
    if (!points.length) return;
    ctx.beginPath();
    ctx.moveTo(...points[0]);
    for (let i = 1; i < points.length; i++) ctx.lineTo(...points[i]);
    ctx.setLineDash(dotted ? [6, 6] : []);
    ctx.strokeStyle = color;
    ctx.lineWidth = w;
    if (fill) {
      ctx.fillStyle = fill;
      ctx.closePath();
      ctx.fill();
    }
    ctx.stroke();
    ctx.setLineDash([]);
  }
  const line = (f, g, ...z) => path([f, g], ...z);
  function dot(q, r = 5, color = O, edge = null, w = 1.5) {
    ctx.beginPath();
    ctx.arc(...q, max(0.01, r), 0, tau);
    if (color) {
      ctx.fillStyle = color;
      ctx.fill();
    }
    if (edge) {
      ctx.lineWidth = w;
      ctx.strokeStyle = edge;
      ctx.stroke();
    }
  }
  function rect(x, y, w, h, col, r = 4) {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    ctx.fill();
  }
  function txt(q, s, col = K, size = 17, align = "center") {
    ctx.textBaseline = "middle";
    ctx.textAlign = align;
    ctx.font = "600 " + size + "px Manrope,system-ui,sans-serif";
    ctx.fillStyle = col;
    ctx.fillText(s, ...q);
  }
  function arrow(f, q, col = K, w = 3) {
    const angle = atan2(q[1] - f[1], q[0] - f[0]);
    line(f, q, col, w);
    path([polar(q, 11, angle + 2.6), q, polar(q, 11, angle - 2.6)], col, w);
  }
  function pivot(q, r = 14) {
    dot(q, r, W, K, 3);
    dot(q, r * 0.4, K);
  }
  function bar(f, g, col = K) {
    line(f, g, K, 23);
    line(f, g, col === K ? "#a7b5bf" : col, 17);
    pivot(f);
    pivot(g, 12);
  }
  function wheel(q, r, angle, n, col) {
    const pts = [];
    for (let i = 0; i < n; i++)
      for (const [k, s] of [
        [0, -4],
        [0.2, -4],
        [0.3, 4],
        [0.65, 4],
        [0.75, -4],
      ])
        pts.push(polar(q, r + s, ((k + i) * tau) / n + angle));
    path(pts, col, 2, false, col + "20");
    dot(q, r * 0.68, W, col, 2);
    for (let i = 0; i < 6; i++)
      dot(polar(q, r * 0.49, angle + (i * pi) / 3), r * 0.085, col);
    line(q, polar(q, r - 5, angle), col, 4);
    pivot(q, 10);
  }
  function gauge(q, r, n, angle) {
    dot(q, r, W, K, 2);
    for (let i = 0; i < n; i++) {
      const l = (tau * i) / n;
      line(polar(q, r - 3, l), polar(q, r - (i % 4 ? 10 : 16), l), A, 1.6);
    }
    line(q, polar(q, r - 13, angle), O, 5);
    pivot(q);
  }
  function chart(
    data,
    {
      lo,
      hi,
      x = "",
      y = "",
      labels = [],
      points = [],
      colors = [O, B, G],
    } = {},
  ) {
    const all = data.flat(),
      low = lo ?? min(0, ...all),
      high = hi ?? max(0.01, ...all);
    const H = high - low || 1;
    const mp = (z, w) => [78 + 535 * z, 276 - (215 * (w - low)) / H];
    for (let j = 0; j < 5; j++) {
      const k = low + (H * j) / 4;
      line(mp(0, k), mp(1, k), L, 1);
      txt([64, mp(0, k)[1]], fmt(k, 2), A, 14, "right");
    }
    if (low <= 0 && high >= 0) line(mp(0, 0), mp(1, 0), A, 1.5);
    txt([78, 28], y, A, 15, "left");
    txt([612, 306], x, A, 15, "right");
    data.forEach((vs, j) => {
      const pts = vs.map((w, i) => mp(i / (vs.length - 1), w));
      const k = floor((pts.length - 1) * t);
      path(pts, colors[j], j === 0 ? 3.5 : 2.3, j > 0);
      dot(pts[k], 5, colors[j], W);
      if (labels[j]) {
        line([310 + 157 * j, 28], [330 + 157 * j, 28], colors[j], 3, j > 0);
        txt([340 + 157 * j, 28], labels[j], K, 15, "left");
      }
    });
    for (const [z, w] of points) dot(mp(z, w), 5, O, W, 1.4);
    line(mp(t, low), mp(t, high), K + "50", 1.5);
  }
  function car(q, yaw = 0) {
    ctx.save();
    ctx.translate(...q);
    ctx.rotate(yaw);
    rect(-15, -12, 30, 24, W);
    rect(-12, -16, 23, 6, K);
    rect(-12, 10, 23, 6, K);
    arrow([-7, 0], [17, 0], O, 3);
    ctx.restore();
  }
  function trace(pts, col = O) {
    path(pts, col, 1.5, true);
    const index = floor((pts.length - 1) * t);
    path(pts.slice(0, index + 1), col, 4);
    dot(pts[index], 6, col, W);
    return pts[index];
  }
  ctx.clearRect(0, 0, 660, 338);
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  if (embodied[id])
    return animateEmbodied(id, v, t, {
      line,
      arrow,
      txt,
      rect,
      path,
      dot,
      bar,
    });
  switch (id) {
    case "gear": {
      const r = (144 * a) / max(a, b),
        s = (144 * b) / max(a, b);
      const x = 330 - s,
        y = 330 + r;
      const angle = (4 * p * c) / 60;
      wheel([x, 170], r, angle, a, O);
      wheel([y, 170], s, pi - (angle * a) / b + pi / b, b, K);
      stat(
        "减速比",
        fmt(b / a) + " ∶ 1",
        "输出转速",
        fmt((-c * a) / b) + " rpm",
      );
      break;
    }
    case "arm":
    case "ik": {
      const ik = id === "ik",
        r = hypot(a, b),
        valid = !ik || (r >= 30 && r <= 210);
      const beta = ik
        ? Math.acos(clamp((r * r - 22500) / 21600, -1, 1)) * (c ? -1 : 1)
        : b * rad;
      const alpha = ik
        ? atan2(b, a) - atan2(90 * sin(beta), 120 + 90 * cos(beta))
        : a * rad;
      const g = polar(mid, 84, -alpha),
        f = polar(g, 63, -alpha - beta),
        tar = [330 + 0.7 * a, 168 - 0.7 * b];
      dot(mid, 147, B + "09", L);
      dot(mid, 21, W, L);
      line([89, 168], [568, 168], A, 1, true);
      line([330, 10], [330, 326], A, 1, true);
      txt([589, 168], "X", A);
      txt([347, 19], "Y", A);
      if (!ik) dot(g, 63, null, L);
      bar(mid, g);
      bar(g, f, O);
      dot(lerp(mid, g, t), 4, W);
      dot(lerp(g, f, t), 4, W);
      dot(f, 9, null, valid ? O : R, 2 + sin(p));
      if (!valid) {
        line(tar, f, R, 2, true);
        txt(tar, "×", R, 28);
      }
      if (ik)
        stat(
          "目标",
          valid ? "可达" : "超出范围",
          "所需半径",
          fmt(r, 1) + " mm",
        );
      else
        stat(
          "末端 X",
          fmt((f[0] - 330) / 0.7) + " mm",
          "末端 Y",
          fmt((168 - f[1]) / 0.7) + " mm",
        );
      break;
    }
    case "crank": {
      const o = [167, 175],
        q = polar(o, 1.65 * a, p),
        x = q[0] + 1.65 * sqrt(b * b - (a * sin(p)) ** 2);
      dot(o, 1.65 * a, null, A);
      rect(182, 136, 434, 5, K);
      rect(182, 210, 434, 5, K);
      rect(x - 24, 145, 48, 62, O);
      bar(o, q, O);
      bar(q, [x, 175]);
      stat(
        "总行程",
        2 * a + " mm",
        "滑块位置",
        fmt((x - 167) / 1.65, 1) + " mm",
      );
      break;
    }
    case "screw": {
      const speed = (a * b) / 60,
        phase = ((t * speed) / 20) % 2,
        l = 25 + a;
      rect(78, 152, 500, 32, A);
      for (let x = 89 + ((phase * l) % l); x < 570; x += l)
        line([x, 152], [x - 10, 184], K, 5);
      rect(40, 125, 65, 86, K);
      rect(559, 126, 41, 85, K);
      rect(124 + (1 - abs(1 - phase)) * 350, 93, 80, 147, O);
      for (let y of [84, 247]) rect(95, y, 473, 7, L);
      stat("直线速度", fmt(speed) + " mm/s", "指令步距", fmt(a * 5) + " μm");
      break;
    }
    case "grip": {
      const f = a * b * 2,
        g = 9.81 * c,
        y = 160 + (f < g ? t * t * 150 : 0);
      rect(213, 37, 234, 41, K);
      for (let s of [-1, 1]) {
        rect(330 + 93 * s - 15, 71, 30, 130, K);
        arrow([330 + 168 * s, 145], [330 + 113 * s, 145], O);
        if (y < 239)
          arrow(
            [330 + 61 * s, 170],
            [330 + 61 * s, 170 - min(75, 9 * a * b)],
            G,
          );
      }
      rect(252, y - 47, 156, 94, "#dce2e8");
      txt([330, y], c + " kg");
      arrow([330, y + 36], [330, min(330, y + 60 + g * 2)], R);
      txt([94, 63], g <= f ? "静止" : "滑落", g <= f ? G : R, 22);
      dot([94, 101], 5 + 2 * sin(p), g <= f ? G : R);
      stat("摩擦上限", fmt(f) + " N", "重力", fmt(g) + " N");
      break;
    }
    case "motor":
    case "step":
    case "encoder":
    case "imu": {
      let n = a,
        theta = b * rad,
        est = (round((b * a) / 360) * tau) / a;
      if (id === "motor") {
        const current = (a - ((b * pi) / 30) * 0.08) / 2;
        n = 24;
        theta = (p * b) / 480;
        est = null;
        stat(
          "绕组电流",
          fmt(current) + " A",
          "输出力矩",
          fmt(current * 0.08, 3) + " N·m",
        );
      } else if (id === "step") {
        n = 200;
        theta = (floor(5 * t * b) * tau) / (200 * a);
        est = null;
        stat(
          "微步角",
          fmt(1.8 / a, 4) + "°",
          "转速",
          fmt((0.3 * b) / a) + " rpm",
        );
      } else if (id === "imu") {
        n = 36;
        theta = -pi / 2;
        est = theta + a * b * rad * t;
        stat("当前漂移", fmt(a * b * t, 1) + "°", "最终误差", fmt(a * b) + "°");
      } else
        stat(
          "读数",
          fmt((est / rad) % 360) + "°",
          "量化误差",
          fmt((est - theta) / rad) + "°",
        );
      gauge(mid, 129, n, theta);
      if (est !== null) {
        arrow(mid, polar(mid, 114, theta), B, 4);
        arrow(mid, polar(mid, 105, est), O, 4);
        dot(polar(mid, 106, est), 6 + sin(p) * 2, O);
        pivot(mid);
      } else
        for (let j = 0; j < 5; j++)
          dot(polar(mid, 69, theta + (tau * j) / 5), 12, j === 0 ? O : A);
      break;
    }
    case "power": {
      let e = a * 24 * 0.85;
      rect(106, 99, 422, 136, K, 15);
      rect(527, 136, 24, 60, K);
      rect(116, 109, 402, 116, W);
      rect(116, 109, 402 * (1 - t), 116, t > 0.8 ? R : G);
      txt([317, 168], round((1 - t) * 100) + "%", K, 36);
      rect(116, 256, (402 * b) / (b + c), 12, O);
      rect(116 + (402 * b) / (b + c), 256, (402 * c) / (b + c), 12, B);
      txt([213, 288], "驱动 " + b + " W", O);
      txt([436, 288], "计算 " + c + " W", B);
      stat(
        "可用能量",
        fmt(e, 1) + " Wh",
        "理论续航",
        fmt((e * 60) / (b + c), 1) + " min",
      );
      break;
    }
    case "bus": {
      const load = (a * b * 0.13) / c;
      for (let j = 0; j < 4; j++) {
        const y = 61 + j * 66;
        rect(61, y, 535, 30, "#e1e6ea");
        for (let k = 0; k < a; k++) {
          const x = (load * k) / a;
          if (x < 1)
            rect(
              61 + 535 * x,
              y,
              max(1, 535 * min(1 - x, load / a) - 2),
              30,
              [K, O, B, G][k % 4],
            );
        }
        if (load > 1) txt([618, y + 14], "+", R, 22);
      }
      line([61 + 535 * t, 42], [61 + 535 * t, 308], O, 3);
      stat(
        "占用需求",
        fmt(load * 100, 1) + "%",
        "剩余带宽",
        fmt(c * (1 - load), 1) + " kbit/s",
      );
      break;
    }
    case "pwm":
    case "serial": {
      const pwm = id === "pwm",
        bits = [0, ...range(8, (i) => (a >> i) & 1), 1],
        n = pwm ? b : 10;
      const points = [[60, 235]],
        width = 540 / n;
      for (let i = 0; i < n; i++) {
        const x = 60 + i * width,
          duty = pwm ? a / 100 : bits[i];
        if (duty > 0) points.push([x, 95], [x + width * duty, 95]);
        if (duty < 1) points.push([x + width * duty, 235], [x + width, 235]);
        if (!pwm)
          txt([x + 27, 60], i === 0 ? "起" : i === 9 ? "停" : bits[i] + "", A);
      }
      path(points, B, 3);
      line([60 + 540 * t, 68], [60 + 540 * t, 268], K, 2);
      if (pwm) {
        line([60, 235 - 1.4 * a], [600, 235 - 1.4 * a], O, 3, true);
        stat(
          "平均电压",
          fmt(0.12 * a) + " V",
          "周期",
          fmt(1000 / b, 1) + " μs",
        );
      } else
        stat("单帧时间", fmt((10000 * c) / b, 3) + " ms", "有效位占比", "80%");
      txt([60, 280], pwm ? "0 ms" : "0 bit", A);
      txt([600, 280], pwm ? "1 ms" : "10 bit", A);
      break;
    }
    case "lidar": {
      const walls = [
        [-240, -128, 242, -128],
        [-240, 128, 242, 128],
        [-240, -128, -240, 128],
        [242, -128, 242, 128],
        [-89, -128, -89, -24],
        [89, 36, 89, 128],
        [80, -60, 174, -60],
        [-156, 65, -68, 65],
      ];
      for (let [x, y, z, w] of walls)
        line([330 + x, 168 + y], [330 + z, 168 + w], K, 6);
      let count = 0;
      for (let i = 0; i < 360; i += a) {
        const h = i * rad,
          x = cos(h),
          y = sin(h);
        let d = b * 25 + 0.001;
        for (let [l, m, n, o] of walls) {
          const k = l === n ? l / x : m / y;
          if (
            k > 0 &&
            k < d &&
            k * x >= l - 0.001 &&
            k * x <= n + 0.001 &&
            k * y >= m - 0.001 &&
            k * y <= o + 0.001
          )
            d = k;
        }
        if (d <= b * 25) {
          count++;
          if (h <= p) {
            const q = polar(mid, d, h);
            line(mid, q, B + "24", 1);
            dot(q, 3.5, O);
          }
        }
      }
      line(mid, polar(mid, b * 25, p), G, 2);
      pivot(mid);
      stat("扫描方向", Math.ceil(360 / a) + " 束", "每圈回波", count + " 点");
      break;
    }
    case "camera":
    case "stereo": {
      if (id === "camera") {
        const o = [219, 169],
          z = 48 * b,
          h = (a * 0.5) / b,
          x = 219 - a * 0.16,
          r = (26 * (219 - x)) / z;
        line([x, 15], [x, 324], B, 3);
        line([61, 169], [619, 169], A, 1, true);
        const H = 26,
          ob = o[0] + z;
        for (let s of [-1, 1]) {
          let l = [x, 169 + r * s],
            q = [ob, 169 - H * s];
          line(q, l, O, 2);
          dot(lerp(q, l, t), 5, O);
        }
        arrow([ob, 169 + H], [ob, 169 - H], K, 5);
        arrow([x, 169 - r], [x, 169 + r], B, 5);
        pivot(o, 7);
        stat("投影高度", fmt(h) + " px", "物高", "0.5 m");
      } else {
        const z = (600 * a) / b;
        for (let s of [-1, 1]) {
          const f = [330 + s * (50 + a * 0.65), 273],
            q = [330, 33 + 1.69 * b];
          line(f, q, O);
          dot(lerp(q, f, t), 6, O);
          rect(f[0] - 25, 264, 50, 34, K);
          dot(f, 10, B);
          dot(q, 10, K);
        }
        stat(
          "估计深度",
          fmt(z / 1000, 3) + " m",
          "视差 +1 px 后变化",
          fmt(z - (600 * a) / (b + 1), 1) + " mm",
        );
      }
      break;
    }
    case "filter": {
      let r = 0;
      const z = range(
        141,
        (i) =>
          (i > 28 && i < 104 ? 1 : 0) +
          b * (sin(4.2 * i) + cos(17.5 * i)) * 0.5,
      );
      chart([z.map((x) => (r = r * (1 - a) + x * a)), z], {
        labels: ["滤波", "观测"],
        y: "幅值",
        x: "140 步",
      });
      stat(
        "新值占比",
        round(a * 100) + "%",
        "旧值占比",
        round((1 - a) * 100) + "%",
      );
      break;
    }
    case "force": {
      chart([range(51, (i) => i * c + b), range(51, (i) => i)], {
        lo: -5,
        hi: 70,
        x: "50 N",
        y: "读数 / N",
        labels: ["标定线", "理想值"],
        points: [[a / 50, a * c + b]],
      });
      stat(
        "传感器读数",
        fmt(a * c + b) + " N",
        "读数误差",
        fmt(a * c + b - a) + " N",
      );
      break;
    }
    case "pid":
    case "spring":
    case "delay":
    case "sim":
    case "feed": {
      const dt = id === "pid" ? v[3] / 1000 : 0.01,
        N = id === "pid" ? Math.floor(6000 / v[3]) : 600;
      function response(ref) {
        let x = id === "spring" ? 1 : 0,
          speed = 0,
          integ = 0,
          vs = [x];
        for (let i = 0; i < N; i++) {
          const e = 1 - x;
          integ += dt * e;
          if (id === "pid")
            speed += dt * (a * e + b * integ - (1 + c) * speed - 0.6);
          if (id === "spring") speed += (dt * (-a * x - b * speed)) / c;
          if (id === "sim")
            speed += (dt * (c * e - (ref ? 3 : b) * speed)) / (ref ? 1 : a);
          if (id === "delay") speed = a * (1 - vs[max(0, i - round(b / 10))]);
          if (id === "feed") speed = a * (i * dt * c - x) + b * c;
          x += speed * dt;
          vs.push(x);
        }
        return vs;
      }
      const z = response(false),
        r =
          id === "sim"
            ? response(true)
            : range(N + 1, (i) =>
                id === "spring" ? 0 : id === "feed" ? i * dt * c : 1,
              );
      chart([z, r], {
        y: "位置",
        x: "6 s",
        labels: id === "sim" ? ["变化后", "仿真"] : ["响应", "参考"],
      });
      if (id === "spring")
        stat(
          "阻尼比",
          fmt(b / (2 * sqrt(a * c))),
          "固有角频率",
          fmt(sqrt(a / c)) + " rad/s",
        );
      else stat("峰值", fmt(max(...z), 3), "末端差值", fmt(z[N] - r[N], 3));
      break;
    }
    case "profile": {
      const m = min(b, sqrt(a * c)),
        T = a / m + m / c;
      chart(
        [
          range(221, (i) =>
            min((c * i * T) / 220, m, (c * (220 - i) * T) / 220),
          ),
        ],
        { y: "速度 / (m/s)", x: fmt(T) + " s" },
      );
      stat(
        "峰值速度",
        fmt(m) + " m/s",
        "匀速时间",
        fmt(T - (2 * m) / c) + " s",
      );
      break;
    }
    case "sample": {
      const signal = (i) => sin(tau * a * i),
        samples = range(b + 1, (i) => signal(i / b));
      chart([samples, range(441, (i) => signal(i / 440))], {
        x: "1 s",
        y: "幅度",
        labels: ["插值", "输入"],
        points: samples.map((z, i) => [i / b, z]),
      });
      stat(
        "混叠后频率",
        fmt(abs(a - round(a / b) * b)) + " Hz",
        "每周期采样",
        fmt(b / a) + " 点",
      );
      break;
    }
    case "topic": {
      rect(33, 135, 128, 65, K);
      txt([97, 168], "Camera", W);
      rect(247, 135, 139, 65, B);
      txt([316, 168], "/image", W);
      for (let j = 0; j < b; j++) {
        const y = 168 + (j - (b - 1) / 2) * 76;
        rect(526, y - 27, 105, 54, K);
        txt([578, y], "Sub " + (j + 1), W);
        const start = [161, 168],
          node = [247, 168],
          out = [386, 168],
          end = [522, y];
        line(start, node, L);
        line(out, end, L);
        for (let i = 0; i < Math.ceil(a / 4); i++) {
          const z = (t * 4 + i / Math.ceil(a / 4)) % 1;
          dot(
            z < 0.5 ? lerp(start, node, z * 2) : lerp(out, end, z * 2 - 1),
            5,
            O,
          );
        }
      }
      stat("发布周期", fmt(1000 / a) + " ms", "逻辑投递", a * b + " 次/s");
      break;
    }
    case "qos": {
      let q = [],
        lost = 0,
        done = 0;
      const events = [
        ...range(a * 6, (i) => [(i + 1) / a, 1]),
        ...range(b * 6, (i) => [(i + 1) / b, 0]),
      ].sort((x, y) => x[0] - y[0]);
      for (let [s, add] of events) {
        if (s > 6 * t) break;
        if (add) {
          q.push(s);
          if (q.length > c) {
            q.shift();
            lost++;
          }
        } else if (q.length) {
          q.shift();
          done++;
        }
      }
      const w = min(53, 519 / c),
        x = 330 - (c * w) / 2;
      for (let i = 0; i < c; i++)
        rect(x + i * w, 140, w - 4, 63, i < q.length ? B : L);
      txt([330, 79], "已处理 " + done + " 帧", K, 24);
      txt([330, 257], "队首等待 " + fmt(q.length ? 6 * t - q[0] : 0) + " s", K);
      arrow([x - 56, 172], [x - 13, 172], O);
      arrow([660 - x + 6, 172], [660 - x + 53, 172], O);
      stat("队列", q.length + " / " + c, "淘汰", lost + " 帧");
      break;
    }
    case "tf": {
      const g = polar(mid, 47 * b, -a * rad),
        f = polar(mid, 47 * (b + c), -a * rad);
      arrow([70, 290], [545, 290], A);
      arrow([70, 290], [70, 30], A);
      txt([101, 35], "map", A);
      line(mid, g, K, 9);
      line(g, f, O, 3, true);
      dot(lerp(g, f, t), 5, O);
      car(mid, -a * rad);
      dot(g, 6, B);
      dot(f, 7, O);
      stat(
        "地图 X",
        fmt(1 + (b + c) * cos(a * rad)) + " m",
        "地图 Y",
        fmt(1 + (b + c) * sin(a * rad)) + " m",
      );
      break;
    }
    case "task": {
      let end = 0,
        late = 0;
      const tasks = range(9, (i) => {
        let at = max(i * a, end),
          cost = max(0.1, b + c * sin(1.56 * i));
        end = at + cost;
        let bad = end > (i + 1) * a;
        if (bad) late++;
        return { at, cost, bad };
      });
      let s = 542 / max(9 * a, end);
      tasks.forEach(({ at, cost, bad }, i) => {
        const y = 38 + 30 * i;
        txt([42, y + 10], "" + (i + 1), A, 14);
        rect(68 + s * at, y, cost * s, 20, bad ? R : B);
        line(
          [68 + s * (i + 1) * a, y - 3],
          [68 + s * (i + 1) * a, y + 23],
          K,
          2,
        );
      });
      line([68 + t * 542, 25], [68 + t * 542, 308], O);
      stat("超时任务", late + " / 9", "标称负载", fmt((100 * b) / a, 1) + "%");
      break;
    }
    case "state":
    case "pick": {
      let d = id === "pick" ? a / b : a,
        wait = id === "pick" ? c : 1,
        ok = id === "pick" || b === 1;
      let durations = ok ? [d, wait, d, wait] : [d, wait, c],
        T = durations.reduce((s, n) => s + n, 0);
      let cursor = t * T,
        j = 0;
      while (j < durations.length - 1 && cursor >= durations[j])
        cursor -= durations[j++];
      let k = cursor / durations[j];
      const names =
        id === "pick"
          ? ["取件", "搬运", "松开", "返回"]
          : ok
            ? ["接近", "夹取", "搬运", "复位"]
            : ["接近", "夹取", "恢复"];
      if (id === "pick") {
        j = [1, 2, 3, 0][j];
        const x = 130 + 400 * (j === 1 ? k : j === 2 ? 1 : j === 3 ? 1 - k : 0);
        rect(71, 86, 520, 8, A);
        rect(x - 27, 95, 54, 57, K);
        const gap = j === 1 ? 31 : 49;
        for (let l of [-1, 1]) rect(x + l * gap - 6, 143, 12, 62, K);
        rect((j === 3 ? 530 : x) - 25, 162, 50, 48, O);
      } else {
        arrow([159, 158], [481, 158], L, 7);
        for (let i = 0; i < names.length; i++) {
          const x = 140 + (380 * i) / (names.length - 1);
          dot([x, 158], 36, i === j ? O : K);
          txt([x, 158], "" + (i + 1), W, 26);
        }
        txt([330, 57], ok ? "确认成功" : "失败后重试", ok ? G : R, 23);
      }
      names.forEach((s, i) =>
        txt(
          [115 + (430 * i) / (names.length - 1), 264],
          s,
          i === j ? O : A,
          20,
        ),
      );
      rect(68, 295, 524, 5, L);
      rect(68, 295, 524 * t, 5, O);
      if (id === "pick")
        stat("往返时间", fmt(T) + " s", "理论产能", fmt(60 / T, 1) + " 次/min");
      else stat("当前状态", names[j], "循环耗时", T + " s");
      break;
    }
    case "astar":
    case "dijkstra": {
      const ast = id === "astar",
        w = 23,
        m = 12,
        goal = 21 + 6 * w,
        start = 1 + 6 * w;
      const bw = (j) => {
        const x = j % w,
          y = floor(j / w);
        return ast
          ? (x === 10 && abs(y - b) > 1) || (x === 16 && y >= 4 && y <= 9)
          : false;
      };
      const sand = (j) =>
        !ast && abs((j % w) - 11) <= 3 && abs(floor(j / w) - 6) <= b / 2;
      const pos = (j) => [55 + (j % w) * 25, 30 + floor(j / w) * 25];
      const h = (i) =>
        ast ? a * (abs((i % w) - 21) + abs(floor(i / w) - 6)) : 0;
      let g = Array(m * w).fill(Infinity),
        parent = [],
        front = [start],
        done = new Set();
      g[start] = 0;
      while (front.length) {
        front.sort((x, y) => g[y] + h(y) - g[x] - h(x) || h(y) - h(x));
        let j = front.pop();
        if (done.has(j)) continue;
        done.add(j);
        if (j === goal) break;
        for (const k of [j - w, j + w, j - 1, j + 1]) {
          if (
            k < 0 ||
            k >= w * m ||
            abs((j % w) - (k % w)) > 1 ||
            done.has(k) ||
            bw(k)
          )
            continue;
          let d = g[j] + (sand(k) ? a : 1);
          if (d < g[k]) {
            g[k] = d;
            parent[k] = j;
            front.push(k);
          }
        }
      }
      const path0 = [];
      for (let k = goal; k != null; k = parent[k]) path0.unshift(pos(k));
      let visited = new Set([...done].slice(0, round(done.size * t * 1.45)));
      for (let k = 0; k < m * w; k++) {
        let [x, y] = pos(k);
        rect(
          x - 11,
          y - 11,
          22,
          22,
          bw(k)
            ? K
            : sand(k)
              ? "#fbdba1"
              : visited.has(k)
                ? "#c3dcf8"
                : "#e6ebef",
          3,
        );
        if (visited.has(k)) dot([x, y], 2.4, B);
      }
      path(
        path0.slice(0, max(0, 1 + floor((t - 0.69) * path0.length * 4))),
        O,
        4,
      );
      dot(pos(start), 9, G);
      dot(pos(goal), 9, O);
      stat(
        "总扩展",
        done.size + " 格",
        "路径代价",
        g[goal] + " / " + (path0.length - 1) + " 步",
      );
      break;
    }
    case "rrt":
    case "field": {
      const goal = [589, 168],
        start = [64, 168],
        obs = [333, 168 + (id === "field" ? b : 0)],
        r = 76;
      dot(obs, r, K + "14", A);
      dot(start, 10, G);
      dot(goal, 10, O);
      if (id === "rrt") {
        let nodes = [start],
          parents = [-1],
          seed = 156;
        function rnd() {
          seed = (seed * 16807) % 2147483647;
          return seed / 2147483647;
        }
        let solved = false;
        for (let i = 0; i < 350; i++) {
          let dest =
            rnd() < b / 100 ? goal : [56 + 550 * rnd(), 12 + 313 * rnd()];
          let j = 0;
          nodes.forEach((pt, k) => {
            if (dist(pt, dest) < dist(nodes[j], dest)) j = k;
          });
          const q = nodes[j],
            m = lerp(q, dest, min(1, a / (dist(q, dest) || 1)));
          if (segment(q, m, obs) < r) continue;
          nodes.push(m);
          parents.push(j);
          if (dist(m, goal) < a && segment(m, goal, obs) >= r) {
            parents.push(nodes.length - 1);
            nodes.push(goal);
            solved = true;
            break;
          }
        }
        nodes.slice(1, 1 + floor(nodes.length * t * 1.45)).forEach((q, i) => {
          line(nodes[parents[i + 1]], q, B, 1.6);
          dot(q, 3, B);
        });
        if (solved && t > 0.69) {
          let k = nodes.length - 1;
          const pts = [];
          while (k >= 0) {
            pts.push(nodes[k]);
            k = parents[k];
          }
          path(
            pts.reverse().slice(0, round((t - 0.69) * 4 * pts.length)),
            O,
            4,
          );
        }
        stat(
          "树节点",
          nodes.length,
          "350 次内",
          solved ? "找到路径" : "未找到",
        );
      } else {
        let pts = [start];
        for (let i = 0; i < 400; i++) {
          const f = pts.at(-1),
            d = dist(f, obs),
            s = dist(f, goal);
          if (d <= r || s < 3) break;
          const repel = a * max(0, 1 - (d - r) / 78) ** 2;
          let dir = f.map(
              (x, j) => (goal[j] - x) / s + (repel * (x - obs[j])) / d,
            ),
            k = max(1, hypot(...dir));
          pts.push(f.map((x, j) => x + (2 * dir[j]) / k));
        }
        trace(pts);
        stat(
          "结果",
          dist(pts.at(-1), goal) < 4
            ? "到达"
            : dist(pts.at(-1), obs) <= r
              ? "接触障碍"
              : "未到达",
          "剩余距离",
          fmt(dist(pts.at(-1), goal), 1),
        );
      }
      break;
    }
    case "odom":
    case "drive": {
      const drive = id === "drive",
        vel = drive ? (a + b) / 2 : 1 + a / 200,
        ang = drive ? (b - a) / c : a / 100 / b,
        T = drive ? 4 : c;
      let f = [0, 0],
        pts = [f];
      for (let i = 0; i < 240; i++) {
        f = polar(f, (vel * T) / 240, (-(i + 0.5) * ang * T) / 240);
        pts.push(f);
      }
      let scale = 250 / (drive ? 4 : c),
        g = drive ? mid : [162, 169];
      if (!drive) scale = 145 / c;
      pts = pts.map(([x, y]) => [g[0] + x * scale, g[1] + y * scale]);
      if (!drive) line(g, [g[0] + c * scale, g[1]], B, 4);
      if (drive && abs(ang) > 0.62) {
        scale = 140 / 4;
        pts = pts.map((q) => lerp(g, q, 0.56));
      }
      car(trace(pts), -ang * T * t);
      if (drive)
        stat("中心速度", fmt(vel) + " m/s", "角速度", fmt(ang) + " rad/s");
      else
        stat(
          "航向误差",
          fmt((ang * T) / rad, 1) + "°",
          "终点偏差",
          fmt(dist(f, [T, 0])) + " m",
        );
      break;
    }
    case "pursuit": {
      let ref = range(281, (i) => [51 + 2 * i, 168 + 66 * sin(i * 0.036)]);
      path(ref, A, 2, true);
      let q = [51, 168 + b],
        yaw = 0,
        pts = [],
        l = 0,
        target;
      for (let i = 0; i < 280; i++) {
        while (l < 280 && dist(q, ref[l]) < a) l++;
        const f = ref[l],
          d = dist(q, f);
        if (d < 2) break;
        if (i === floor(280 * t)) target = [q, f, yaw];
        pts.push(q);
        yaw += (4.4 * sin(atan2(f[1] - q[1], f[0] - q[0]) - yaw)) / d;
        q = polar(q, 2.2, yaw);
      }
      path(pts.slice(0, round(280 * t)), O, 3);
      let [u, v, h] = target || [q, ref[280], yaw];
      line(u, v, B, 2, true);
      dot(v, 7, B);
      car(u, h);
      stat("目标弦长", fmt(dist(u, v), 1), "离散轨迹", pts.length + " 步");
      break;
    }
    case "gradient": {
      let w = b,
        pts = [];
      for (let i = 0; i < 18; i++) {
        pts.push(w);
        w -= 2 * a * (w - 1);
        if (abs(w) > 6) break;
      }
      const px = (z) => [330 + 42 * z, 285 - (z - 1) ** 2 * 5];
      path(
        range(121, (i) => px(-6 + i * 0.1)),
        K,
      );
      line([55, 285], [608, 285], L);
      let k = min(pts.length - 1, floor(t * pts.length));
      path(pts.slice(0, k + 1).map(px), O);
      pts.slice(0, k + 1).forEach((w) => dot(px(w), 4, O));
      dot(px(pts[k]), 8, O, W);
      dot(px(1), 5, G);
      stat("当前参数", fmt(pts[k], 3), "损失", fmt((pts[k] - 1) ** 2, 4));
      break;
    }
    case "neuron": {
      const sig = (x) => 1 / (1 + exp(-a * x - b));
      chart([range(121, (i) => sig(i / 20 - 3))], {
        x: "−3  →  3",
        y: "σ",
        points: [[(c + 3) / 6, sig(c)]],
        lo: 0,
        hi: 1,
      });
      stat("加权和", fmt(a * c + b), "激活值", fmt(sig(c), 4));
      break;
    }
    case "knn": {
      const q = [186 + 2.86 * a, 312 - 2.86 * b];
      let pts = range(38, (i) => ({
        q: [
          330 + (i % 2 ? 61 : -61) + 83 * sin(i * 2.4),
          162 + 114 * cos(i * 3.21),
        ],
        k: i % 2,
      }));
      pts.sort((m, n) => dist(q, m.q) - dist(q, n.q));
      const near = pts.slice(0, c),
        count = near.filter((z) => z.k).length;
      const col = count * 2 > c ? O : B;
      dot(q, dist(q, near.at(-1).q), col + "10", col);
      near.forEach(({ q: x }) => line(q, x, A, 1, true));
      pts.forEach((z) => dot(z.q, 6, z.k ? O : B, W));
      dot(q, 10 + sin(p) * 2, col, K, 3);
      stat("橙色票数", count, "蓝色票数", c - count);
      break;
    }
    case "softmax": {
      const z = [b, 2, 1, 0],
        v = z.map((x) => exp((x - max(...z)) / a)),
        pr = v.map((x) => x / v.reduce((s, r) => s + r));
      const names = ["前进", "左转", "右转", "等待"];
      pr.forEach((x, i) => {
        let y = 66 + i * 69;
        txt([92, y], names[i]);
        rect(147, y - 14, 350, 28, "#dce4eb");
        rect(147, y - 14, 350 * x, 28, x === max(...pr) ? O : B);
        txt([556, y], fmt(100 * x, 1) + "%");
      });
      let at = t;
      for (let i = 0; i < 4; i++) {
        if (at < pr[i]) {
          dot([45, 66 + i * 69], 5, O);
          break;
        }
        at -= pr[i];
      }
      stat("最高概率", fmt(max(...pr) * 100, 1) + "%", "概率之和", "100%");
      break;
    }
    case "rl": {
      let r = c * a ** b;
      for (let i of [0, 1]) {
        let y = 98 + i * 141;
        txt([115, y], i ? "延迟 B" : "即时 A");
        line([179, y], [574, y], L);
        const n = i ? b : 0;
        for (let j = 0; j <= b; j++)
          dot([180 + (390 * j) / b, y], j === n ? 11 : 4, j === n ? O : A);
        dot([180 + ((390 * n) / b) * t, y], 7, B);
        txt(
          [180 + (390 * n) / b, y - 42],
          i ? fmt(c * a ** floor(b * t), 2) : "3",
          K,
          22,
        );
      }
      stat(
        "B 折扣回报",
        fmt(r, 3),
        "更优动作",
        abs(r - 3) < 1e-8 ? "相同" : r > 3 ? "B" : "A",
      );
      break;
    }
    case "clone": {
      const f = (x) => 45 * sin(tau * x) + 24 * sin(tau * 2 * x + 0.3);
      const teachers = range(a, (i) => f(i / (a - 1)) + b * sin(i * 7.61));
      const acts = teachers.slice(1).map((x, i) => x - teachers[i]);
      let state = f(0) + c;
      const z = range(a, (i) => (i ? (state += acts[i - 1]) : state));
      chart([z, range(181, (i) => f(i / 180))], {
        x: "时间",
        y: "位置",
        labels: ["回放", "参考"],
        points: teachers.map((w, i) => [i / (a - 1), w]),
      });
      stat("起点偏移", c, "末端偏移", fmt(z.at(-1) - f(1), 1));
      break;
    }
    case "payload":
    case "error": {
      const is = id === "payload",
        theta = (is ? c : b) * rad,
        l = is ? 250 * b : a * 0.28;
      let f = [162, 245],
        q = polar(f, l, -theta);
      if (is) {
        line(f, [f[0], 313], K, 9);
        line(q, [q[0], 245], L, 2, true);
        line(f, [q[0], 245], B, 2, true);
        bar(f, q);
        arrow(q, [q[0], q[1] + 37 + a * 7], O, 4);
        dot(lerp(q, [q[0], q[1] + 37 + a * 7], t), 4, O);
        stat(
          "重力臂",
          fmt(b * cos(theta)) + " m",
          "静力矩",
          fmt(a * 9.81 * b * cos(theta)) + " N·m",
        );
      } else {
        f = [104, 167];
        q = polar(f, l, -theta);
        let h = polar(f, l, 0);
        line(f, q, O, 4);
        line(f, h, B, 3);
        pivot(f);
        dot(q, 6, O);
        dot(h, 5, B);
        dot([520, 168], 85, W, L);
        line([520, 168], [520, 168 - 13 * b], O, 3);
        dot([520, 168 - 13 * b], 5 + sin(p), O);
        dot([520, 168], 4, B);
        txt([520, 283], "角差放大图", A);
        stat(
          "位置误差",
          fmt(2 * a * sin(abs(theta) / 2), 3) + " mm",
          "小角近似",
          fmt(a * abs(theta), 3) + " mm",
        );
      }
      break;
    }
    case "latency": {
      let T = a + b + 10,
        left = 65;
      [a, b, 10].forEach((x, i) => {
        const s = (x / T) * 530;
        rect(left, 83, s - 1, 54, [B, O, K][i]);
        left += s;
        txt(
          [128 + 198 * i, 48],
          ["采集", "推理", "下发"][i] + " " + x + " ms",
          [B, O, K][i],
        );
      });
      line([65, 230], [595, 230], A, 2, true);
      let x = 65 + 530 * t;
      line([x, 137], [x, 217], L, 2, true);
      car([x, 230]);
      txt([330, 284], fmt(T * c * t, 1) + " mm", O, 24);
      stat("串行耗时", T + " ms", "延迟位移", fmt(T * c, 1) + " mm");
      break;
    }
    case "jacobian": {
      const q = a * rad,
        u = [182, 170],
        el = [324, 170],
        end = polar(el, 106, -q);
      const v1 = [-90 * sin(q) * b, -(120 + 90 * cos(q)) * b],
        v2 = [-90 * sin(q) * c, -90 * cos(q) * c];
      bar(u, el);
      bar(el, end, O);
      const tip = (v) => end.map((x, i) => x + 0.33 * v[i]);
      const sum = v1.map((x, i) => x + v2[i]);
      for (const [v, col] of [
        [v1, B],
        [v2, G],
        [sum, O],
      ])
        if (hypot(...v) > 0.1) arrow(end, tip(v), col, col === O ? 4 : 2);
      dot(lerp(end, tip(sum), t), 5, O, W);
      txt([99, 30], "肩关节", B);
      txt([322, 30], "肘关节", G);
      txt([545, 30], "合速度", O);
      stat(
        "速度模长",
        fmt(hypot(...sum), 1) + " mm/s",
        "行列式",
        fmt(10800 * sin(q), 1) + " mm²",
      );
      break;
    }
    case "backlash": {
      let y = 0;
      const x = range(361, (i) => b * sin((i * pi) / 90)),
        z = x.map((k) => (y = clamp(y, k - a / 2, k + a / 2)));
      chart([z, x], { y: "角度 / °", labels: ["负载", "输入"], x: "两次往复" });
      stat(
        "输出摆幅",
        fmt(max(...z)) + "°",
        "最大偏差",
        fmt(max(...x.map((v, i) => abs(v - z[i])))) + "°",
      );
      break;
    }
    case "foc": {
      const q = -p * c,
        ang = q - pi / 2 - b * rad,
        center = [322, 168],
        u = polar(center, 10 * a, ang);
      dot(center, 128, null, L);
      for (const [m, label, col] of [
        [q, "d", B],
        [q - pi / 2, "q", G],
      ]) {
        arrow(polar(center, 130, m + pi), polar(center, 130, m), col, 2);
        txt(polar(center, 147, m), label, col, 20);
        line(polar(center, 10 * a * cos(ang - m), m), u, col, 2, true);
      }
      arrow(center, u, O, 5);
      pivot(center, 8);
      txt([80, 65], "机械角");
      dot([80, 134], 41, W, L);
      arrow([80, 134], polar([80, 134], 34, -p));
      txt([556, 168], "电流 I", O);
      stat(
        "d 轴电流",
        fmt(-a * sin(b * rad)) + " A",
        "q 轴电流",
        fmt(a * cos(b * rad)) + " A",
      );
      break;
    }
    case "winding": {
      const seq = range(401, (i) => (c / a) * (1 - exp((-i * 0.1 * a) / b)));
      chart([seq, [c / a, c / a]], {
        y: "电流 / A",
        x: "40 ms",
        labels: ["电流", "稳态"],
      });
      stat("时间常数", fmt(b / a, 3) + " ms", "稳态电流", fmt(c / a) + " A");
      break;
    }
    case "kalman": {
      let x = 0,
        P = 1,
        K = 0;
      const ref = range(61, (i) => 0.04 * i + sin(i * 0.09)),
        obs = ref.map(
          (v, i) => v + c + 0.66 * sin(i * 17.75) + 0.59 * cos(i * 3.62),
        );
      const gains = [],
        z = obs.map((v, i) => {
          if (i) {
            x += 0.04;
            P += a;
          }
          K = P / (P + b);
          gains.push(K);
          P *= 1 - K;
          return (x += K * (v - x));
        });
      const k = floor(60 * t);
      chart([z, obs, ref], {
        x: "60 步",
        y: "位置 / m",
        labels: ["后验", "观测", "真值"],
      });
      stat(
        "当前增益",
        fmt(gains[k], 3),
        "当前误差",
        fmt(z[k] - ref[k], 3) + " m",
      );
      break;
    }
    case "distort": {
      const map = (x, y, warp = true) => {
        const r = x * x + y * y,
          h = 128 * (warp ? 1 + a * r + b * r * r : 1);
        return [330 + x * h, 169 - y * h];
      };
      for (const warp of [false, true])
        for (let j = -4; j <= 4; j++) {
          const v = j / 6;
          for (const axis of [0, 1])
            path(
              range(61, (i) => {
                let w = (i - 30) / 45;
                return axis ? map(w, v, warp) : map(v, w, warp);
              }),
              warp ? B : L,
              warp ? 1.8 : 1,
            );
        }
      const x = c * cos(p),
        y = c * sin(p),
        pos = map(x, y);
      dot(mid, c * 128, null, A);
      line(map(x, y, false), pos, O, 3);
      dot(pos, 6, O, W);
      const h = 1 + a * c * c + b * c ** 4;
      stat("径向倍率", fmt(h, 4), "归一化偏移", fmt(c * (h - 1), 4));
      break;
    }
    case "windup": {
      const ref = range(801, (i) => (i < round(100 * c) ? 2 : 0));
      function run(guard) {
        let x = 0,
          I = 0;
        return ref.map((r) => {
          const prev = x,
            e = r - x,
            u = 2 * e + I,
            applied = clamp(u, -b, b);
          if (!guard || (u - applied) * e <= 0) I += 0.01 * a * e;
          x += 0.01 * (applied - x);
          return prev;
        });
      }
      const z = run(true),
        raw = run(false),
        i = round(c * 100) + 100;
      chart([z, raw, ref], {
        y: "位置",
        labels: ["防饱和", "普通 PI", "目标"],
        x: "8 s",
      });
      stat("回落 1 s · 防饱和", fmt(z[i], 3), "普通 PI", fmt(raw[i], 3));
      break;
    }
    case "lqr": {
      const P = (a + sqrt(a * a + 4 * a * b)) / 2,
        gain = P / (b + P),
        z = range(26, (i) => c * (1 - gain) ** i);
      chart([z, z.map((v) => -gain * v)], {
        y: "归一化",
        labels: ["状态", "控制"],
        x: "25 步",
      });
      stat("最优增益", fmt(gain, 4), "累计代价", fmt(P * c * c, 3));
      break;
    }
    case "urdf": {
      const base = [110, 168],
        o = [110 + a * 1.3, 168],
        target = clamp(b, -c, c);
      const q = (-target * rad * (1 - cos(p))) / 2,
        end = polar(o, 130, q);
      line(base, o, B, 5);
      pivot(base, 12);
      path(
        range(61, (i) => polar(o, 130, c * (i / 30 - 1) * rad)),
        L,
        3,
      );
      for (const k of [-1, 1]) line(o, polar(o, 143, k * c * rad), L, 2, true);
      bar(o, end, O);
      line(o, polar(o, 140, -b * rad), B, 3, true);
      txt([77, 210], "base", B);
      txt([563, 135], "joint", O);
      txt([563, 180], fmt(-q / rad, 1) + "°");
      stat("目标角", target + "°", "原点 X", fmt(a / 1000, 3) + " m");
      break;
    }
    case "sync": {
      const xs = (v) => 65 + v * 1.32,
        blue = range(9, (i) => 50 * i),
        red = range(7, (i) => 80 * i + a).filter((v) => v >= 0 && v <= 400),
        taken = new Set();
      let worst = 0;
      for (const v of blue) {
        const w = red
          .filter((x) => !taken.has(x))
          .sort((i, j) => abs(i - v) - abs(j - v))[0];
        if (abs(w - v) <= b) {
          line([xs(v), 92], [xs(w), 228], max(v, w) <= 400 * t ? G : L, 3);
          taken.add(w);
          worst = max(worst, abs(w - v));
        }
      }
      for (const [seq, y, col, name] of [
        [blue, 92, B, "A · 50 ms"],
        [red, 228, O, "B · 80 ms"],
      ]) {
        txt([65, y - 38], name, col, 17, "left");
        line([65, y], [593, y], L, 2);
        seq.forEach((k) => dot([xs(k), y], 8, col, W));
      }
      line([xs(t * 400), 42], [xs(t * 400), 263], K, 2, true);
      txt([65, 290], "0 ms", A);
      txt([593, 290], "400 ms", A);
      stat(
        "配对总数",
        taken.size + " 对",
        "最坏位移差",
        taken.size ? fmt(worst * c) + " mm" : "无配对",
      );
      break;
    }
    case "slam": {
      const d = (a + b * c) / (1 + b),
        pt = (x, f) => [
          296 + 147 * sin(tau * f) + 42 * x * f,
          166 + 113 * cos(tau * f),
        ];
      const actual = range(101, (i) => pt(0, i / 100)),
        raw = range(101, (i) => pt(a, i / 100)),
        fixed = range(101, (i) => pt(d, i / 100));
      path(actual, L, 2, true);
      path(raw, B, 2, true);
      trace(fixed);
      dot(pt(0, 0), 7, K);
      dot(pt(c, 1), 8, null, G, 3);
      txt([107, 26], "里程计", B);
      txt([330, 26], "校正后", O);
      txt([554, 26], "回环约束", G);
      stat(
        "校正后横漂",
        fmt(d, 3) + " m",
        "每段修正",
        fmt((d - a) * 10, 2) + " mm",
      );
      break;
    }
    case "occupancy": {
      const seq = range(
          13,
          (i) =>
            min(i, c) * Math.log(a / (1 - a)) +
            max(0, i - c) * Math.log(b / (1 - b)),
        ),
        prob = seq.map((l) => 1 / (1 + exp(-l)));
      chart([prob, [0.5, 0.5]], {
        lo: 0,
        hi: 1,
        y: "占据概率",
        x: "12 次观测",
        labels: ["后验", "未知"],
        points: prob.map((z, i) => [i / 12, z]),
      });
      const k = floor(t * 12);
      stat("对数几率", fmt(seq[k], 3), "当前概率", fmt(prob[k] * 100, 2) + "%");
      break;
    }
    case "attention": {
      const root = [152, 166],
        q = -a * rad,
        angs = [0, -tau / 3, tau / 3],
        scores = angs.map((x) => (b * cos(q - x)) / (sqrt(2) * c));
      const vals = scores.map((x) => exp(x - max(...scores))),
        weights = vals.map((x) => x / vals.reduce((s, v) => s + v, 0));
      dot(root, 107, null, L);
      angs.forEach((x, i) => {
        const col = [B, G, K][i],
          y = 82 + i * 86;
        arrow(root, polar(root, 107, x), col, 3);
        txt(polar(root, 128, x), "K" + (i + 1), col);
        txt([351, y], "V = " + (i - 1), col);
        rect(399, y - 11, 148, 22, L);
        rect(399, y - 11, 148 * weights[i], 22, col);
        dot([399 + t * 148 * weights[i], y], 4, W, col);
        txt([595, y], fmt(100 * weights[i], 1) + "%");
      });
      arrow(root, polar(root, 14 * b, q), O, 5);
      txt([152, 311], "查询 Q", O);
      stat(
        "最大权重",
        fmt(max(...weights) * 100, 2) + "%",
        "加权输出",
        fmt(weights[2] - weights[0], 4),
      );
      break;
    }
    case "quant": {
      const n = 2 ** (a - 1) - 1,
        s = b / n,
        x = range(241, (i) => c * sin((i * pi) / 60)),
        z = x.map((v) => s * clamp(round(v / s), -n, n));
      const mse = x.reduce((sum, v, i) => sum + (v - z[i]) ** 2, 0) / x.length;
      chart([z, x], {
        y: "激活值",
        labels: ["反量化", "浮点"],
        x: "241 个采样点",
      });
      stat(
        "均方根误差",
        fmt(sqrt(mse), 4),
        "截断比例",
        fmt((100 * x.filter((v) => abs(v) > b + 1e-10).length) / x.length, 1) +
          "%",
      );
      break;
    }
    case "extrinsic": {
      const o = [312, 170],
        theta = 0.65 * sin(p),
        end = polar(o, c * 0.129, theta),
        est = polar([o[0] + b * 0.129, 170], c * 0.129, theta - a * rad);
      dot(o, c * 0.129, null, L);
      line(o, end, B, 3);
      line([o[0] + b * 0.129, 170], est, O, 3);
      line(end, est, K, 2, true);
      dot(end, 6, B);
      dot(est, 5, O);
      pivot(o, 9);
      txt([110, 108], "真实位置", B);
      txt([110, 151], "估计位置", O);
      stat(
        "当前位置误差",
        fmt(dist(end, est) / 0.129, 1) + " mm",
        "纯旋转分量",
        fmt(2 * c * abs(sin((a * rad) / 2)), 1) + " mm",
      );
      break;
    }
    case "pipeline": {
      const stages = [a, b, c],
        cycle = max(...stages),
        T = a + b + c + 5 * cycle,
        ready = [0, 0, 0];
      for (let j = 0; j < 6; j++) {
        let start = 0;
        stages.forEach((d, i) => {
          start = max(ready[i], start);
          const x = 115 + (504 * start) / T,
            y = 64 + i * 80,
            w = (504 * d) / T;
          rect(
            x,
            y,
            max(0.7, w - 1),
            41,
            ["#2a71cb", O, G, K, "#8564b4", "#508e9c"][j],
          );
          if (w > 19) txt([x + w / 2, y + 21], j + 1, W, 15);
          ready[i] = start += d;
        });
      }
      ["采集", "推理", "执行"].forEach((s, i) => txt([64, 85 + i * 80], s));
      line([115 + 504 * t, 36], [115 + 504 * t, 282], K, 2, true);
      txt([115, 300], "0 ms", A);
      txt([605, 300], T + " ms", A);
      stat("六件完工", T + " ms", "稳态吞吐", fmt(1000 / cycle, 2) + " 件/s");
      break;
    }
    default:
      throw new Error("Missing simulation " + id);
  }
  return stats;
}
