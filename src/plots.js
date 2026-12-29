// Coordinates use a 700-unit viewbox. All plots use the data exported with this case.
const mint = "#71deca",
  blue = "#87bcff",
  orange = "#ff9a5e",
  faint = "#526984",
  gray = "#aec2d9";
const palette = [orange, mint, blue, "#c5a5fa", "#e6d38c", "#f0a9c6"];
const num = (x) => (typeof x === "number" ? Number(x.toFixed(3)) : x);
const line = (x, y, a, b, c, w = 1, dash = "") =>
  `<line x1="${x}" y1="${y}" x2="${a}" y2="${b}" stroke="${c}" stroke-width="${w}" stroke-dasharray="${dash}"/>`;
const rect = (x, y, w, h, c, opacity = 1) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" opacity="${opacity}" rx="2"/>`;
const circle = (x, y, r, c) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const label = (x, y, text, c = gray, anchor = "middle") =>
  `<text x="${x}" y="${y}" fill="${c}" text-anchor="${anchor}">${text}</text>`;
const svg = (name, h, body) =>
  `<div class="chart"><svg role="img" aria-label="${name}" viewBox="0 0 700 ${h}">${body}</svg></div><button class="plotZoom" aria-pressed="false">放大图表 ＋</button>`;
const info = (s) => `<div class="verdict">${s}</div>`;
const each = (a, f) => a.map(f).join("");
const span = (min, max, a, b) => (x) =>
  a + ((x - min) * (b - a)) / (max - min || 1);
