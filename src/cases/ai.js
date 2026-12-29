import { add } from "./define.js";
add(
  "gradient",
  "MLCS",
  "一个学习率为何同时造成慢收敛和振荡",
  "将标量优化推广到两个方向，损失为 (x²+κy²)/2。两个方向的误差分别乘以 1−η 和 1−κη。如果 κ 很大，同一个学习率很难同时服务两个方向。比较普通更新和按曲率缩放后的更新。",
  "曲率比 κ,2,30,1,12;学习率 η,0.01,0.25,0.01,0.17",
  "步|x|y|原损失|按曲率缩放后",
  function descent(k, lr) {
    return [0, 1, 2, 4, 8, 16, 24].map((n) => {
      const x = (1 - lr) ** n,
        y = (1 - lr * k) ** n;
      return [n, x, y, (x * x + k * y * y) / 2, ((1 + k) * x * x) / 2];
    });
  },
  "默认 y 方向乘子为 −1.04。损失上升时，x 方向仍在进步。把 η 降至 0.16 后再比较。缩放方案等价于把 y 的梯度除以 κ，此例用已知曲率说明预条件的作用。",
);
add(
  "neuron",
  "CFLM",
  "一个输出层就能分开四组传感器状态吗",
  "把两个触点的读数简化为 0 或 1。任务是仅在恰好一个触点激活时输出 1。单个线性阈值不能完成这个异或任务。构造两个隐单元，分别检测至少一个触点和两个触点都触发，再让输出层对它们作差。",
  "激活斜率,1,16,1,6;传感器共模偏移,-0.4,0.4,0.05,0",
  "输入|至少一个|两个都触发|输出|阈值判决",
  function xor(k, offset) {
    const s = (x) => 1 / (1 + Math.exp(-k * x));
    return [
      [0, 0],
      [0, 1],
      [1, 0],
      [1, 1],
    ].map(([a, b]) => {
      const x = a + b + 2 * offset,
        h = s(x - 0.5),
        g = s(x - 1.5),
        y = s(h - g - 0.5);
      return [a + " / " + b, h, g, y, y >= 0.5 === (a !== b) ? "正确" : "错误"];
    });
  },
  "将偏移缓慢调到 0.3，观察原本的低电平组合如何穿过边界。提高斜率只能让已有边界更陡，无法把受偏置影响的测量恢复到原坐标。四个逻辑点上的正确率也无法代表真实连续输入。",
);
add(
  "knn",
  "FCLM",
  "只把毫米换成米，分类结果会变吗",
  "每个样本有间距和电流两个特征。A 类是正常夹取，B 类是空抓。将同一批数据用不同的长度单位送入欧氏距离，最后用已知的典型变化尺度统一归一化。每行按三个最近邻投票。",
  "查询间距 mm,5,35,1,18;查询电流 A,0.1,2,0.05,1.35",
  "特征比例|最近三个编号|正常票|空抓票|结论",
  function neighbors(x, y) {
    const samples = [
      [11, 1.4, "A"],
      [14, 1.3, "A"],
      [12, 1.6, "A"],
      [17, 0.2, "B"],
      [18, 0.3, "B"],
      [20, 0.1, "B"],
    ];
    return [
      ["mm 与 A", 1, 1],
      ["m 与 A", 0.001, 1],
      ["按 10 mm、0.5 A 缩放", 0.1, 2],
    ].map(([name, a, b]) => {
      const rank = samples
        .map(([u, v, c], i) => ({
          i: i + 1,
          c,
          d: Math.hypot((u - x) * a, (v - y) * b),
        }))
        .sort((p, q) => p.d - q.d)
        .slice(0, 3);
      const n = rank.filter((p) => p.c === "A").length;
      return [
        name,
        rank.map((p) => p.i).join(" / "),
        n,
        3 - n,
        n >= 2 ? "正常" : "空抓",
      ];
    });
  },
  "第一行主要按间距选邻居，第二行几乎只看电流。若用训练数据估计各特征的标准差，应把同一套变换保存在部署端。验证集不能再次单独估计尺度。",
);
add(
  "softmax",
  "LCFM",
  "在留出数据上为动作分数选温度",
  "机器人每次在前进和停止之间选一个动作。对六个样本记录前进分数减停止分数，以及应该前进的标签。温度不会改变两个分数的排序，却能显著改变错误预测的置信度。使用平均负对数似然而非准确率选择温度。",
  "最后一帧分数差,0.5,8,0.5,5;最后一帧应前进,0,1,1,0",
  "温度|准确率 %|平均置信度 %|平均负对数似然",
  function calibration(last, y) {
    const data = [
      [3, 1],
      [2, 1],
      [-3, 0],
      [-1, 0],
      [1, 1],
      [last, y],
    ];
    return [0.25, 0.5, 1, 1.5, 2, 3, 5].map((T) => {
      let hit = 0,
        confidence = 0,
        loss = 0;
      for (const [z, label] of data) {
        const d = z / T;
        hit += Number(d > 0 === Boolean(label));
        confidence += 1 / (1 + Math.exp(-Math.abs(d)));
        loss += Math.log1p(Math.exp(label ? -d : d));
      }
      return [
        T,
        (100 * hit) / data.length,
        (100 * confidence) / data.length,
        loss / data.length,
      ];
    });
  },
  "最后一帧默认是一次高分误判。小温度会放大这次错误的代价。把标签改成 1 后重新排序。六条样本用于说明指标差异，真实校准要在独立数据上选温度，并另留测试集评估。",
);
add(
  "rl",
  "CMFL",
  "失败后可以重试，延迟奖励还值不值得等",
  "机器人能立即取走价值 4 的物体，也能尝试抓取价值 9 的物体。每次尝试耗时三步，成功后终止，失败则回到原状态。若最多允许 n 次失败后回退到即时动作，价值从 V₀ = 4 开始向前递推。",
  "单次成功率 %,5,95,5,55;每步折扣,0.5,1,0.01,0.9;每次尝试成本,0,3,0.25,0.5",
  "剩余次数|尝试价值|最优价值|首动作",
  function retries(percent, gamma, cost) {
    const p = percent / 100;
    let V = 4;
    return Array.from({ length: 7 }, (_, i) => {
      const q = -cost + gamma ** 3 * (9 * p + (1 - p) * V);
      V = Math.max(4, q);
      return [i + 1, q, V, q > 4 ? "尝试" : "即时"];
    });
  },
  "注意成本发生在当前时刻，成功奖励和失败后的续值均折扣三步。令尝试价值恰好等于 4，可以求首次尝试的成功率门槛。若每次失败都会改变物体姿态，必须把新姿态加入状态。",
);
add(
  "clone",
  "FLCM",
  "示范误差很小，闭环为什么越走越远",
  "对一维横向偏差建立简化模型 xₜ₊₁ = xₜ + uₜ + d。示范轨迹都在中心线附近，两个策略在 x = 0 时给出相同动作。开环策略只回放零动作，反馈策略在训练范围内使用 −kx，在范围外将输入截断。",
  "初始偏差 cm,-30,30,1,12;每步扰动 cm,-3,3,0.25,1;反馈增益,0,2.5,0.1,0.6",
  "步|开环 cm|截断反馈 cm|完整反馈 cm|超出示范域",
  function rollout(x, d, k) {
    let replay = x,
      clip = x,
      full = x;
    const log = [];
    for (let i = 0; i <= 16; i++) {
      if (i % 2 === 0)
        log.push([i, replay, clip, full, Math.abs(clip) > 5 ? "是" : "否"]);
      replay += d;
      clip += d - k * Math.max(-5, Math.min(5, clip));
      full += d - k * full;
    }
    return log;
  },
  "完整反馈在 0＜k＜2 时趋向 d/k。若扰动大于截断策略能够提供的最大修正，偏差会持续增加。为这类工况收集从偏离位置恢复的示范，比反复录制中心线动作更有信息量。",
);
add(
  "attention",
  "MCLF",
  "遮掉一个视觉区域，抓取输出如何变化",
  "三个区域的匹配分数为 (s, 1, 0)，s 可调。分数先除以温度，再用 Softmax 转成权重。第一个区域看似高度相关，却可能被遮挡。分别计算原始权重、把被遮挡值置零、在归一化前移除该区域，以及在归一化后把第一项权重截为零、其余权重保持不变的结果。",
  "区域一得分,-3,5,0.25,3;温度,0.25,3,0.25,1",
  "处理|区域一 %|区域二 %|区域三 %|输出 X|输出 Y",
  function mask(s, t) {
    const weights = [s, 1, 0].map((x) => Math.exp((x - Math.max(s, 1)) / t));
    const sum = weights.reduce((a, b) => a + b);
    const [a, b, c] = weights.map((x) => x / sum);
    const row = (name, u, v, w, drop) => [
      name,
      100 * u,
      100 * v,
      100 * w,
      drop ? v - w : 2 * u + v - w,
      v + 2 * w,
    ];
    return [
      row("原始", a, b, c, false),
      row("仅值清零", a, b, c, true),
      row("移除再归一", 0, b / (b + c), c / (b + c), true),
      row("截掉不归一", 0, b, c, true),
    ];
  },
  "三个值向量依次是 (2,0)、(1,1)、(−1,2)。仅把值清零和截掉权重未归一给出相同输出，但统计到的权重总量不同。比较后两行可以看到归一化对动作幅度的影响。",
);
add(
  "quant",
  "CLMS",
  "离群通道怎样吃掉小信号的量化级",
  "给两个通道输入同相正弦，一个幅值固定为 1，另一个幅值可调。先共用全张量范围，再分别计算各通道尺度，最后对共享范围实施截断。比较 128 个样本上的重建误差。",
  "位宽 bit,3,8,1,5;第二通道幅值,1,32,1,16;共享截断范围,1,16,1,4",
  "尺度策略|弱通道级数|弱通道 RMSE|强通道 RMSE|均方根误差",
  function channels(bits, peak, clip) {
    const q = 2 ** (bits - 1) - 1;
    return [
      ["共享", peak, peak],
      ["逐通道", 1, peak],
      ["共享截断", clip, clip],
    ].map(([name, a, b]) => {
      const codes = new Set();
      function mse(amplitude, range, save) {
        let sum = 0;
        for (let i = 0; i < 128; i++) {
          const x = amplitude * Math.sin((2 * Math.PI * i) / 128);
          const code = Math.max(-q, Math.min(q, Math.round((q * x) / range)));
          if (save) codes.add(code);
          sum += (x - (code * range) / q) ** 2;
        }
        return sum / 128;
      }
      const u = mse(1, a, true),
        v = mse(peak, b, false);
      return [
        name,
        codes.size,
        Math.sqrt(u),
        Math.sqrt(v),
        Math.sqrt((u + v) / 2),
      ];
    });
  },
  "默认共享尺度下，弱信号能使用的整数码很少。若弱通道承载接触信号，总体误差较低也可能漏掉动作触发点。应按通道检查分布，并在目标推理后端核对它支持的量化粒度。",
);
