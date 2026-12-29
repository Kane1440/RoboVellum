import { add } from "./define.js";
add(
  "pid",
  "CMLF",
  "曝光前还要等多久？比较六组 PID 参数",
  "假设相机轴每次移动一个单位，曝光要求误差进入 ±2% 后不再离开，同时限制峰值和驱动消耗。控制对象满足 x″ = u − x′ − 0.6，初始位置和速度为零。微分作用于测量速度，避免给定突变带来的微分尖峰。|逐步累加 eΔt，按半隐式欧拉法先更新速度再更新位置。计算整段六秒记录的超调、最后一次越出误差带的时刻、绝对误差积分 IAE 以及 ∫u²dt。最后一个量用于比较控制强度，不等于电功率。",
  "比例 Kp,2,28,1,12;积分 Ki,0,10,0.5,3;积分步长 ms,1,10,1,5",
  "Kd|超调 %|调节时间 s|IAE|控制强度",
  function compare(kp, ki, ms, record) {
    const dt = ms / 1000;
    return [0, 1, 2, 3, 5, 8].map((kd) => {
      let x = 0,
        v = 0,
        sum = 0,
        peak = 0,
        iae = 0,
        effort = 0,
        last = 0;
      const stride = Math.ceil(20 / ms),
        steps = Math.floor(6000 / ms);
      record?.(kd, 0, x);
      for (let k = 1; k <= steps; k++) {
        const e = 1 - x;
        sum += e * dt;
        const u = kp * e + ki * sum - kd * v;
        v += dt * (u - v - 0.6);
        x += dt * v;
        if (k % stride === 0 || k === steps) record?.(kd, k * dt, x);
        peak = Math.max(peak, x);
        if (Math.abs(1 - x) > 0.02) last = k;
        iae += Math.abs(e) * dt;
        effort += u * u * dt;
      }
      return [
        kd,
        100 * Math.max(0, peak - 1),
        last === steps ? "窗内未收敛" : (last + 1) * dt,
        iae,
        effort,
      ];
    });
  },
  "先剔除超调超过 10% 的组，再在剩余组中比较调节时间和 IAE。把 Ki 设为 0，此时理论稳态误差为 0.6/Kp。即使峰值很低，Kp = 12 时也无法消除 5% 的静差。|把步长缩小一半，检查排序是否变化。调节时间只对观测窗口有效。若末段刚刚进入误差带，延长窗口验证；如果加入执行器限幅，积分状态需要一起重算。|如果六组都被淘汰，先试 Kp = 12、Ki = 1.5。点表中 Kd = 3 的行，把这组增益和积分步长带到响应图。留作基准后再载入 Kd = 5，对比到达目标前的最后一次反向。若给相机再留 80 ms 曝光时间，轴的最短停留周期还要在调节时间上加 0.08 s。",
);
add(
  "spring",
  "MFCL",
  "用自由衰减试验反算弹簧和阻尼",
  "台架断开驱动力，让滑块从偏离平衡位置 20 mm 处自由衰减。记录同方向峰值及间隔。若相隔 n 个周期的幅值之比为 A₀/Aₙ，对数衰减率 δ = ln(A₀/Aₙ)/n。由 δ 恢复阻尼比，再用实测阻尼周期恢复固有频率。",
  "移动质量 kg,0.5,4,0.1,1.5;峰值周期 s,0.5,2,0.05,1.1;第三周期幅值 mm,1,15,0.5,5",
  "末峰读数 mm|阻尼比|固有频率 rad/s|刚度 N/m|阻尼 N·s/m",
  function identify(m, T, end) {
    return [-0.4, -0.2, 0, 0.2, 0.4].map((noise) => {
      const d = Math.log(20 / (end + noise)) / 3,
        z = d / Math.hypot(d, 2 * Math.PI);
      const w = (2 * Math.PI) / T / Math.sqrt(1 - z * z);
      return [end + noise, z, w, m * w * w, 2 * m * w * z];
    });
  },
  "把末峰读数误差固定在 ±0.4 mm。末峰越小，取对数后误差越明显。若峰值包络在半对数坐标下并不接近直线，应检查干摩擦、非线性弹簧或偏移的平衡点，不能强行套用指数衰减。",
);
add(
  "feed",
  "LCMS",
  "用正反行程分离速度增益和静摩擦",
  "在稳速段记录有符号跟踪误差。简化速度模型为 v = Kp·e + kff·vᵣ − f·sign(vᵣ)，因此稳态误差与速度呈分段直线关系。用正、反方向的成对数据消去恒定测量偏移，再用两档速度分离斜率与截距。",
  "反馈增益 1/s,1,8,0.5,4;前馈系数,0.5,1.4,0.05,0.85;等效摩擦 mm/s,0,30,1,8",
  "目标 mm/s|正向误差 mm|反向误差 mm|半差 mm|半和 mm",
  function reversal(k, b, f) {
    return [30, 60, 120, 240, 360].map((v) => {
      const e = ((1 - b) * v + f) / k;
      const forward = e + 0.6,
        backward = -e + 0.6;
      return [
        v,
        forward,
        backward,
        (forward - backward) / 2,
        (forward + backward) / 2,
      ];
    });
  },
  "表中人为加入 0.6 mm 测量偏移。将前馈补到 1 后，半差不再随速度线性增大，但随方向变化的剩余误差仍在。只在一个工作速度上调前馈可能把摩擦也错误吸收进去。",
);
add(
  "profile",
  "CLMF",
  "在一段斜线上同时满足两台电机的限制",
  "龙门机构从原点到 (X,Y)，两轴需要同时到达。X 轴最高 1.2 m/s、最大加速度 2 m/s²，Y 轴分别只有 0.6 和 1。把路径方向分量记为 uᵢ，允许的路径速度是各轴 vᵢ/|uᵢ| 的最小值，加速度同理。",
  "X 行程 m,0.2,3,0.1,1.2;Y 行程 m,0,2,0.1,0.8",
  "路径限速 m/s|实际峰速|加速 s|巡航 s|总时间 s",
  function line(x, y) {
    const L = Math.hypot(x, y),
      v = Math.min((1.2 * L) / x, y ? (0.6 * L) / y : Infinity),
      a = Math.min((2 * L) / x, y ? L / y : Infinity);
    return [0.3, 0.6, 0.9, 1.2, 1.5, 2].map((cap) => {
      const p = Math.min(cap, v, Math.sqrt(a * L)),
        r = p / a,
        c = Math.max(0, L / p - r);
      return [cap, p, r, c, 2 * r + c];
    });
  },
  "沿固定方向增加路径限速，观察总时间何时停止缩短。然后把 Y 减到 0。方向投影会改变主导约束，零位移轴不应把整段速度压到零。这里允许加速度突变，柔性负载还要复核换段振动。",
);
add(
  "delay",
  "FCLM",
  "找出延迟闭环的振荡边界",
  "对 x′ = K[1−x(t−τ)]，让误差按指数模式变化得到特征方程 s + K exp(−sτ) = 0。令 s = jω，分离实部和虚部。第一次出现纯虚根时 ω = K，Kτ = π/2。|把这个连续时间结论与数值回放比较。采用 2 ms 步长和常值初始历史，分别计算第 2 至 4 秒、第 8 至 10 秒的误差峰值。",
  "增益 1/s,3,6,0.1,4;基准延迟 ms,220,460,10,390",
  "延迟 ms|Kτ|早期峰值|晚期峰值|连续模型",
  function delayed(k, tau) {
    return [-100, -40, 0, 40, 100].map((offset) => {
      const ms = tau + offset,
        lag = ms / 2,
        x = [0];
      let a = 0,
        b = 0;
      for (let i = 0; i < 5000; i++) {
        const y = x[i] + 0.002 * k * (1 - x[Math.max(0, i - lag)]);
        x.push(y);
        if (i >= 1000 && i < 2000) a = Math.max(a, Math.abs(1 - y));
        if (i >= 4000) b = Math.max(b, Math.abs(1 - y));
      }
      return [
        ms,
        (k * ms) / 1000,
        a,
        b,
        (k * ms) / 1000 < Math.PI / 2 ? "稳定侧" : "临界或发散",
      ];
    });
  },
  "增益为 4 时，连续模型的临界延迟约为 392.7 ms。边界附近振幅变化很慢，粗步长还可能移动数值稳定边界。用不同步长和更长窗口重复，再讨论实测系统中的延迟抖动。",
);
add(
  "sample",
  "LFCM",
  "两次采样能否辨认同一个振动源",
  "一台低速记录仪读到低频振动，但电机存在高频谐波。只看幅频峰值时，f 与 kfₛ ± f 可能投到同一位置。先假定源频率在 0 至 60 Hz 且为整数，再增加第二次采样，统计仍不能排除的候选频率。",
  "真实频率 Hz,1,60,1,26;首次采样 Hz,5,30,1,12;复测采样 Hz,6,35,1,13",
  "候选 Hz|第一次折叠 Hz|第二次折叠 Hz|复测后",
  function aliases(f, a, b) {
    const fold = (x, r) => Math.abs(x - r * Math.round(x / r));
    return Array.from({ length: 61 }, (_, i) => i)
      .filter((x) => fold(x, a) === fold(f, a))
      .map((x) => [
        x,
        fold(x, a),
        fold(x, b),
        fold(x, b) === fold(f, b) ? "保留" : "排除",
      ]);
  },
  "两次采样率相同就不会增加信息。默认设置下第二次折叠为零，若正弦恰好以零相位采样，连直流峰也可能看不到。这里比较理想折叠频率，实际判别还要考虑相位、频谱泄漏和频率分辨率。",
);
add(
  "windup",
  "CFML",
  "记录限幅期间看不见的积分状态",
  "位置目标前两秒为 2，随后回到 0。令对象 x′ = u − x，比例系数为 2。控制器输出先经过限幅，再施加给对象。比较普通积分、条件积分和反算跟踪三种实现，重点查看目标回落之后的行为。",
  "积分 Ki,1,6,0.5,4;限幅,0.4,1.5,0.1,1;反算系数,0.5,8,0.5,3",
  "算法|切换时积分|回落 1s 位置|首次过零 s|累计饱和 s",
  function antiWindup(ki, limit, back) {
    return ["普通", "条件", "反算"].map((mode) => {
      let x = 0,
        I = 0,
        stored,
        after,
        cross = null,
        saturated = 0;
      for (let i = 0; i < 6000; i++) {
        if (i === 2000) stored = I;
        if (i === 3000) after = x;
        const e = (i < 2000 ? 2 : 0) - x,
          raw = 2 * e + I,
          u = Math.max(-limit, Math.min(limit, raw));
        if (u !== raw) saturated += 0.001;
        if (mode !== "条件" || e * (raw - u) <= 0)
          I += 0.001 * (ki * e + (mode === "反算" ? back * (u - raw) : 0));
        x += 0.001 * (u - x);
        if (i >= 2000 && cross === null && x <= 0) cross = (i - 1999) / 1000;
      }
      return [mode, stored, after, cross ?? "未过零", saturated];
    });
  },
  "条件积分在继续积分会加深饱和时冻结积分器。反算把实际输出与请求值之差送回积分器。首次过零并不等于完成恢复，应结合回落一秒的位置和饱和时间一起看。",
);
add(
  "lqr",
  "MCLS",
  "有限预测时域会让最后几步变得保守吗",
  "考虑离散积分器 xₖ₊₁ = xₖ + uₖ。对状态和动作分别赋予代价 Q、R，再给最后状态一个独立权重 F。由终点反推八次，记录每步最优增益，然后从 x₀ = 3 正向回放。与无限时域增益对比，定位时域末端的差异。",
  "状态权重 Q,0.2,4,0.2,1;动作权重 R,0.5,8,0.5,4;终端权重 F,0,15,1,0",
  "步|增益 K|状态 x|动作 u|阶段代价",
  function horizon(Q, R, F) {
    let P = F,
      x = 3;
    const K = [];
    for (let i = 7; i >= 0; i--) {
      K[i] = P / (P + R);
      P = Q + (P * R) / (P + R);
    }
    return K.map((k, i) => {
      const u = -k * x,
        row = [i, k, x, u, Q * x * x + R * u * u];
      x += u;
      return row;
    });
  },
  "终端权重为零时，最后一步动作只会增加本步代价，所以 K₇ = 0。提升终端权重后检查最后两行。计算总目标还须加 F x₈²，不能直接拿阶段代价之和比较不同终端设置。",
);