function gears(rows, [n, t, load, eta]) {
  const min = load / ((t * eta) / 100),
    max = n / 36;
  const x = span(
    Math.min(36, rows[0][2]) * 0.93,
    Math.max(36, rows.at(-1)[2]) * 1.045,
    59,
    667,
  );
  const y = span(
    Math.min(load, rows.at(-1)[3]) * 0.9,
    Math.max(load, rows[0][3]) * 1.12,
    177,
    23,
  );
  const ok = rows.filter((r) => r[4] === "通过");
  const caption = ok.length
    ? "可装配且满足工况　" + ok.map((r) => r[0]).join("、")
    : min > max
      ? "转速与力矩要求互斥。更换齿数也无解。"
      : "理论上可行，库存齿轮没有匹配的齿数。";
  return (
    svg(
      "齿数对的转速与力矩，右上着色区域同时满足两项下限",
      218,
      rect(x(36), 20, 677 - x(36), y(load) - 20, mint, 0.08) +
        line(x(36), 20, x(36), 183, mint, 1, "4 4") +
        line(48, y(load), 677, y(load), mint, 1, "4 4") +
        label(46, 15, "N·m", gray, "end") +
        label(41, y(load) + 4, load, mint, "end") +
        label(x(36), 201, "36", mint) +
        label(679, 201, "rpm", gray, "end") +
        line(48, 20, 48, 182, faint) +
        line(48, 182, 677, 182, faint) +
        each(rows, ([id, , s, t, f], i) => {
          const col = f === "通过" ? mint : orange,
            a = rows[i - 1];
          return (
            (i ? line(x(a[2]), y(a[3]), x(s), y(t), faint, 1.5) : "") +
            circle(x(s), y(t), 5, col) +
            label(x(s), y(t) + (i % 2 ? 23 : -11), id.replaceAll(" ", ""), col)
          );
        }),
    ) + info(caption + "　最低传动比 " + num(min) + "，最高 " + num(max))
  );
}
function pulses(rows, [lead, v, limit, spacing, budget]) {
  const cap = (limit * budget) / 100,
    max = Math.max(cap, rows.at(-1)[2]),
    x = (j) => (j * 498) / max;
  return (
    svg(
      "各细分档所需脉冲频率与可用带宽",
      216,
      label(29, 18, "细分") +
        label(626, 18, "需求 / kHz") +
        label(
          Math.max(118, Math.min(500, 70 + x(cap))),
          18,
          num(cap) + " 上限",
          mint,
        ) +
        each(rows, ([m, pitch, rate, , result], i) => {
          const y = 39 + i * 30;
          return (
            label(29, y + 5, "×" + m) +
            rect(70, y - 6, x(rate), 12, pitch > spacing ? faint : mint) +
            (rate > cap
              ? rect(70 + x(cap), y - 6, x(rate - cap), 12, orange)
              : "") +
            label(626, y + 5, num(rate), result === "满足" ? mint : gray)
          );
        }) +
        line(70 + x(cap), 24, 70 + x(cap), 205, mint, 1, "4 3"),
    ) +
    info(
      "间距要求至少 " +
        num((5 * lead) / spacing) +
        " 细分，脉冲带宽允许至 " +
        num((5 * cap * lead) / v) +
        " 细分。灰色段间距过大，橙色段超出带宽。",
    )
  );
}
function flow(rows, [, duration, extra]) {
  const x = span(0, rows.at(-1)[3], 55, 640);
  return (
    svg(
      "采集、排队、推理和执行的八帧甘特图",
      259,
      each(
        ["采集", "排队", "推理", "执行"],
        (labelText, i) =>
          rect(65 + i * 150, 6, 16, 10, [blue, faint, orange, mint][i]) +
          label(89 + i * 150, 16, labelText, gray, "start"),
      ) +
        each(rows, ([f, a, b, end, , total], i) => {
          const y = 35 + i * 25;
          const ts = [
            a,
            a + 12,
            b,
            b + duration + (f === 3 ? extra : 0),
            end - 18,
            end,
          ];
          return (
            label(31, y + 11, "#" + f) +
            each([blue, faint, orange, faint, mint], (col, j) =>
              rect(x(ts[j]), y, x(ts[j + 1]) - x(ts[j]), 13, col),
            ) +
            label(x(end) + 7, y + 11, total, gray, "start")
          );
        }) +
        label(55, 251, "0 ms") +
        label(640, 251, rows.at(-1)[3] + " ms"),
    ) +
    info(
      "末尾数字为帧时延（ms）。最高排队 " +
        Math.max(...rows.map((r) => r[4])) +
        " ms，末帧仍等待 " +
        rows.at(-1)[4] +
        " ms。",
    )
  );
}
function graph(rows, [, a, b], index) {
  const nodes = {
    S: [51, 100],
    A: [240, 40],
    B: [240, 162],
    C: [429, 40],
    G: [621, 100],
  };
  const [step, node, g, , path] = rows[index];
  const edges = [
    ["S", "A", 3],
    ["S", "B", 1],
    ["A", "C", a],
    ["B", "C", b],
    ["B", "G", 8],
    ["C", "G", 1],
  ];
  return (
    svg(
      "搜索队列取出的路径和边权",
      200,
      each(edges, ([from, to, cost]) => {
        const [x, y] = nodes[from],
          [u, v] = nodes[to],
          on = path.includes(from + " → " + to),
          color = on ? mint : faint;
        const t = Math.atan2(v - y, u - x),
          p = u - 23 * Math.cos(t),
          q = v - 23 * Math.sin(t);
        return (
          line(x, y, p, q, color, on ? 3 : 1.5) +
          each([-1, 1], (s) =>
            line(
              p,
              q,
              p - 9 * Math.cos(t + s * 0.42),
              q - 9 * Math.sin(t + s * 0.42),
              color,
              2,
            ),
          ) +
          label((x + u) / 2, (y + v) / 2 - 8, cost, on ? mint : gray)
        );
      }) +
        each(
          Object.entries(nodes),
          ([s, [x, y]]) =>
            circle(
              x,
              y,
              21,
              node === s ? orange : path.includes(s) ? mint : faint,
            ) +
            circle(x, y, 19, "#15202f") +
            label(x, y + 5, s, node === s ? orange : gray),
        ),
    ) +
    info("第 " + step + " 步　取出 " + node + "　已走成本 " + g + "　" + path)
  );
}
function ellipses(rows, [sa, sb]) {
  const scale = 42 / Math.max(...rows.map((r) => r[3]));
  return (
    svg(
      "六种肘角下的位置误差椭圆",
      156,
      each(rows, ([q, , , a, b], i) => {
        const x = 67 + 113 * i,
          t = (q * Math.PI) / 180,
          u = -90 * Math.sin(t),
          v = 90 * Math.cos(t);
        const A = u * u * (sa ** 2 + sb ** 2),
          B = u * ((120 + v) * sa ** 2 + v * sb ** 2),
          C = (120 + v) ** 2 * sa ** 2 + v ** 2 * sb ** 2;
        const angle = (-Math.atan2(2 * B, A - C) * 90) / Math.PI;
        return (
          line(x, 9, x, 109, faint) +
          line(x - 49, 59, x + 49, 59, faint) +
          `<ellipse cx="${x}" cy="59" rx="${scale * a}" ry="${Math.max(0.3, scale * b)}" transform="rotate(${angle} ${x} 59)" fill="#71deca28" stroke="${mint}" stroke-width="1.8"/>` +
          label(x, 139, q + "°")
        );
      }),
    ) +
    info(
      "各图等比例，横轴 X，纵轴 Y。最大半长轴 " +
        num(42 / scale) +
        " mm。手臂伸直时一阶误差只沿切线方向。",
    )
  );
}
function reach(rows, [y]) {
  const k = 0.93;
  return (
    svg(
      "取料点与内外可达边界",
      252,
      circle(282, 212, 210 * k, "#203b49") +
        circle(282, 212, 30 * k, "#15202f") +
        line(43, 212, 520, 212, faint) +
        line(282, 10, 282, 245, faint) +
        line(
          282 + k * rows[0][0],
          212 - k * y,
          282 + k * rows.at(-1)[0],
          212 - k * y,
          blue,
          1.5,
          "4 3",
        ) +
        each(
          rows,
          ([x, , a], i) =>
            circle(282 + x * k, 212 - k * y, 5, a === "越界" ? orange : mint) +
            label(282 + x * k, 193 - k * y, i + 1),
        ) +
        label(555, 79, "R = 210 mm", gray, "start") +
        label(555, 110, "r = 30 mm", gray, "start") +
        label(555, 157, "● 可达", mint, "start") +
        label(555, 186, "● 越界", orange, "start"),
    ) +
    info(
      "9 个取料点中有 " +
        rows.filter((r) => r[2] === "越界").length +
        " 个越界。图中编号按 X 递增，底部截取了工作空间的上半部。",
    )
  );
}
function attention(rows) {
  return svg(
    "注意力分配和二维抓取输出",
    194,
    each(
      ["区域一", "区域二", "区域三"],
      (name, i) =>
        rect(125 + i * 129, 9, 14, 9, palette[i]) +
        label(149 + i * 129, 19, name, gray, "start"),
    ) +
      label(588, 19, "输出 (X, Y)") +
      each(rows, ([name, a, b, c, x, y], i) => {
        let pos = 112,
          top = 44 + i * 39;
        return (
          label(98, top + 12, name, gray, "end") +
          each([a, b, c], (v, j) => {
            const w = 3.66 * v;
            pos += w;
            return rect(pos - w, top, w, 16, palette[j]);
          }) +
          label(588, top + 12, "(" + num(x) + ", " + num(y) + ")")
        );
      }),
  );
}

