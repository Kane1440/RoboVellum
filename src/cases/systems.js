import { add } from "./define.js";
add(
  "topic",
  "CLMF",
  "三台相机上线后，哪条消息链先堵住",
  "每台相机输出未压缩 RGB8，按行紧密排列。一个本地节点做检测，另有两个远端订阅者。假设远端使用独立的单播传输，本地订阅者不走网络。把每帧像素数、帧率和传输副本数拆开，比较不同分辨率的净载荷需求。",
  "相机数量,1,4,1,3;每路 Hz,5,60,5,20;远端订阅数,0,4,1,2;可用链路 Mbit/s,100,5000,100,1000",
  "分辨率|每帧 MB|本机输入 MB/s|网络 Mbit/s|带宽余量 %",
  function streams(count, hz, remote, budget) {
    return [
      [320, 240],
      [640, 480],
      [960, 540],
      [1280, 720],
      [1920, 1080],
    ].map(([w, h]) => {
      const size = (w * h * 3) / 1e6,
        incoming = count * hz * size,
        net = incoming * remote * 8;
      return [w + "×" + h, size, incoming, net, 100 * (1 - net / budget)];
    });
  },
  "640×480 的默认网络开销约 884.74 Mbit/s，还没计入分片和协议开销。若远端只消费检测框，应在源端输出紧凑结果，并保留带时间戳的原图索引用于回放。逻辑订阅数不能直接当成网卡发送次数。",
);
add(
  "qos",
  "FCLM",
  "比较丢旧帧和丢新帧对控制回路的影响",
  "相机每 20 ms 到达一帧，回调通常占用 30 ms，第四次回调额外阻塞。重建单线程事件循环，比较两种满队列策略。模拟在同一毫秒先完成上次回调，再入队，最后取下一帧。统计的是回调开始时的数据年龄。",
  "队列深度,1,10,1,4;常规耗时 ms,10,55,5,30;阻塞 ms,0,200,10,100",
  "溢出策略|完成数|丢弃数|平均年龄 ms|最大年龄 ms",
  function queues(depth, cost, stall) {
    return ["移除最旧", "拒绝新帧"].map((policy) => {
      const pending = [],
        ages = [];
      let free = 0,
        lost = 0;
      for (let t = 0; t < 2000; t++) {
        if (t < 500 && t % 20 === 0) {
          if (pending.length === depth) {
            lost++;
            if (policy === "移除最旧") pending.shift();
          }
          if (pending.length < depth) pending.push(t);
        }
        if (t >= free && pending.length) {
          ages.push(t - pending.shift());
          free = t + cost + (ages.length === 4 ? stall : 0);
        }
      }
      return [
        policy,
        ages.length,
        lost,
        ages.reduce((s, x) => s + x, 0) / ages.length,
        Math.max(...ages),
      ];
    });
  },
  "把深度调到 1，比较两行的平均年龄。相同完成数和丢弃数完全可能对应不同的延迟分布。上面是应用层等待队列的两个策略，不能据此推断某个中间件的实际缓存实现。",
);
add(
  "tf",
  "MCLS",
  "用一条闭合变换链查出外参平移方向",
  "移动底盘先旋转再平移，传感器又相对车体偏转。将局部点 (1.2, 0.2) m 正向变换到地图，再用两种逆变换恢复原点。正确逆变换先减平移再转置旋转。错误实现先旋转点再直接减去原平移。",
  "传感器偏航 °,-90,90,5,30;安装偏置 mm,0,500,10,220",
  "车体偏航 °|地图 X|地图 Y|正确闭合差 mm|错误闭合差 mm",
  function closure(beta, offset) {
    function transform(x, y, a) {
      const t = (a * Math.PI) / 180;
      return [
        x * Math.cos(t) - y * Math.sin(t),
        x * Math.sin(t) + y * Math.cos(t),
      ];
    }
    const [u, v] = transform(1.2, 0.2, beta),
      d = offset / 1000;
    const error = ([x, y]) => 1000 * Math.hypot(x - 1.2, y - 0.2);
    return [-90, -30, 0, 45, 135].map((a) => {
      const [x, y] = transform(u + d, v, a),
        [r, s] = transform(x, y, -a);
      const correct = transform(r - d, s, -beta),
        wrong = transform(r, s, -beta);
      return [a, x + 2, y + 1, error(correct), error([wrong[0] - d, wrong[1]])];
    });
  },
  "只改变车体朝向时，错误闭合差几乎不变，因为错误发生在安装变换这一段。把安装角设为零，两种实现都能通过。单一零位测试很容易放过这种问题。",
);
add(
  "task",
  "CMLF",
  "三个周期任务各自都不超时，组合后呢",
  "按固定优先级抢占调度进行响应时间分析。电流采样、状态估计、日志按顺序排列。每个任务的截止期等于自身周期。假定高优先级任务和当前任务同时释放，且当前任务最多遭遇一次给定的阻塞。",
  "估计耗时 μs,100,1800,50,800;日志耗时 μs,200,5000,100,1800;阻塞 μs,0,500,10,80",
  "任务|执行 μs|周期 μs|响应上界 μs|判断",
  function response(est, log, B) {
    const tasks = [
      ["采样", 200, 1000],
      ["估计", est, 3000],
      ["日志", log, 6000],
    ];
    return tasks.map(([name, C, T], i) => {
      let r = C + B;
      for (let k = 0; k < 80 && r <= T; k++) {
        const next =
          C +
          B +
          tasks
            .slice(0, i)
            .reduce((s, [, c, t]) => s + c * Math.ceil(r / t), 0);
        if (next === r) break;
        r = next;
      }
      return [name, C, T, r > T ? ">" + T : r, r > T ? "超出预算" : "满足"];
    });
  },
  "每轮用上一次响应时间估计干扰窗口，向上取整统计高优先级任务的到达次数，直到结果不变或越过截止期。把估计耗时增加到 1600 μs，检查日志任务。平均负载无法描述同步释放时的短时干扰。",
);
add(
  "state",
  "FCML",
  "回放一次过期的夹爪确认",
  "第一次夹取超时后，控制器开始第二次尝试。第一次的成功消息迟到。下面两套逻辑收到完全相同的事件，一套只检查当前状态，另一套还要求消息携带当前请求编号。事件同刻发生时先处理超时。",
  "确认超时 ms,100,500,20,200;首次确认 ms,80,600,20,260;重试延迟 ms,0,120,10,40",
  "时刻 ms|事件|只看状态|核对编号",
  function replay(T, ack, gap) {
    const events = [
      [0, "发出 1", 1],
      [T, "超时", -1],
      [T + gap, "发出 2", 2],
      [ack, "确认 1", 3],
      [T + gap + 100, "确认 2", 4],
    ];
    const a = { phase: "空闲", id: 0 },
      b = { ...a };
    function handle(s, code, strict) {
      if (s.phase === "搬运") return "搬运";
      if (code === -1) s.phase = "等待重试";
      if (code === 1 || code === 2) {
        s.id = code;
        s.phase = "等待 " + code;
      }
      if (
        code > 2 &&
        s.phase.startsWith("等待 ") &&
        (!strict || s.id === code - 2)
      )
        s.phase = "搬运";
      return s.phase;
    }
    return events
      .sort((x, y) => x[0] - y[0])
      .map(([t, e, k]) => [t, e, handle(a, k, false), handle(b, k, true)]);
  },
  "默认首次确认在第二次请求之后 20 ms 到达。只看状态会把第一次操作的成功当成第二次的结果。回放还应覆盖重复确认、取消后确认和进程重启后的编号复用，记录触发转移的事件编号和原始采集时刻。",
);
add(
  "serial",
  "LCFM",
  "采样、打包和串行发送的时限冲突",
  "传感器每次产生 12 字节，协议每帧另有 6 字节头尾。合并多次采样可以降低协议开销，但第一条样本要等其他样本就绪。对每个批量计算链路需求及无积压时第一条样本的最早完成时间。",
  "采样率 Hz,100,1500,50,800;波特率,57600,460800,57600,115200;年龄上限 ms,3,30,1,10",
  "每帧样本|发送 ms|占用 %|首样本年龄 ms|判定",
  function batch(hz, baud, limit) {
    return [1, 2, 3, 4, 6, 8, 12].map((n) => {
      const send = (10000 * (12 * n + 6)) / baud,
        load = (send * hz) / (10 * n);
      const age = send + (1000 * (n - 1)) / hz;
      return [
        n,
        send,
        load,
        age,
        load > 100 ? "持续积压" : age > limit ? "超过时限" : "可行",
      ];
    });
  },
  "当占用率超过 100%，首样本年龄只是没有前序积压时的下界。提高波特率和加大批量对时效性的影响不同。若设备必须等响应才会继续发送，还要加上处理时间和反向链路耗时。",
);
add(
  "urdf",
  "MLCS",
  "区分关节限位和坐标原点错误",
  "一根 320 mm 的连杆装在固定支架上。关节原点相对父坐标系平移 120 mm，并预旋转 30°。编码器存在固定零偏。将命令裁剪后分别计算理想末端、带零偏末端以及错误地旋转安装偏置时的位移量。",
  "对称限位 °,30,150,5,90;编码器零偏 °,-10,10,0.5,2",
  "指令 °|采用角 °|X mm|Y mm|零偏误差 mm|原点误差 mm",
  function frames(limit, e) {
    const r = Math.PI / 180,
      L = 320;
    return [-135, -90, -45, 0, 45, 90, 135].map((q) => {
      const u = Math.max(-limit, Math.min(limit, q)),
        a = (30 + u) * r;
      const x = 120 + L * Math.cos(a),
        y = L * Math.sin(a);
      const bias = Math.hypot(
        x - 120 - L * Math.cos(a + e * r),
        y - L * Math.sin(a + e * r),
      );
      return [q, u, x, y, bias, 240 * Math.abs(Math.sin((u * r) / 2))];
    });
  },
  "同样的安装原点错误会随关节角改变，而固定角度零偏产生的弦长在单连杆模型中保持不变。先用多个姿态画出残差，再决定应该修改关节原点、零偏还是控制器限位。",
);
add(
  "sync",
  "CFML",
  "为两路异步传感器建立时间配对表",
  "相机在 0、33、67、100、133、167 ms 采集，雷达提供五帧。按相机时间顺序选择容差内最近且未使用的雷达帧，相同距离取较早的一帧。匹配后不允许回到更早的雷达帧。改变时钟补偿，比较覆盖率和最大错位。",
  "雷达时间补偿 ms,-30,30,1,-8;容差 ms,1,35,1,14;目标速度 m/s,0.5,4,0.5,2",
  "相机 ms|雷达原始 ms|补偿后 ms|时间差 ms|错位 mm",
  function pairing(offset, gate, v) {
    let used = -1;
    const times = [9, 48, 86, 130, 169];
    return [0, 33, 67, 100, 133, 167].map((t) => {
      const pick = times
        .map((x, i) => ({ x, i, d: Math.abs(x + offset - t) }))
        .filter((p) => p.i > used && p.d <= gate)
        .sort((a, b) => a.d - b.d)[0];
      if (!pick) return [t, "缺帧", "—", "—", "—"];
      used = pick.i;
      return [t, pick.x, pick.x + offset, pick.d, pick.d * v];
    });
  },
  "空行表示没有合格匹配。提高容差虽然可能少丢帧，也会改变后续可用候选。若整段数据离线可见，可以用动态规划比较全局配对与这个贪心算法的匹配数和总时间差。",
);
