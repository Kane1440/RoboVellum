import { add } from "./define.js";
add(
  "astar",
  "CLMF",
  "让同一个优先队列分别运行 Dijkstra 和加权 A*",
  "起点经过 A 或 B 到达终点，两条路线还会在 C 汇合。边权为正，启发值 h(A)=1、h(B)=4、h(C)=1。每轮取出 g+wh 最小的节点，若发现更低成本就重新入队。观察算法第一次取出终点时得到哪一条路径。",
  "启发权重,0,3,0.1,1;A 到 C 代价,2,9,1,5;B 到 C 代价,3,8,1,3",
  "步|取出节点|g|优先级|当前路径",
  function graph(w, a, b) {
    const edges = {
      S: [
        ["A", 3],
        ["B", 1],
      ],
      A: [["C", a]],
      B: [
        ["C", b],
        ["G", 8],
      ],
      C: [["G", 1]],
      G: [],
    };
    const h = { S: 4, A: 1, B: 4, C: 1, G: 0 },
      best = { S: 0 },
      queue = [["S", 0, "S"]],
      log = [];
    while (queue.length) {
      queue.sort(([x, g], [y, k]) => g + w * h[x] - k - w * h[y]);
      const [u, d, path] = queue.shift();
      if (best[u] < d) continue;
      log.push([log.length + 1, u, d, d + w * h[u], path]);
      if (u === "G") break;
      for (const [v, cost] of edges[u]) {
        if (d + cost >= (best[v] ?? Infinity)) continue;
        best[v] = d + cost;
        queue.push([v, d + cost, path + " → " + v]);
      }
    }
    return log;
  },
  "默认最短路 S→B→C→G 成本为 5。把权重调到 3，先到达的终点可能来自 S→A→C→G，成本升至 9。把 w 归零可得到按已知路径成本排序的基线。展开算法可以查到全部六条边的权值。",
);
add(
  "dijkstra",
  "MLCF",
  "为每次转弯收费后，格点状态还够用吗",
  "机器人到达同一交叉口 P，有一条短路线面向北，另一条长路线面向东。下一段通往东侧，转向需要额外时间。若只用位置作键，朝东的高成本到达状态可能被提前删掉。",
  "转弯耗时 s,0,5,0.25,2;直行速度 m/s,0.5,2,0.1,1",
  "到 P 的朝向|已走 m|还需转弯|总时间 s|到 P 就剪枝",
  function heading(penalty, v) {
    const approaches = [
      ["北", 4, 1],
      ["东", 5, 0],
      ["西", 4.5, 2],
    ];
    return approaches.map(([h, d, n]) => [
      h,
      d,
      n,
      (d + 3) / v + n * penalty,
      d === 4 ? "保留" : "删除",
    ]);
  },
  "默认按位置剪枝会保留 9 秒方案，却删除 8 秒方案。两条路线的分界为转向时间等于多走 1 m 的时间。用 (x,y,朝向) 作状态，把转向成本放入边权，再用非负代价最短路算法。",
);
add(
  "rrt",
  "FCML",
  "相同地图上重复二十次，估计穿过窄门的成功率",
  "单位方形被 x = 0.5 的墙隔开，门心位于 y = 0.78，起终点为 (0.1,0.2) 和 (0.9,0.2)。每次扩展都检查线段与墙的交点。各组使用相同的二十个随机种子，每次最多扩展 180 次，距离终点 0.06 以内算到达。",
  "门宽 ×100,4,40,2,14;步长 ×100,3,25,1,10",
  "目标偏置 %|成功次数 / 20|成功均值步数|最慢成功步数",
  function trials(gap, step, record) {
    return [0, 10, 30, 60, 90, 100].map((bias) => {
      const wins = [];
      for (let seed = 1; seed <= 20; seed++) {
        let state = seed * 1337,
          completed = 0;
        const random = () => {
          state = (state * 16807) % 2147483647;
          return state / 2147483647;
        };
        const tree = [[0.1, 0.2]];
        for (let i = 1; i <= 180; i++) {
          const [x, y] =
            random() < bias / 100 ? [0.9, 0.2] : [random(), random()];
          let d = Infinity,
            a,
            b;
          for (const [u, v] of tree) {
            const k = (x - u) ** 2 + (y - v) ** 2;
            if (k < d) {
              d = k;
              a = u;
              b = v;
            }
          }
          if (!d) continue;
          const f = Math.min(1, step / 100 / Math.sqrt(d)),
            X = a + f * (x - a),
            Y = b + f * (y - b);
          if (
            (a - 0.5) * (X - 0.5) <= 0 &&
            Math.abs(b + ((0.5 - a) * (Y - b)) / (X - a) - 0.78) > gap / 200
          )
            continue;
          tree.push([X, Y]);
          if (Math.hypot(X - 0.9, Y - 0.2) < 0.06) {
            wins.push(i);
            completed = i;
            break;
          }
        }
        record?.(bias, seed, completed);
      }
      return [
        bias,
        wins.length,
        wins.length ? wins.reduce((x, y) => x + y) / wins.length : "—",
        wins.length ? Math.max(...wins) : "—",
      ];
    });
  },
  "把目标偏置提高到 100%，所有扩展都沿同一条被墙阻断的直线。只统计成功样本的平均步数会忽略未到达的代价，比较时要同时保留成功次数。这里的点机器人没有半径，实际窄门还要扣除外形和定位余量。",
);
add(
  "field",
  "CLFM",
  "构造一个合力为零却没有到达的反例",
  "默认目标在 x = 10，障碍中心在 x = 5。令吸引力为 x目标−x，在障碍左侧加入大小为 k/(5−x)² 的反向排斥。只要起点位于吸引占优的一侧，沿直线前进就会在障碍前遇到零合力点。",
  "排斥系数,1,40,1,8;目标坐标,8,16,1,10",
  "取样 x|吸引|排斥|合力|运动方向",
  function equilibrium(k, g) {
    const f = (x) => g - x - k / (5 - x) ** 2;
    let l = 0,
      r = 4.999;
    for (let i = 0; i < 50; i++) {
      const m = (l + r) / 2;
      if (f(m) > 0) l = m;
      else r = m;
    }
    return [-1, -0.2, 0, 0.2, Math.min(0.3, (5 - l) * 0.9)].map((d) => {
      const x = l + d;
      return [
        x,
        g - x,
        k / (5 - x) ** 2,
        f(x),
        Math.abs(f(x)) < 1e-7 ? "停住" : f(x) > 0 ? "向右" : "向左",
      ];
    });
  },
  "平衡点两侧的方向都指向它。提高排斥增益只会移动平衡点。二维导航还需要绕开障碍的拓扑信息，可用全局路径生成局部子目标，再让势场负责短距离修正。",
);
add(
  "odom",
  "LFMC",
  "用两次直行和一次原地转向标定轮距",
  "外部基准给出 5 m 直线。把两轮记录里程各自缩放到基准长度，再在原地转向数据中应用同一标度，反求有效轮距。最后用一段没有参与拟合的弧线检查航向误差。",
  "左轮直线记录 m,4.7,5.3,0.01,4.96;右轮直线记录 m,4.7,5.3,0.01,5.08;实测转角 °,160,200,1,180",
  "处理方式|左比例|右比例|轮距 m|验证转角 °|与 90° 差值",
  function odometry(l, r, theta) {
    const a = 5 / l,
      b = 5 / r,
      B = ((0.63 * a + 0.65 * b) * 180) / (theta * Math.PI);
    return [
      ["原始", 1, 1, 0.4],
      ["只修轮径", a, b, 0.4],
      ["同时修轮距", a, b, B],
    ].map(([name, x, y, w]) => {
      const turn = ((1.67 * y - 1.01 * x) * 180) / (Math.PI * w);
      return [name, x, y, w, turn, turn - 90];
    });
  },
  "标定转向的左右轮记录为 −0.63 和 0.65 m，验证弧线为 1.01 和 1.67 m。校正后仍有偏差时，比较不同地面和转向方向。单一轮距参数未必能解释所有侧滑。",
);
add(
  "pursuit",
  "MCLF",
  "把前视曲率限制转换为轮速预算",
  "车体沿 X 正向行驶，路径平行于车体，横向偏移 e。沿路径向前取距离 d，弦长平方为 d²+e²。根据 κ = 2e/(d²+e²) 求转弯曲率。轮距 0.45 m，左右轮速度共同缩放，保留原曲率。",
  "偏移 mm,20,300,10,140;期望速度 m/s,0.2,1.5,0.1,1;单轮上限 m/s,0.5,2,0.1,1.2",
  "前向距离 m|曲率 1/m|左轮 m/s|右轮 m/s|实际中心速度",
  function lookahead(mm, v, max) {
    const e = mm / 1000;
    return [0.12, 0.2, 0.35, 0.5, 0.8, 1.2].map((d) => {
      const k = (2 * e) / (d * d + e * e),
        l = v * (1 - 0.225 * k),
        r = v * (1 + 0.225 * k);
      const f = Math.min(1, max / Math.max(Math.abs(l), Math.abs(r)));
      return [d, k, l * f, r * f, v * f];
    });
  },
  "短前视可能要求内侧轮反转。若底盘只能向前滚动，则还要满足 |κ|≤2/B。减小中心速度能解决幅值超限，却不能改变轮速比的符号。",
);
add(
  "slam",
  "CMLF",
  "残差很小的一条假回环",
  "将直线轨迹压缩成一个待估终点 x。里程计给出 10.3 m，五个独立约束中有一个可疑值。先做等权最小二乘，再对大残差按 Huber 权重迭代重加权。10 m 真值仅用于最后比较。",
  "可疑约束 m,7,17,0.2,15;阈值 m,0.05,1,0.05,0.2",
  "迭代|估计 m|相对真值误差 m|可疑约束权重",
  function robust(value, delta) {
    const z = [10.3, 9.92, 10.02, 10.1, 9.98, value];
    let x = z.reduce((a, b) => a + b) / z.length;
    return Array.from({ length: 7 }, (_, i) => {
      const weights = z.map((v) =>
        Math.min(1, delta / Math.max(1e-9, Math.abs(v - x))),
      );
      const row = [i, x, x - 10, weights[5]];
      x =
        z.reduce((s, v, k) => s + v * weights[k], 0) /
        weights.reduce((a, b) => a + b);
      return row;
    });
  },
  "第 0 行是普通最小二乘。观察早期迭代里正常观测也可能被降权。鲁棒损失限制了异常值的影响，但没有验证地点是否真的重访。完整位姿图还需要固定参考系，并处理旋转与观测协方差。",
);
add(
  "occupancy",
  "LCMF",
  "重复扫描同一堵墙会产生怎样的过度置信",
  "五次命中来自相邻视角，再接收三次空闲观测。比较完全独立更新、相关命中折扣和对数几率截断。先验概率取 0.5。折扣仅施加给第一帧之后的连续命中，作为相关性的教学近似。",
  "命中概率,0.55,0.9,0.05,0.8;后续命中权重,0,1,0.1,0.2;空闲证据,0.1,0.45,0.05,0.25",
  "帧|证据|独立更新 %|折扣更新 %|截断更新 %",
  function grid(hit, weight, free) {
    let a = 0,
      b = 0,
      c = 0;
    const prob = (x) => 100 / (1 + Math.exp(-x));
    return Array.from({ length: 8 }, (_, i) => {
      const p = i < 5 ? hit : free,
        d = Math.log(p / (1 - p));
      a += d;
      b += d * (i > 0 && i < 5 ? weight : 1);
      c = Math.max(-3, Math.min(3, c + d));
      return [i + 1, i < 5 ? "命中" : "空闲", prob(a), prob(b), prob(c)];
    });
  },
  "注意第六帧以后概率降到 50% 以下的时刻。把最后三次空闲移到最前，未截断的等权累加顺序无关，逐步截断的结果则可能改变。阈值应结合动态物体和传感器可靠性评估。",
);