const series = {
  // x axis, series indices in each row
  backlash: [1, 2],
  grip: [1, 2],
  pwm: [1, 2, 4],
  foc: [2, 3],
  feed: [1, 2],
  delay: [2, 3],
  lqr: [2, 3],
  stereo: [2, 3],
  imu: [2, 3],
  kalman: [1, 4],
  force: [4],
  pursuit: [2, 3, 4],
  softmax: [1, 2],
  clone: [1, 2, 3],
  occupancy: [2, 3, 4],
  rl: [1, 2],
  gradient: [3, 4],
  pick: [3, 4],
  latency: [2, 3, 4],
  payload: [1, 2],
  slam: [2],
  field: [1, 2, 3],
  profile: [1],
};
function traces(data, names, axis, tracking = false) {
  const xs = data.map((r) => r[0]),
    ys = data.flatMap((r) => r.slice(1));
  const lo = Math.min(0, ...ys),
    hi = Math.max(1e-8, ...ys);
  const x = span(Math.min(...xs), Math.max(...xs), 89, 669),
    y = span(lo, hi, 181, 40);
  const tick = (v) => (Math.abs(v) > 1e4 ? v.toExponential(1) : num(v));
  let previous = -Infinity;
  const ticks = tracking
    ? [0, 1, 2, 3, 4, 5, 6]
    : xs.filter((v) => {
        if (x(v) - previous < 56) return false;
        previous = x(v);
        return true;
      });
  const lines = each(names, (name, i) => {
    const points = each(data, (r) => x(r[0]) + "," + y(r[i + 1]) + " ");
    return (
      rect(83 + i * (592 / names.length), 8, 15, 5, palette[i]) +
      label(106 + i * (592 / names.length), 16, name, palette[i], "start") +
      `<polyline points="${points}" fill="none" stroke="${palette[i]}" stroke-width="2.2"/>` +
      (tracking
        ? ""
        : each(data, (r) => circle(x(r[0]), y(r[i + 1]), 4, palette[i])))
    );
  });
  return svg(
    names.join("、") + " 随 " + axis + " 的变化",
    234,
    each([0, 0.25, 0.5, 0.75, 1], (f) => {
      const v = lo + f * (hi - lo);
      return (
        line(87, y(v), 674, y(v), "#2a3c53") +
        label(78, y(v) + 4, tick(v), gray, "end")
      );
    }) +
      line(87, y(0), 674, y(0), faint) +
      (tracking
        ? rect(89, y(1.02), 580, y(0.98) - y(1.02), mint, 0.18) +
          line(89, y(1), 669, y(1), mint, 1, "3 4")
        : "") +
      lines +
      each(ticks, (v) => label(x(v), 204, num(v))) +
      label(368, 228, axis),
  );
}
function response(c, p, rows) {
  const paths = [];
  let cursor = 0;
  c.run(...p, (kd, t, value) => {
    if (!t) cursor = 0;
    if (kd === 0) paths.push([t]);
    paths[cursor++].push(value);
  });
  const good = rows
    .filter((r) => r[1] <= 10 && typeof r[2] === "number")
    .sort((a, b) => a[2] - b[2]);
  return (
    traces(
      paths,
      rows.map((r) => "Kd " + r[0]),
      "时间 / s",
      true,
    ) +
    info(
      "绿色带为目标 ±2%。" +
        (good.length
          ? "在超调 ≤ 10% 且窗内收敛的方案中，Kd = " +
            good[0][0] +
            " 调节最快，用时 " +
            num(good[0][2]) +
            " s。"
          : "这六组均未同时满足超调 ≤ 10% 和窗内收敛。"),
    )
  );
}
function trials(c, rows, p) {
  const cells = [];
  c.run(...p, (bias, seed, step) => cells.push([bias, seed, step]));
  return (
    svg(
      "二十个独立种子在不同目标偏置下的结果",
      222,
      each(
        rows,
        ([bias, n], i) =>
          label(62, 46 + i * 31, bias + "%", gray, "end") +
          label(649, 46 + i * 31, n + " / 20", mint),
      ) +
        each(
          rows.map((r) => r[0]),
          (_, i) =>
            each(cells.slice(i * 20, i * 20 + 20), ([, seed, step]) => {
              const x = 80 + (seed - 1) * 26;
              return (
                (i === 0 ? label(x + 10, 18, seed) : "") +
                rect(
                  x,
                  31 + i * 31,
                  20,
                  20,
                  step ? mint : faint,
                  step ? 1 - step / 260 : 0.38,
                )
              );
            }),
        ),
    ) +
    info(
      "每列是同一个随机种子。青色越亮，穿过窄门所用步数越少。灰格表示 180 步内未到达。",
    )
  );
}
function sim(rows) {
  return (
    svg(
      "质量和阻尼变化后的阶跃峰值",
      215,
      label(114, 27, "质量 / 阻尼") +
        each(rows.slice(0, 3), ([, d], j) => label(260 + 151 * j, 27, num(d))) +
        each(rows, ([m, , peak], i) => {
          const y = 43 + Math.floor(i / 3) * 55,
            x = 190 + (i % 3) * 151;
          return (
            (i % 3 ? "" : label(114, y + 28, num(m) + " kg")) +
            rect(x, y, 140, 46, orange, Math.max(0.08, (peak - 1) * 0.84)) +
            label(x + 70, y + 28, num(peak), "white")
          );
        }),
    ) +
    info(
      "色深表示超调幅度。中心格为标称组合，九组的最大峰值为 " +
        num(Math.max(...rows.map((r) => r[2]))) +
        "。",
    )
  );
}
function reachability(rows) {
  const filtered = rows.filter((r) =>
    ["通过", "满足", "可行"].includes(r.at(-1)),
  );
  return info(
    filtered.length
      ? "满足约束的候选　" + filtered.map((r) => r[0]).join("、")
      : "当前各候选均超出至少一项约束。",
  );
}
export const steppable = ["astar", "state", "rua"];
export function plot(id, c, p, rows, index = rows.length - 1) {
  if (id === "rua") {
    const [at, event, stamp, loose, strict] = rows[index];
    return info(
      `${at} ms　${event}　·　宽松判定　${loose}　/　严格判定　${strict}`,
    );
  }
  if (id === "vla" || id === "wam") {
    const cols = id === "vla" ? [2, 3, 4] : [2, 3];
    return (
      traces(
        rows.map((row) => [row[0], ...cols.map((i) => row[i])]),
        cols.map((i) => c.head[i]),
        c.head[0],
      ) +
      info(
        id === "vla"
          ? `六步累计偏差　${num(rows.at(-1)[5])} mm`
          : `首次预测位移　${rows.find((r) => r[2] > 30)?.[0] ?? "窗口内未发生"}　/　首次重放位移　${rows.find((r) => r[3] > 30)?.[0] ?? "窗口内未发生"}`,
      )
    );
  }
  const axes = {
    foundation: [3],
    agent: [1, 3],
    demos: [3, 4],
    diffusion: [2],
    evaluation: [1, 2],
  }[id];
  if (axes) {
    const plot = bars(
      c.title,
      rows,
      axes,
      axes.map((i) => c.head[i]),
      c.head[0],
    );
    if (id === "foundation") return plot + info("当前首选　" + rows[0][0]);
    if (id === "agent")
      return (
        plot +
        info(
          "额外观测净收益　" +
            num(rows[2][3] - Math.max(rows[0][3], rows[1][3])),
        )
      );
    if (id === "evaluation")
      return (
        plot +
        info("现场 A 相对 B　" + num(rows[0][2] - rows[1][2]) + " 个百分点")
      );
    return plot;
  }
  if (id === "gear") return gears(rows, p);
  if (id === "step") return pulses(rows, p);
  if (id === "pipeline") return flow(rows, p);
  if (id === "attention") return attention(rows);
  if (id === "ik") return reach(rows, p);
  if (id === "arm") return ellipses(rows, p);
  if (id === "astar") return graph(rows, p, index);
  if (id === "pid") return response(c, p, rows);
  if (id === "rrt") return trials(c, rows, p);
  if (id === "sim") return sim(rows);
  if (id === "state") {
    const [t, event, lax, strict] = rows[index];
    return info(
      t +
        " ms　" +
        event +
        "　" +
        (strict === lax
          ? "两套逻辑均处于「" + lax + "」"
          : "状态机分歧　仅看状态 → " + lax + "，核对请求 → " + strict),
    );
  }
  if (series[id]) {
    const cols = series[id];
    const values = rows.map((r) => [r[0], ...cols.map((i) => r[i])]);
    if (!values.flat().every(Number.isFinite)) return "";
    const graph = traces(
      values,
      cols.map((i) => c.head[i]),
      c.head[0],
    );
    if (id === "force") {
      const max = Math.max(
        ...rows.filter((r) => r[1] === "验证").map((r) => Math.abs(r[4])),
      );
      return (
        graph + info("三个独立验证点的最大绝对残差为 " + num(max) + " N。")
      );
    }
    if (id === "kalman")
      return (
        graph +
        info(
          "第 3 帧 NIS = " +
            num(rows[2][2]) +
            "，" +
            (rows[2][3] === 0
              ? "观测被拒绝，估计保留在预测值。"
              : "观测被接纳，实际增益为 " + num(rows[2][3]) + "。"),
        )
      );
    if (id === "pick") {
      const best = [...rows].sort((a, b) => b[4] - a[4])[0];
      return (
        graph +
        info(
          "按合格件数排序，最优档为 " +
            best[0] +
            " m/s，预计 " +
            num(best[4]) +
            " 件/min。",
        )
      );
    }
    return graph;
  }
  if (["camera", "screw", "filter", "serial"].includes(id))
    return reachability(rows);
  return diagnosis(id, c, rows, p);
}

