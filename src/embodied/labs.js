import { cases } from "../cases/index.js";

const ink = "#243954",
  blue = "#2365b3",
  orange = "#d95117",
  green = "#087f71",
  muted = "#637995",
  light = "#dde6ef";
const n = (x, d = 2) => +x.toFixed(d);
const pts = (count, fn) => Array.from({ length: count }, (_, i) => fn(i));
export function animateEmbodied(
  id,
  [a, b, c],
  t,
  { line, arrow, txt, rect, path, dot },
) {
  const run = cases[id].run;
  const title = (label, tag) => {
    txt([28, 26], label, ink, 19, "left");
    txt([632, 26], tag, muted, 16, "right");
    line([28, 49], [632, 49], light, 1);
  };
  const tick = (x, y, color) => {
    line([x, y - 11], [x, y + 11], color, 2);
    dot([x, y], 5, color);
  };
  if (id === "vla") {
    const rows = run(a, 12, b, c),
      k = Math.min(5, Math.floor(t * 6)),
      r = rows[k];
    const scale = 252 / Math.max(12, Math.abs(rows[5][4]), Math.abs(6 * a));
    title("离散动作解码", "第 " + (k + 1) + " / 6 步");
    for (let i = 0; i < c; i++)
      rect(
        48 + (i * 564) / c,
        74,
        564 / c - 1,
        28,
        i === r[1] ? orange : light,
        1,
      );
    txt([48, 121], "−12 mm", muted, 15, "left");
    txt([612, 121], "+12 mm", muted, 15, "right");
    txt([330, 121], "动作编号　" + r[1], orange, 16);
    for (const [j, label, color] of [
      [2, "请求位置", blue],
      [4, "执行位置", orange],
    ]) {
      const y = j === 2 ? 188 : 270;
      line([55, y], [605, y], light, 2);
      tick(330, y, muted);
      txt([330, y - 25], label + "　" + n(r[j]) + " mm", color);
      rows
        .slice(0, k + 1)
        .forEach((step, i) =>
          dot([330 + scale * step[j], y], i === k ? 9 : 4, color),
        );
    }
    return ["动作编号", String(r[1]), "累计偏差", n(r[5]) + " mm"];
  }
  if (id === "wam") {
    const i = Math.min(8, Math.floor(t * 9)),
      r = run(a, 12, b, c)[i];
    title("接触事件对齐", "第 " + i + " 帧");
    for (const [label, y, color, x, pos] of [
      ["视觉预测", 120, blue, i * a, r[2]],
      ["动作重放", 239, orange, r[1], r[3]],
    ]) {
      txt([32, y - 28], label, color, 16, "left");
      line([42, y + 24], [620, y + 24], muted, 2);
      const tip = 114 + x * 4.8,
        block = 114 + (12 + pos - 30) * 4.8;
      rect(44, y - 10, Math.min(tip, block) - 44, 20, ink);
      rect(Math.min(tip, block) - 9, y - 19, 9, 38, ink);
      rect(block, y - 21, 43, 44, color);
      line([171.6, y - 28], [171.6, y + 34], muted, 1, true);
      txt([334, y + 44], "方块位置　" + n(pos) + " mm", color, 16);
    }
    return ["夹爪行程", r[1] + " mm", "预测残差", n(r[4]) + " mm"];
  }
  if (id === "foundation") {
    const rows = run(a, b, c),
      k = Math.min(3, Math.floor(t * 4));
    title("技能候选排序", "语言分 × 可行性");
    ["候选", "语言", "可行性", "联合评分"].forEach((s, i) =>
      txt([[90, 212, 329, 508][i], 81], s, muted, 16),
    );
    rows.forEach(([name, lang, can, score], i) => {
      const y = 122 + i * 54;
      if (k === i) rect(22, y - 21, 616, 42, "#edf3fb");
      txt([90, y], name, ink, 16);
      txt([212, y], lang.toFixed(2), blue);
      txt([329, y], can.toFixed(2), green);
      rect(406, y - 6, 146, 12, light);
      if (score) rect(406, y - 6, 146 * score, 12, i ? blue : orange);
      txt([600, y], n(score, 3), i ? ink : orange, 16);
    });
    return [
      "首选技能",
      rows[0][0],
      "领先分值",
      String(n(rows[0][3] - rows[1][3], 3)),
    ];
  }
  if (id === "agent") {
    const p = a / 100,
      q = b / 100,
      rows = run(a, b, c);
    title("一次观测的决策树", "数字为联合概率");
    const branches = [
      [p * q, (1 - p) * (1 - q)],
      [p * (1 - q), (1 - p) * q],
    ];
    const root = [87, 184];
    branches.forEach(([left, right], i) => {
      const y = 116 + 134 * i,
        at = [285, y],
        col = i ? orange : blue;
      line(root, at, col, 2);
      for (let j = 0; j < 2; j++) {
        const win = j === +(right > left),
          yy = y + (j ? 27 : -27),
          end = [487, yy];
        line(at, end, win ? green : light, win ? 3 : 2);
        txt(
          [557, yy],
          (j ? "右  " : "左  ") + (j ? right : left).toFixed(3),
          win ? green : muted,
        );
        if (win && i === Math.min(1, Math.floor(2 * t))) {
          const u = t * 2 - i;
          dot(
            u < 0.5
              ? [87 + 396 * u, 184 + (y - 184) * 2 * u]
              : [285 + 202 * (2 * u - 1), y + (yy - y) * (2 * u - 1)],
            6,
            orange,
          );
        }
      }
      rect(232, y - 19, 106, 38, col);
      txt(at, i ? "报告右" : "报告左", "#fff");
    });
    rect(25, 165, 124, 38, ink);
    txt(root, "左侧 " + a + "%", "#fff");
    return [
      "观察后命中",
      n(rows[2][1] * 100) + "%",
      "净增益",
      n(rows[2][3] - Math.max(p, 1 - p), 3) + " 分",
    ];
  }
  if (id === "rua") {
    const now = Math.floor(t * 720),
      events = run(a, b, c, 6),
      last = events.filter((r) => r[0] <= now).at(-1);
    title("任务事件流", now + " ms");
    const x = (ms) => 142 + ms * 0.66;
    for (const [label, y, color, lo, hi] of [
      ["执行", 101, blue, 60, a],
      ["观测传输", 164, orange, b, b + 30],
    ]) {
      txt([81, y], label, ink, 16);
      line([142, y], [617, y], light, 2);
      rect(x(lo), y - 9, x(hi) - x(lo), 18, color);
      txt([(x(lo) + x(hi)) / 2, y + 27], lo + "–" + hi + " ms", color, 15);
    }
    line([x(now), 69], [x(now), 203], green, 3);
    txt([330, 229], "最新事件　" + last[1], ink, 18);
    for (let i = 0; i < 2; i++) {
      const val = last[i + 3];
      rect(32 + i * 308, 255, 286, 46, val === "通过" ? "#d8f1e8" : "#f9ebdd");
      txt(
        [175 + i * 308, 278],
        (i ? "严格核验" : "只看回执") + "　" + val,
        val === "通过" ? green : orange,
      );
    }
    return ["采样相对完成", b - a + " ms", "严格核验", last[4]];
  }
  if (id === "demos") {
    title("同一段匀速示范", "0 – 500 ms");
    const x = (ms) => 102 + ms * 0.89;
    for (const [name, y, delta, color] of [
      ["基准", 106, 0, blue],
      ["相机", 214, c, orange],
    ]) {
      txt([48, y], name, color);
      line([x(delta), y], [x(500 + delta), y], light, 3);
      for (let i = 0; i <= b / 2; i++)
        tick(x((1000 * i) / b + delta), y, color);
      dot([x(500 * t + delta), y], 9, ink);
      txt(
        [330, y + 42],
        n(500 * t + delta, 0) +
          " ms　/　" +
          n((a * (500 * t + delta)) / 1000, 1) +
          " mm",
        color,
        16,
      );
    }
    txt([330, 303], "竖线为采样点，黑点为当前时刻", muted, 16);
    return [
      "相邻位移",
      n(a / b) + " mm",
      "错位距离",
      n((a * c) / 1000) + " mm",
    ];
  }
  if (id === "diffusion") {
    const rows = run(a, b, c);
    title("两种示范与逐点均值", "俯视　/　mm");
    const center = [330, 187],
      scale = 1.28;
    dot(center, b * scale, "#f8ded6", orange, 2);
    for (const [i, [name, h]] of rows.entries()) {
      const color = [blue, green, orange][i];
      const points = pts(201, (x) => [
        202 + x * scale,
        187 - scale * h * Math.sin((Math.PI * x) / 200),
      ]);
      path(points, color, i === 2 ? 4 : 2, i !== 2);
      dot(points[Math.round(t * 200)], 7, color);
      txt([i === 1 ? 554 : 100, [96, 275, 238][i]], name, color);
    }
    return ["均值净距", n(rows[2][2]) + " mm", "轨迹检查", rows[2][4]];
  }
  const x = (w) => 80 + w * 5.22,
    y = (r) => 285 - 2.1 * r;
  title("策略排名与场景配比", "熟悉场景占比 " + a + "%");
  const rows = run(a, a, b, c);
  for (let i = 0; i <= 4; i++) {
    const w = i * 25;
    line([x(w), 68], [x(w), 285], light, 1);
    txt([x(w), 308], w + "%", muted, 15);
  }
  rows.forEach(([name, val], i) => {
    const start = i ? c : b,
      end = i ? 86 : 96,
      col = i ? blue : orange;
    line([x(0), y(start)], [x(100), y(end)], col, 3);
    dot([x(100 * t), y(start + t * (end - start))], 5, col);
    dot([x(a), y(val)], 8, col);
    txt([43, y(start)], i ? "B" : "A", col, 18);
  });
  line([x(a), 65], [x(a), 284], ink, 2, true);
  return ["策略 A", n(rows[0][1]) + "%", "策略 B", n(rows[1][1]) + "%"];
}
