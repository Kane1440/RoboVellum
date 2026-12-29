// Each stage links the physical subsystem to the lessons and a small reproducible test.
export const stages = [
  {
    name: "工程基础",
    en: "Foundations",
    part: "计算单元",
    x: 48,
    y: 62,
    side: "left",
    icon: "Terminal",
    goal: "让第一条传感器数据从终端进入程序，再把它放到正确的坐标系里。",
    tools: "Linux · Git · Python · C++ · CMake · 线性代数",
    ids: "serial sample task tf",
    prep: "从终端和三角函数开始。能读懂变量、循环、函数和二维坐标就可以上手。",
    build: "带时间戳的传感器回放器",
    steps: [
      "在独立目录创建 Git 仓库，把原始数据、回放脚本和预期输出分开放。用相对路径读取数据，让项目换一台机器也能运行。",
      "把每一帧写成时间、坐标系、数值和单位。用 Python 从相邻时间戳计算周期，找出丢帧和重排。用旋转矩阵加平移把局部点投影到地图。",
      "把坐标变换移到 C++ 的纯函数里，用 CMake 构建独立可执行文件。给两种实现相同输入，用误差容限比较输出，记录对应的 Git 提交。",
    ],
    check: [
      "能识别 10、10、20 ms 三个间隔中疑似漏采的位置",
      "能把毫米转成米，再把局部点 (2, 0) 变到地图 (1, 3)",
      "更换工作目录后能复现输出，并解释每个坐标系和时间单位",
    ],
    code: `from math import cos, sin, radians, dist

stamps = [0, 10, 20, 40]  # ms
dt = [b-a for a, b in zip(stamps, stamps[1:])]
assert dt == [10, 10, 20]
theta, x = radians(90), 2000 / 1000
point = (1 + x*cos(theta), 1 + x*sin(theta))
assert dist(point, (1, 3)) < 1e-9
print(dt, tuple(round(n, 3) for n in point))`,
    result: "[10, 10, 20] (1.0, 3.0)",
  },
  {
    name: "机械与运动学",
    en: "Mechanisms",
    part: "机械臂",
    x: 41,
    y: 18,
    side: "left",
    icon: "Cog",
    goal: "用尺寸、角度和力矩定义一条能抵达目标、能承载工件的运动链。",
    tools: "CAD · 传动选型 · 正逆运动学 · 雅可比 · 公差",
    ids: "gear crank screw arm ik jacobian backlash error payload grip",
    prep: "先掌握正余弦、向量相加和角度单位。遇到多解时，尝试在纸上画出两种肘部姿态。",
    build: "桌面分拣臂的几何验证报告",
    steps: [
      "建立 120 mm 和 90 mm 的两段连杆草图，标出轴线、工具中心点与可达环。在同一基座坐标下列出取件点和放置点。",
      "对每个目标求两个肘向解，再代回正运动学检查残差。把连续目标按相邻关节角变化量排序，标注奇异区和越界点。",
      "比较两种减速比、换向间隙和负载力矩。分别记录运动范围、精度和载荷约束，说明哪些仍缺设备数据。",
    ],
    check: [
      "能判定半径 10 mm 的目标不可达",
      "两种肘向解回代 (120, 90) mm 的残差均小于 0.01 mm",
      "能解释臂展、关节误差和末端精度之间的关系",
    ],
    code: `from math import acos, atan2, sin, cos, dist

x, y, a, b = 120, 90, 120, 90
v = (x*x + y*y - a*a - b*b) / (2*a*b)
assert -1 <= v <= 1
for q in (acos(v), -acos(v)):
    p = atan2(y,x) - atan2(b*sin(q), a+b*cos(q))
    tip = (a*cos(p)+b*cos(p+q), a*sin(p)+b*sin(p+q))
    assert dist(tip, (x,y)) < 0.01
    print(tuple(round(t, 2) for t in tip))`,
    result: "(120.0, 90.0)  × 2",
  },
  {
    name: "嵌入式与驱动",
    en: "Electronics",
    part: "驱动轮",
    x: 25,
    y: 81,
    side: "left",
    icon: "Cpu",
    goal: "把轮速目标换成可测量的信号，说明每一毫秒和每一瓦去了哪里。",
    tools: "MCU · 定时器 · PWM · 编码器 · FOC · CAN",
    ids: "power winding motor pwm step encoder foc bus",
    prep: "需要电压、电流、电阻和功率的基本关系，以及位、字节和进制转换。全程可以只用合成数据。",
    build: "一个轮组的反馈与通信预算",
    steps: [
      "从速度上限反推每秒编码器计数。使用整数计数器模拟跨零点，按时间差估计转速，注明正方向。",
      "用 RL 阶跃估算电流建立时间。分别改变电阻和电感，再检查电角误差对 q 轴分量的影响。",
      "列出各个 CAN 节点的帧率和估计帧长，汇总占用率。把计算和驱动功耗换算成每个任务周期消耗的能量。",
    ],
    check: [
      "能从 20 ms 内 32 个计数还原 150 rpm（640 计数/圈）",
      "能复现 6 节点、400 Hz、500 kbit/s 下的 62.4% 需求",
      "能区分峰值电流、电池容量和平均功率",
    ],
    code: `counts, dt, cpr = 32, 0.020, 640
rpm = counts * 60 / (dt * cpr)
bits_per_second = 6 * 400 * 130
load = bits_per_second / 500000
assert abs(load - 0.624) < 1e-9
print(f"{rpm:.0f} rpm / {load:.1%}")`,
    result: "150 rpm / 62.4%",
  },
  {
    name: "控制与轨迹",
    en: "Control",
    part: "关节闭环",
    x: 51.5,
    y: 25,
    side: "right",
    icon: "Activity",
    goal: "让关节跟得上参考轨迹，并在延迟、负载和限幅发生变化时解释偏差。",
    tools: "系统建模 · PID · 前馈 · LQR · 轨迹规划",
    ids: "force spring profile pid feed delay windup lqr",
    prep: "复习速度、加速度、数值积分和一阶微分方程。先能说明控制量、测量量和参考量的区别。",
    build: "同一关节的三组闭环对照",
    steps: [
      "从单位阶跃出发，依次记录 P、PD 和 PID 的峰值和末端偏差。每次只改一个参数，保留基准曲线。",
      "用梯形或三角形速度曲线构造参考，加入速度前馈。比较匀速段与换向时刻的误差。",
      "让输出达到上限并突然把目标置零。分别记录普通积分与条件积分的恢复时间，再检查延迟扰动下的表现。",
    ],
    check: [
      "能推导纯比例控制下的 0.05 稳态差",
      "能判断 0.5 m 短行程为何达不到 2 m/s",
      "能解释饱和时积分增大与恢复滞后的关系",
    ],
    code: `from math import sqrt

length, limit, accel = 0.5, 2, 2
peak = min(limit, sqrt(length*accel))
cruise = length/peak - peak/accel
total = cruise + 2*peak/accel
assert abs(peak*(cruise+peak/accel)-length) < 1e-9
print(peak, cruise, total)`,
    result: "1.0 0.0 1.0",
  },
  {
    name: "ROS 2 与系统",
    en: "Middleware",
    part: "消息总线",
    x: 42,
    y: 70,
    side: "left",
    icon: "Network",
    goal: "把单个算法拆成有明确数据接口、执行频率和失败路径的机器人系统。",
    tools: "ROS 2 · URDF · TF2 · QoS · rosbag2 · 状态机",
    ids: "urdf topic qos sync state latency pipeline",
    prep: "读懂命令行参数、进程、回调和队列。先准备一张数据表，逐列标注消息来源、单位与时间基准。",
    build: "相机到抓取控制器的消息链",
    steps: [
      "画出 camera、detector、planner、gripper 四个节点。给每条边定义消息类型、坐标系、时间戳和更新频率，标注关节树的父子关系。",
      "把发布和消费速率改成 10 Hz 与 4 Hz。比较不同队列深度下的消息年龄、淘汰数和延迟位移，保存一组可重放输入。",
      "为未收到夹取确认设计独立的恢复路径。使用事件日志复盘一次失败，区分节点失联、消息过期与动作拒绝。",
    ],
    check: [
      "可列出相机到基座的完整变换链",
      "用帧数守恒解释发布 60 帧后的去向",
      "模拟确认丢失时不会直接跳到搬运状态",
    ],
    code: `from collections import deque

q = deque(maxlen=1)
lost = used = 0
for tick in range(1, 121):  # 每步 50 ms
    if tick % 2 == 0:
        lost += len(q) == q.maxlen
        q.append(tick)
    if tick % 5 == 0 and q:
        q.popleft()
        used += 1
assert used + lost + len(q) == 60
print(used, lost, len(q))`,
    result: "24 36 0",
  },
  {
    name: "感知与融合",
    en: "Perception",
    part: "双目相机",
    x: 68,
    y: 27,
    side: "right",
    icon: "ScanLine",
    goal: "从像素算出物体在基座坐标系里的位置，并给出估计误差的来源。",
    tools: "OpenCV · 相机标定 · LiDAR · IMU · Kalman",
    ids: "camera distort stereo lidar imu filter kalman extrinsic",
    prep: "先明确相机内参和外参的区别，能把角度、时间和空间单位统一。了解均值、偏差与方差。",
    build: "分拣目标的定位误差报告",
    steps: [
      "给同一物体生成三组视差，计算深度和一像素误差。把径向畸变加入不同半径，检查误差是否集中在画面边缘。",
      "把相机点变换到基座坐标系，独立改变偏航、平移和时间偏差。用静止与运动两组记录区分误差来源。",
      "给观测加入固定偏置，比较低通与卡尔曼估计。导出创新量和真值残差，解释平滑程度与准确度为何可能不同。",
    ],
    check: [
      "能计算 100 mm 基线与 6 px 视差对应的 10 m 深度",
      "能解释 5° 偏航误差在 800 mm 处产生的约 70 mm 偏差",
      "能从残差形状提出至少两项可验证的排错假设",
    ],
    code: `from math import sin, radians

f, baseline = 600, 0.1
z = lambda d: f * baseline / d
for d in (6, 12, 60):
    print(round(z(d), 3), round(z(d)-z(d+1), 3))
error = 2*800*sin(radians(5)/2)
assert 69 < error < 70`,
    result: "10.0 1.429  /  5.0 0.385  /  1.0 0.016",
  },
  {
    name: "定位与导航",
    en: "Navigation",
    part: "激光雷达",
    x: 61.5,
    y: 55,
    side: "right",
    icon: "Route",
    goal: "让底盘从地图起点绕开障碍物，抵达机械臂能覆盖的取件区。",
    tools: "差速运动学 · SLAM · 代价地图 · Nav2 · 路径跟踪",
    ids: "drive odom occupancy slam dijkstra astar rrt field pursuit",
    prep: "先掌握坐标变换、栅格索引和队列。分清里程计局部连续性与地图全局一致性。",
    build: "可复现的室内配送路线",
    steps: [
      "根据左右轮日志重建里程计轨迹，并用一条回环约束修正漂移。故意加入错误回环，检查结果是否仍可信。",
      "建立有高代价格子的地图，用 Dijkstra 得到参考代价。比较不同 A* 权重下的扩展数，再在连续环境试验 RRT。",
      "将离散路点转换到车体坐标，选择前视目标。记录弯道横向误差和终点位姿，核对目标是否落在手臂可达区。",
    ],
    check: [
      "能复现右轮多算 4% 时的 28.65° 航向偏差",
      "能用累计代价解释绕开沙地的 26 步路径",
      "能分别定位建图漂移、规划绕路和跟踪切角",
    ],
    code: `from math import degrees

drift = degrees((5*1.04-5)/0.4)
straight = 13 + 7*5
detour = 20 + 2*3
assert detour < straight
print(round(drift, 2), straight, detour)`,
    result: "28.65 48 26",
  },
  {
    name: "具身 AI 与部署",
    en: "Embodied AI",
    part: "末端执行器",
    x: 26,
    y: 24,
    side: "left",
    icon: "BrainCircuit",
    goal: "把视觉表示变成动作，对比训练误差、推理延迟和整机取放结果。",
    tools: "PyTorch · VLA · WAM · Agent · RUA · ONNX",
    ids: "gradient neuron knn softmax attention clone rl quant demos vla wam foundation agent rua diffusion evaluation sim pick",
    prep: "需要向量点积、梯度和概率的基础知识。先跑通不依赖学习的确定性取放流程，作为比较基线。",
    build: "移动分拣机器人的策略验收",
    steps: [
      "把示范按完整任务回合分成训练与验证两组。定义观测、动作和时间对齐规则，比较参考回放与带偏移的起点。",
      "给同一条取放指令记录技能分数、VLA 动作与预测轨迹。对齐 WAM 预测与重放首次接触的时刻，为 Agent 注入过期观测，检查 RUA 的完成判据。",
      "改变载荷、视觉噪声和推理延迟，复盘成功与失败轨迹。按总耗时和成功件数计算实际产能，保留失败样本与参数记录。",
    ],
    check: [
      "能解释示范回放无法消除初始位置偏差的原因",
      "能区分截断误差与普通舍入误差",
      "给出成功率、每分钟合格件数及至少一个失败回放",
    ],
    code: `episodes = [(True, 3.0), (False, 4.0), (True, 3.0)]
ok = sum(int(success) for success, _ in episodes)
seconds = sum(t for _, t in episodes)
rate = ok / len(episodes)
throughput = 60 * ok / seconds
print(f"{rate:.1%} / {throughput:.1f} pcs/min")`,
    result: "66.7% / 12.0 pcs/min",
  },
].map((s, i) => ({ ...s, ids: s.ids.split(" "), key: i }));
export const projects = [
  [
    "把方块从料盘 A 移到料盘 B",
    "给出两个取放点，求出关节角、峰值速度和周期时间。把一次未收到夹取确认的情况加入状态图。",
    "两点正解回代误差小于 0.1 mm，明确标出失败分支。",
  ],
  [
    "完成一次闭环配送",
    "记录直行漂移、地图回环修正和 A* 扩展节点数，比较两组前视距离的弯道表现。",
    "在同一地图上报告路径代价、终点偏差和最大横向误差。",
  ],
  [
    "复现一次抓取任务的误判",
    "从动作解码、接触时间和工具回执三处分别引入误差，保留指令、执行和观测时间。",
    "比较两组场景权重，给出失败最早出现的时刻和能验证它的观测。",
  ],
  [
    "复盘一次关节超调",
    "以同一参考轨迹比较纯 P、PID 与条件积分。把延迟从零逐级增加，记录第一次明显振荡的工况。",
    "提交三组参数和对应峰值、末端偏差、饱和区间。",
  ],
  [
    "对齐运动中的相机和夹爪",
    "给基座施加固定旋转，再引入帧间时间差。用静止和运动两组样本隔离两种误差。",
    "分别量化时间和空间偏差，解释目标换向后的残差符号。",
  ],
  [
    "定位底盘的延迟瓶颈",
    "为通信、任务、感知与规划列出时间预算，在发布速率高于处理速率时比较两种队列深度。",
    "给出可复现输入，并区分通信占用、任务超时和路径质量。",
  ],
];