// Discrete alternatives have no continuous axis. Keep their labels aligned with
// the original records, and use the same scale for each row of a comparison.
function bars(name, rows, cols, labels, axis, colors = palette) {
  const v = rows.flatMap((row) => cols.map((i) => row[i]));
  const limit = Math.max(...v.map(Math.abs), 1e-8);
  const left = v.some((x) => x < 0) ? 380 : 155;
  const scale = (614 - left) / limit;
  const stride = cols.length * 11 + 12;
  const h = 52 + stride * rows.length;
  return svg(
    name,
    h,
    label(138, 20, axis, gray, "end") +
      each(
        labels,
        (s, i) =>
          rect(171 + i * 223, 11, 14, 7, colors[i]) +
          label(193 + i * 223, 19, s, colors[i], "start"),
      ) +
      line(left, 33, left, h - 11, faint) +
      each(
        rows,
        (r, j) =>
          label(138, 42 + stride * j + stride / 2, r[0], gray, "end") +
          each(cols, (key, i) => {
            const y = 40 + stride * j + i * 11,
              x = left + scale * r[key];
            return (
              rect(Math.min(left, x), y, Math.abs(left - x), 8, colors[i]) +
              label(
                r[key] < 0 ? x - 6 : x + 6,
                y + 8,
                num(r[key]),
                colors[i],
                r[key] < 0 ? "end" : "start",
              )
            );
          }),
      ),
  );
}
function wheelTrace(rows) {
  let start = 0;
  const total = rows.reduce((s, r) => s + r[3], 0),
    x = span(0, total, 76, 655);
  const limit = Math.max(
    ...rows.flatMap((r) => [Math.abs(r[1]), Math.abs(r[2])]),
  );
  return (
    svg(
      "保持路径形状的左右轮分段速度",
      219,
      label(27, 49, "左轮", mint) +
        label(27, 138, "右轮", orange) +
        line(76, 66, 655, 66, faint) +
        line(76, 155, 655, 155, faint) +
        each(rows, ([n, l, r, t]) => {
          const a = x(start),
            b = x(start + t);
          start += t;
          return (
            line(a, 17, a, 196, faint, 1, "3 4") +
            label((a + b) / 2, 16, n) +
            each([l, r], (v, i) => {
              const y = 66 + i * 89,
                z = y - (36 * v) / limit;
              return (
                rect(
                  a,
                  Math.min(y, z),
                  b - a,
                  Math.abs(z - y),
                  [mint, orange][i],
                  0.25,
                ) + line(a, z, b, z, [mint, orange][i], 2.5)
              );
            }) +
            label(a, 211, num(start - t))
          );
        }) +
        label(655, 211, num(total) + " s"),
    ) +
    info("路线完成时间 " + num(total) + " s。水平线为零速，第四段两轮反向。")
  );
}
function pairing(rows, [offset]) {
  const x = span(-28, 211, 90, 663);
  const match = rows.filter((r) => r[1] !== "缺帧");
  return (
    svg(
      "校时后的跨传感器配对",
      154,
      label(60, 48, "相机") +
        label(60, 114, "雷达") +
        line(85, 43, 667, 43, faint) +
        line(85, 110, 667, 110, faint) +
        each(match, ([cam, , lidar]) =>
          line(x(cam), 43, x(lidar), 110, blue, 2),
        ) +
        each(
          rows,
          ([cam, raw]) =>
            circle(x(cam), 43, 5, raw === "缺帧" ? orange : mint) +
            label(x(cam), 25, cam),
        ) +
        each(
          [9, 48, 86, 130, 169],
          (v) =>
            circle(
              x(v + offset),
              110,
              5,
              match.some((r) => r[1] === v) ? mint : orange,
            ) + label(x(v + offset), 137, v + offset),
        ),
    ) +
    info(
      "按补偿后时间（ms）配对　" +
        match.length +
        " / 6 帧匹配" +
        (match.length
          ? "，最大错位 " + num(Math.max(...match.map((r) => r[4]))) + " mm。"
          : "。"),
    )
  );
}
function diagnosis(id, c, rows, p) {
  const end = rows.at(-1),
    first = rows[0];
  const best = (i, f = 1) => [...rows].sort((a, b) => f * (a[i] - b[i]))[0];
  const draw = (cols) =>
    bars(
      c.title,
      rows,
      cols,
      cols.map((i) => c.head[i]),
      c.head[0],
    );
  switch (id) {
    case "crank":
      return (
        draw([4]) +
        info(
          "最长连杆缩短至 " +
            first[0] +
            " mm，最大侧力增为 " +
            num(first[4] / end[4]) +
            " 倍，峰速增为 " +
            num(first[2] / end[2]) +
            " 倍。",
        )
      );
    case "jacobian":
      return (
        draw([3]) +
        info(
          "肘角为零时，目标方向上的 " +
            num(end[3]) +
            " mm/s 无法实现。比较阻尼变化前后的跟踪残差和关节速度。",
        )
      );
    case "motor":
      return (
        draw([3, 4]) +
        info(
          "最高电压工况的机械功率占输入的 " +
            num((100 * end[3]) / (end[3] + end[4])) +
            "%。",
        )
      );
    case "encoder":
      return (
        traces(
          rows.map((r, i) => [i + 1, r[3], r[4]]),
          c.head.slice(3),
          "采样间隔编号",
        ) +
        info(
          "4094 → 6 跨零时，直接相减得到 −4088。折回后前进 8 个计数，本次时间间隔为 " +
            num(p[0] - p[1]) +
            " ms。",
        )
      );
    case "power":
      return (
        draw([3]) +
        info(
          "容量按 65% 计时，24 V 电池可完成 " +
            first[3] +
            " 轮任务，连续运行 " +
            first[3] * 6 +
            " 分钟。",
        )
      );
    case "bus":
      return (
        draw([2, 3]) +
        info(
          "截止期 " +
            p[2] +
            " ms。" +
            (rows.some((r) => r[1] > 100)
              ? "部分工况占用率超过 100%，表中只描述空队列开始的第一批。"
              : "在给定前置帧范围内，最多有 " + end[4] + " 个轴迟到。"),
        )
      );
    case "winding":
      return (
        draw([4]) +
        info(
          "中心读数对应 L = " +
            num(rows[2][3]) +
            " mH。电流偏差 ±0.1 A 时，反算范围为 " +
            num(end[3]) +
            " 至 " +
            num(first[3]) +
            " mH。",
        )
      );
    case "spring":
      return (
        draw([4]) +
        info(
          "只改变末峰读数，阻尼估计的跨度已达到 " +
            num(first[4] - end[4]) +
            " N·s/m。",
        )
      );
    case "sample":
      return info(
        "首次观测有 " +
          rows.length +
          " 个候选。复测后仍可能为 " +
          rows
            .filter((r) => r[3] === "保留")
            .map((r) => r[0])
            .join("、") +
          " Hz。",
      );
    case "windup":
      return (
        draw([1]) +
        info(
          "从切换时刻开始计时。未过零表示在观测窗口内没有穿过原点，不能据此判定响应没有回落。",
        )
      );
    case "lidar":
      return (
        draw([3]) +
        info(
          "在扫描起始相位均匀的假设下，最远采样点的漏检概率为 " +
            num(100 - end[3]) +
            "%。",
        )
      );
    case "distort":
      return info(
        "第 " +
          end[0] +
          " 步 · " +
          end[4] +
          "　r = " +
          num(end[1]) +
          "，局部导数 " +
          num(end[3]) +
          "。" +
          (end[4] === "迭代" ? "达到迭代上限，仍未满足残差要求。" : ""),
      );
    case "topic":
      return (
        draw([4]) +
        info(
          "链路预算内的最高候选分辨率为 " +
            (rows.filter((r) => r[4] >= 0).at(-1)?.[0] || "无") +
            "。",
        )
      );
    case "qos":
      return (
        draw([3, 4]) +
        info(
          "两种溢出策略的最大帧龄相差 " +
            num(Math.abs(first[4] - end[4])) +
            " ms。完成数相同也可能对应不同的数据新鲜度。",
        )
      );
    case "tf":
      return info(
        "所有航向的错误闭合差均为 " +
          num(first[4]) +
          " mm。扫描车体偏航不能消除传感器安装方向造成的误差。",
      );
    case "task":
      return info(
        "三个周期任务的名义利用率为 " +
          num(100 * rows.reduce((a, r) => a + r[1] / r[2], 0)) +
          "%。" +
          (rows.some((r) => r[4] !== "满足")
            ? "至少一个任务响应上界超期。"
            : "当前响应上界均未超过周期。"),
      );
    case "urdf":
      return traces(
        rows.map((r) => [r[0], r[4], r[5]]),
        c.head.slice(4),
        c.head[0],
      );
    case "sync":
      return pairing(rows, p);
    case "dijkstra":
      return (
        draw([3]) +
        info(
          "保留朝向时，最佳到达方向为" +
            best(3)[0] +
            "。仅按位置剪枝多耗时 " +
            num(first[3] - best(3)[3]) +
            " s。",
        )
      );
    case "odom":
      return (
        draw([5]) +
        info(
          "用未参与拟合的转弯验证，三种标定方案的最小绝对误差为 " +
            num(Math.min(...rows.map((r) => Math.abs(r[5])))) +
            "°。",
        )
      );
    case "neuron":
      return (
        draw([1, 2]) +
        info(
          "四种输入中有 " +
            rows.filter((r) => r[4] === "正确").length +
            " 种符合异或真值表。",
        )
      );
    case "knn":
      return info(
        "三种特征尺度下的判决依次为 " +
          rows.map((r) => r[4]).join(" → ") +
          "。" +
          (first[4] !== rows[1][4]
            ? "仅改变单位就改变了分类结果。"
            : "本次单位转换没有翻转多数票。"),
      );
    case "quant":
      return (
        draw([2, 3]) +
        info(
          "按弱通道误差选择「" +
            best(2)[0] +
            "」，按总体误差选择「" +
            best(4)[0] +
            "」。",
        )
      );
    case "drive":
      return wheelTrace(rows);
    case "error":
      return (
        draw([1]) +
        info(
          "最大单项为" +
            best(1, -1)[0] +
            "，占累计上界的 " +
            num((best(1, -1)[1] / end[2]) * 100) +
            "%。",
        )
      );
    case "extrinsic":
      return (
        draw([4]) +
        info(
          "移去已知异常点后，独立验证点的误差从 " +
            num(first[4]) +
            " mm 变为 " +
            num(end[4]) +
            " mm。",
        )
      );
  }
  return "";
}
