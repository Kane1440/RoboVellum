import { add } from "./define.js";
add(
  "drive",
  "LCMF",
  "把一段仓库路线编译成左右轮命令",
  "小车要完成直行、左转圆弧、直行和原地右转。给出每段目标中心速度、角速度和时长，分别反算轮速。遇到饱和时，两侧速度按同一比例降低，同时延长该段时间以保留目标位移。",
  "轮距 m,0.25,0.8,0.05,0.45;轮速上限 m/s,0.2,1.5,0.1,0.8",
  "段|左轮 m/s|右轮 m/s|时长 s|终点 X m|终点 Y m|航向 °",
  function route(B, max) {
    let x = 0,
      y = 0,
      a = 0;
    return [
      [1, 0, 2],
      [0.6, 1, Math.PI / 2],
      [0.8, 0, 1.5],
      [0, -2, Math.PI / 4],
    ].map(([v, w, t], i) => {
      const l = v - (w * B) / 2,
        r = v + (w * B) / 2,
        k = Math.min(1, max / Math.max(Math.abs(l), Math.abs(r)));
      const angle = w * t,
        end = a + angle;
      x += w ? (v / w) * (Math.sin(end) - Math.sin(a)) : v * t * Math.cos(a);
      y += w ? (v / w) * (Math.cos(a) - Math.cos(end)) : v * t * Math.sin(a);
      a = end;
      return [i + 1, l * k, r * k, t / k, x, y, (a * 180) / Math.PI];
    });
  },
  "改变轮速上限，终点应始终保持在 (2.6, 1.8) m，航向回到零。若只缩放速度而不延长时间，圆弧的半径保持不变，扫过的角度却不足。这里假设段间速度可瞬时切换。",
);
add(
  "pick",
  "CMLF",
  "抓得更快，合格品反而更少",
  "比较五档夹取速度。每次尝试需要往返、夹放和视觉确认，失败后还要花时间复位。假设各档分别试做 100 次，成功数来自下表采用的示例记录。比较理论循环次数和长期合格产量。",
  "单程 m,0.2,1.2,0.1,0.6;夹放与确认 s,0.3,2,0.1,0.8;失败复位 s,0,10,0.5,4",
  "速度 m/s|成功数|单次 s|理论次/min|合格件/min",
  function yieldRate(L, hold, reset) {
    return [
      [0.3, 100],
      [0.5, 99],
      [0.7, 96],
      [0.9, 86],
      [1.1, 70],
    ].map(([v, n]) => {
      const t = (2 * L) / v + hold;
      return [v, n, t, 60 / t, (60 * n) / (100 * t + (100 - n) * reset)];
    });
  },
  "把复位时间调到零，再调到 8 秒，观察最优档位怎样变化。若速度档位差距很小，需要增加样本量，记录失败类型和恢复时长分布。这里的成功次数是构造数据，不能视为设备指标。",
);
add(
  "payload",
  "FCML",
  "关节静态能托住，启动时还剩多少力矩",
  "将前臂建模为均匀细杆，夹爪和工件折算成杆端点质量。杆长 0.45 m，质量 1.8 kg。把重力项与绕肩轴的转动惯量分开，再将关节端需求除以减速比和效率。忽略摩擦及转子自身加速项。",
  "杆端质量 kg,0.5,5,0.1,2;抬升角加速度 rad/s²,0,20,0.5,8;减速比,20,100,5,50",
  "仰角 °|重力矩 N·m|惯性矩 N·m|电机力矩 N·m|0.4 N·m 余量",
  function torque(m, a, i) {
    const L = 0.45,
      M = 1.8,
      J = L ** 2 * (M / 3 + m);
    return [0, 15, 30, 45, 60, 75, 90].map((q) => {
      const gravity = (m + M / 2) * 9.81 * L * Math.cos((q * Math.PI) / 180);
      const drive = (gravity + J * a) / (0.85 * i);
      return [q, gravity, J * a, drive, 0.4 - drive];
    });
  },
  "水平位置的重力项最大，竖直位置仍有加速需求。若把负载挪近肩轴，重力矩随距离一次变化，点质量惯量随距离平方变化。表中的余量仅对应假定的比较值，未覆盖热限制和冲击。",
);
add(
  "error",
  "MCLF",
  "一张装配图上的四项公差应该怎样合并",
  "把两项角度偏差和两项平移偏差投影到同一测量方向。分别计算所有误差同向叠加的上界，以及各项独立、零均值且在给定范围内均匀分布时的合成标准差。两个结果对应不同的设计问题。",
  "臂长 mm,200,900,25,600;基座公差 °,0.01,0.2,0.01,0.08;工具偏置 mm,50,300,10,120",
  "加入误差源|单项上界 mm|累计上界 mm|累计标准差 mm",
  function budget(L, q, d) {
    let sum = 0,
      varSum = 0;
    const arc = (r, a) => 2 * r * Math.sin((a * Math.PI) / 360);
    return [
      ["基座转角", arc(L, q)],
      ["法兰转角", arc(d, 0.12)],
      ["安装偏心", 0.18],
      ["重复定位", 0.06],
    ].map(([name, e]) => {
      sum += e;
      varSum += (e * e) / 3;
      return [name, e, sum, Math.sqrt(varSum)];
    });
  },
  "分别把基座转角上界减半、安装偏心减半，比较哪一项带来的改善更大。若基座安装偏差在一整批工件上保持固定，跨周期平均不能消除它，独立随机模型也不再适用。",
);
add(
  "latency",
  "CLFM",
  "定位时间戳落后当前时刻多少毫米",
  "一台底盘在加速段使用上一帧的目标坐标。六个样本具有不同推理耗时，另有 12 ms 固定采集和 8 ms 通信延迟。把推理完成时间、数据实际年龄和位置预测误差分开。",
  "采集时速度 m/s,0.1,2,0.1,0.8;加速度 m/s²,0,4,0.2,1.6;时钟偏置 ms,-20,20,1,5",
  "推理 ms|实际年龄 ms|无补偿 mm|匀速外推残差 mm|含加速残差 mm",
  function predict(v, a, bias) {
    return [14, 17, 16, 55, 22, 95].map((cost) => {
      const t = (20 + cost) / 1000,
        est = t + bias / 1000;
      const actual = v * t + 0.5 * a * t * t;
      return [
        cost,
        t * 1000,
        1000 * actual,
        1000 * (actual - v * est),
        1000 * (actual - v * est - 0.5 * a * est * est),
      ];
    });
  },
  "把时钟偏置设为零，含加速度项的预测应准确抵消构造数据中的运动。再恢复偏置，观察增加模型复杂度为何仍留下误差。残差为负表示外推超过真实位置。",
);
add(
  "sim",
  "FMLC",
  "用九个参数组合检查仿真整定的脆弱性",
  "参考模型只有一个质量和阻尼值。将质量分别乘 0.7、1、1.3，阻尼分别乘 0.6、1、1.4，在完全相同的单位阶跃下回放。统计四秒窗口内的峰值、末端误差和控制输入峰值。",
  "标称质量 kg,0.5,3,0.1,1;标称阻尼,0.5,6,0.5,3;刚度,4,40,1,18",
  "质量 kg|阻尼|峰值|末端误差|输入峰值",
  function transfer(M, D, k) {
    const rows = [];
    for (const m of [0.7 * M, M, 1.3 * M])
      for (const d of [0.6 * D, D, 1.4 * D]) {
        let x = 0,
          v = 0,
          peak = 0,
          uMax = 0;
        for (let j = 0; j < 2000; j++) {
          const u = k * (1 - x);
          v += (0.002 * (u - d * v)) / m;
          x += 0.002 * v;
          peak = Math.max(x, peak);
          uMax = Math.max(uMax, Math.abs(u));
        }
        rows.push([m, d, peak, 1 - x, uMax]);
      }
    return rows;
  },
  "每次从零位启动，比例控制的初始输入相同，但响应峰值差别很大。用最差峰值而非标称峰值筛选参数。九个离散样本只覆盖指定组合，不能证明整个连续参数域都满足约束。",
);
add(
  "extrinsic",
  "LCMF",
  "用平面标定板的多个点同时估平移和偏航",
  "四个标记点构成边长 400 mm 的正方形。给它旋转和平移，再人为移动最后一个点。先对两组点去中心化，用叉积和点积之和求最小二乘偏航角，最后由两组中心恢复平移。对比全部点与去掉异常点的结果。",
  "真实偏航 °,-15,15,1,5;真实 X 平移 mm,-80,80,5,25;末点 X 偏移 mm,0,100,5,40",
  "拟合点数|估计角 °|X mm|Y mm|独立点误差 mm",
  function registration(deg, dx, bad) {
    const a = (deg * Math.PI) / 180;
    const transform = ([x, y], r, u, v) => [
      x * Math.cos(r) - y * Math.sin(r) + u,
      x * Math.sin(r) + y * Math.cos(r) + v,
    ];
    const p = [
        [0, 0],
        [400, 0],
        [400, 400],
        [0, 400],
      ],
      q = p.map((x) => transform(x, a, dx, 30));
    q[3][0] += bad;
    return [4, 3].map((n) => {
      const center = (P) =>
        [0, 1].map((j) => P.slice(0, n).reduce((s, v) => s + v[j], 0) / n);
      const A = center(p),
        B = center(q);
      let cross = 0,
        dot = 0;
      for (let i = 0; i < n; i++) {
        const x = p[i][0] - A[0],
          y = p[i][1] - A[1],
          u = q[i][0] - B[0],
          v = q[i][1] - B[1];
        cross += x * v - y * u;
        dot += x * u + y * v;
      }
      const r = Math.atan2(cross, dot),
        [u, v] = transform(A, r, 0, 0),
        x = B[0] - u,
        y = B[1] - v;
      const val = [900, 200],
        test = transform(val, r, x, y),
        truth = transform(val, a, dx, 30);
      return [
        n,
        (r * 180) / Math.PI,
        x,
        y,
        Math.hypot(test[0] - truth[0], test[1] - truth[1]),
      ];
    });
  },
  "验证点 (900, 200) mm 位于标定板之外，能放大旋转误差。这里只因知道最后一点被人为污染才将它剔除。面对真实记录，需要用重投影残差、重复观测或稳健拟合判断异常。",
);
add(
  "pipeline",
  "CFLM",
  "在流水线里插入一次慢推理",
  "连续八帧按固定周期到达，依次经过采集、推理和执行。各阶段独立、单工、先进先出。第三帧推理发生额外停顿。每一步都取上游完成时刻与本阶段空闲时刻的较大值，不能直接把三个耗时相加。",
  "输入周期 ms,15,90,5,40;推理耗时 ms,10,80,5,30;第三帧额外耗时 ms,0,180,10,90",
  "帧|到达 ms|推理开始|执行完成|排队 ms|总时延 ms",
  function flow(period, infer, spike) {
    const free = [0, 0, 0];
    return Array.from({ length: 8 }, (_, i) => {
      const arrival = i * period;
      let time = arrival,
        wait = 0,
        start;
      const jobs = [12, infer + (i === 2 ? spike : 0), 18];
      jobs.forEach((cost, k) => {
        const begin = Math.max(free[k], time);
        if (k === 1) start = begin;
        wait += begin - time;
        free[k] = time = begin + cost;
      });
      return [i + 1, arrival, start, time, wait, time - arrival];
    });
  },
  "默认每个正常周期只有 10 ms 推理余量。一次 90 ms 尖峰会让后面多帧等待，即便平均推理速度随后恢复。比较输入周期 30 和 50 ms，判断队列是否能自行消退，再决定是否需要丢弃过期帧。",
);
