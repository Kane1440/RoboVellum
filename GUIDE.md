# RoboVellum · 使用指南

打开[技术栈总览](https://kane1440.github.io/RoboVellum/#/paths)，点击任意一层进入对应课程。想从基础学起，可以先点最下方的「机械结构」，从齿轮与减速比开始。

完整手册包含 72 个工程案例和 72 个动画实验，覆盖机械结构、驱动与硬件、传感与感知、运动控制、系统软件、规划与导航、人工智能和具身智能。左栏列出 6 条专项路线。「更多目录」里的[项目实战](https://kane1440.github.io/RoboVellum/#/projects)提供 8 个项目、示例代码和验收清单。

![八层机器人工程技术栈与学习导航](media/home.png)

## 本地启动

用 Python 在仓库根目录运行以下命令，打开[技术栈总览](http://127.0.0.1:4176/#/paths)。

```sh
python3 -m http.server 4176 --bind 127.0.0.1 --directory docs
```

也可以在安装依赖后执行 `npm run offline`，双击生成的 `RoboVellum.html` 离线使用。这个文件已包含字体、插图、三维模型和练习包，延伸阅读链接仍需网络。

学习进度和收藏使用浏览器本地存储。切换浏览器、端口或打开方式时可能出现独立的记录。每节课可手动标为学完，项目完成情况由学习者对照清单单独确认。

## 访问统计

仅发布在 `kane1440.github.io/RoboVellum/` 的在线版加载统计。离线文件、其他域名和本地预览不发统计请求。浏览器启用 GPC 或 DNT 时也会停用统计。

- [Umami](https://umami.is/) 私有后台记录首次浏览和站内页面切换。课程按知识点合并，案例页单列。访问来源只取外部网站的域名及协议，推广链接仅保留格式受限的 `utm_source`、`utm_medium` 和 `utm_campaign`。搜索、调参、进度与收藏操作不单独计数。
- `github-star-click` 记录 GitHub Star 入口点击。实际加星数请查看 GitHub 仓库。
- [CounterAPI](https://docs.counterapi.dev/api/endpoints/v2/) 只接收同一计数器的递增请求，前台显示它返回的累计浏览量。它和 Umami 独立计数，服务额度、拦截器、公开请求及写入延迟可能造成差异。两项服务都可见请求 IP。页面不包含后台访问密钥。

## 从工程问题进入课程

从技术栈进入课程，顶部的三维模型标出应用部位。也可在[工程案例目录](http://127.0.0.1:4176/#/cases)按问题选课。下方的「本节目录」可跳到具体案例、建模过程或故障分析。下表中的直达链接需要先启动本地服务。

| 方向 | 可以复现的问题 | 操作与证据 |
| --- | --- | --- |
| 机械 | [关节箱只能装下哪对齿轮](http://127.0.0.1:4176/#/read/gear/case) | 固定中心距和模数，把可用力矩降到 0.75 N·m，查找可行区消失的原因 |
| 驱动 | [微步分辨率与带宽冲突](http://127.0.0.1:4176/#/read/step/case) | 比较 4 与 8 mm 导程下的频率、扫描速度与电机转速 |
| 感知 | [标定曲线能否外推](http://127.0.0.1:4176/#/read/extrinsic/case) | 污染一个标定点，再用拟合范围外的独立点检验位置误差 |
| 控制 | [相机什么时候能曝光](http://127.0.0.1:4176/#/read/pid/case) | 比较六条响应曲线，把积分增益从 3 降到 1.5，按超调、调节时间与控制强度筛选 |
| 软件 | [过期确认引起误搬运](http://127.0.0.1:4176/#/read/state/case) | 逐事件回放两种状态机，定位第一次产生分歧的请求 |
| 导航 | [窄门采样规划](http://127.0.0.1:4176/#/read/rrt/case) | 用相同的 20 个种子对比 6 种目标偏置，分别统计成功次数和成功所需步数 |
| AI | [遮挡与注意力](http://127.0.0.1:4176/#/read/attention/case) | 对照值向量清零、移除区域和重新归一化对输出坐标的影响 |
| 具身智能 | [同一条动作指令，为什么换台机械臂就抓偏了](http://127.0.0.1:4176/#/read/vla/case) | 先统一训练与执行半程，再增加动作区间数，比较两种误差 |

![六组 PID 参数在同一负载下的阶跃响应](media/pid.png)

「查看算法」显示当前工况的完整计算过程。点击 .mjs 保存独立脚本，安装 Node.js 后可直接运行，例如 `node rv-pid.mjs`。动画实验另有「参数扫描与数据导出」，可固定当前时刻扫描一个变量、导出 CSV，或点选一行复现实验。

## 具身智能

第 7 层讲学习算法，第 8 层讲模型怎样参与机器人的观测、决策、行动与结果核验。下面的实验使用离线合成数据，不下载模型权重，也不连接实体设备。

- [VLA](https://kane1440.github.io/RoboVellum/#/read/vla) 与 [WAM](https://kane1440.github.io/RoboVellum/#/read/wam) 分别关注动作解码和未来观测与动作的一致性。
- [多模态大模型](https://kane1440.github.io/RoboVellum/#/read/foundation)、[Agent](https://kane1440.github.io/RoboVellum/#/read/agent) 和 [RUA](https://kane1440.github.io/RoboVellum/#/read/rua) 从技能排序出发，讨论何时获取新信息、如何核验执行结果。
- [跨本体数据](https://kane1440.github.io/RoboVellum/#/read/demos)、[扩散策略](https://kane1440.github.io/RoboVellum/#/read/diffusion) 和 [泛化评测](https://kane1440.github.io/RoboVellum/#/read/evaluation) 对应数据对齐、动作序列和任务验收。

## 机械臂三维工作台

打开[三维工作台](https://kane1440.github.io/RoboVellum/#/bench)，从左上角选择四轴 SCARA、五轴桌面臂、六轴工业臂、七轴协作臂或平面二连杆。这些预设使用示例尺寸。顶部的「部件剖面」可以继续查看六轴机械臂的传动结构。

![六轴机械臂与按高度着色的末端工作空间](media/workbench.png)

### 观察运动轨迹

在「关节调试」中选择 0.25× 至 2× 的播放速度，点击「运动演示」。虚线预览工具中心点（TCP）的路径，亮线显示本轮已走过的部分。暂停后可继续演示，点撤销可回到演示前的姿态。手动调节关节会接管演示。

回零、位置逆解和点云回放用五次多项式在关节空间中插值。观察末端的弧线，可以看出各关节同时运动时，TCP 不一定走直线。播放速度只用于可视化，路径未做碰撞检查或关节速度、加速度校验。系统开启「减少动态效果」时，自动过渡会直接显示结果，仍可手动播放演示。

### 做一次工作空间分析

1. 选择「平面二连杆」，在「关节调试」中回零。两臂长 300 mm 和 200 mm，伸直时工具中心点（TCP）在 (500, 0, 0) mm。把 J2 改成 180°，TCP 回到 (100, 0, 0) mm。
2. 打开「工作空间」和「俯视」。两个关节都可旋转一整圈，点云应形成内半径 100 mm、外半径 500 mm 的圆环。点击环内的样本，工作台会还原产生该点的关节值。若想看到数值，切到「关节调试」。
3. 进入「逆解」，把 Z 设为 0，点「在当前 Z 平面选点」，在圆环内选位置并求解。也可以输入 (260, 175, 0) mm。再试 (600, 0, 0) mm，查看残差和保留的原姿态。
4. 切换到六轴工业臂，在「工作空间」打开「水平切片」，设置 Z 为 400 mm、厚度为 20 mm，查看 390 至 410 mm 高度内的样本。范围表和 CSV 始终使用全量样本。拖动视图旋转，右键平移，滚轮或双指缩放。

点云是 TCP 在各关节限位内的 **位置采样**。每次按相同的 Halton 序列取 4 千至 10 万组关节值，颜色从蓝到青表示高度。最大水平半径按基座坐标系的 `sqrt(x² + y²)` 计算。点云密度受关节参数化影响，空白处也可能只是采样稀疏。未检查自碰撞、障碍物、负载或末端姿态。

### 拖动末端与求解位姿

在「逆解」里点「取当前值」，让目标与工具中心点重合。建议先选六轴或七轴预设。选择「XYZ + RPY」，保持 XYZ 不变，将 Yaw 增加 10°，点「求解并预览」。求解器会同时检查末端位置和方向。切换到四元数、旋转向量或矩阵可以查看同一目标的不同表示。

| 目标格式 | 输入约定 |
| --- | --- |
| XYZ | 基座坐标系中的位置，单位 mm，方向自由 |
| XYZ + RPY | 滚转、俯仰、偏航均为度，旋转矩阵为 `Rz(yaw) Ry(pitch) Rx(roll)` |
| XYZ + 四元数 | 默认 XYZW，可切换 WXYZ。W 是实部。输入自动归一化，拒绝零向量，`q` 与 `−q` 等价 |
| XYZ + 旋转向量 | 三个分量是单位旋转轴乘以弧度角，长度为零表示单位旋转 |
| 4 × 4 齐次矩阵 | 从基座到目标 TCP 的单个刚体变换，按行粘贴，平移用 mm。此处输入的是目标位姿，与装配导入的相邻连杆变换用途不同 |

拖动中心球在屏幕平面内移动，拖红、绿、蓝箭头分别沿 X、Y、Z 移动，拖圆环绕对应轴旋转。按住 Shift 拖中心球可自由旋转。拖动旋转手柄时，仅位置模式会自动切换到 RPY。可以选择基座轴或工具轴，也可以关闭手柄。点击「在当前 Z 平面选点」可按固定高度选择目标，随后点「求解并预览」。

拖动时从当前关节值做局部迭代，目标未收敛会显示红球，并保留最近一次有效姿态。松手后可一次撤销整段有效移动。点击「求解并预览」会尝试更多初值。位置误差须不超过 0.1 mm，指定位姿时还要求实际和目标方向之间的最小旋转角不超过 0.1°。角度误差按相对旋转计算，可跨越 ±180°。欠驱动机构可能只能满足部分位姿，未收敛不能证明目标一定不可达。

末端拖动只计算运动学。预览没有进行路径规划、障碍物或自碰撞检查。工作空间点云仍只表示位置可达性。

### 装配自己的运动链

选择「从空白开始」，在「装配」逐个添加关节，最多 24 个，包含固定连接。可调整顺序、类型、限位和当前值。每次改完一行先点「应用关节参数」。关节变量 `q` 对旋转关节 R 用度，对移动关节 P 用毫米，固定连接 F 没有运动变量。

| 约定 | 从前一坐标系到下一坐标系的变换 |
| --- | --- |
| 标准 DH | `Rz(θ) Tz(d) Tx(a) Rx(α)` |
| 改进 DH（Craig） | `Tx(a) Rx(α) Rz(θ) Tz(d)`，a 和 α 取前一连杆的参数 |
| 原点 + 轴向 | 先应用固定的 XYZ 和 RPY，再沿关节局部轴平移或绕该轴旋转。轴向自动归一化 |

两种 DH 约定中，θ 和 d 是固定偏置。旋转关节使用 `θ + q`，移动关节使用 `d + q`。TCP 偏移在末端局部坐标系内定义。基座 Z 轴向上，姿态角按 `Rz(yaw) Ry(pitch) Rx(roll)` 组合。点击底部矩阵按钮或进入「逆解」查看基座到 TCP 的 4 × 4 齐次矩阵。

### 导入和导出

「导入」支持粘贴文本和读取本机文件。选择格式后点「载入示例」可以直接试用。文件在浏览器内解析。

- [DH 表示例](examples/arm/table.csv) 的列为 `theta,d,a,alpha,type,min,max,q`，后四列可省略。无表头时请核对列序。导入前选择标准或改进 DH、毫米或米、度或弧度。DH 导出使用毫米和度，要求所有关节使用同一种 DH 约定，不含 TCP 偏移。
- [URDF 升降台示例](examples/arm/lift.urdf) 的转台带动升降轴绕基座运动。选 `base → tool` 时，TCP 水平半径为 310 mm，高度在 160 至 360 mm 之间。选 `turn → tool` 可以单独分析升降轴。
- **URDF 整机调姿**　点击「导入」，同时选择一份 URDF 和它引用的 STL、OBJ、DAE、GLB 或 3DS 文件，再点「整机调姿」。保留左右臂、腿、夹爪等全部分支，并根据 mimic 计算联动关节。外观按网格文件名匹配，同名文件需要先消除歧义。本地模型留在当前标签页，刷新后需重新导入。
- **URDF 单链分析**　使用米和弧度。选择一条基座到末端的路径，支持 revolute、continuous、prismatic 和 fixed。连续关节按 ±180° 采样。请预先展开 Xacro，并避开 mimic、浮动或平面关节。支持 box、sphere、cylinder，以及与 URDF 一起选取的同名 STL / OBJ 文件。不会自动请求外部网格。缺少网格时可查看参数化运动链。导出的 URDF 仅包含运动学骨架，标准 DH 的后置变换和工具偏移可能增加固定关节。
- **4 × 4 局部变换** 按行输入相邻坐标系间的刚体变换。矩阵本身没有运动轴或限位信息，导入时先建立固定连接，再到「装配」编辑。
- **工程 JSON** 保存运动链、TCP 偏移和关节值。浏览器只自动保存最近的一个模型，重要方案请先导出。修改结构后会切换到参数化外观。外部网格和 URDF 外观不写入 JSON，恢复原始外观请重新导入源文件。
- **点云 CSV** 每行包含 `x_mm,y_mm,z_mm` 和这一点对应的各关节变量，列名标注单位。可用 Python 或 MATLAB 复算。

## 机器人图鉴

[打开模型索引](https://kane1440.github.io/RoboVellum/#/robots) · 2026-12-30 的快照包含 198 家厂商与团队、15 类、1,047 个模型条目。196 个来源仓库提供 2,083 个模型文件，其中有 1,559 个 URDF。不同载荷、代际或构型可单独收录。左右手、夹爪和文件格式等变体尽量归在同一条目，条目数不代表独立量产机型数。

- **找模型**　试试「宇树 G1」「智元」「UR5e」或「毅力号」。可以按厂商、类型分组，叠加文件格式与外观筛选。903 个条目有默认 URDF 关节树，其中 892 个已核对全部外观路径。路径齐全仍可能遇到网络、材质或格式问题。外观缺件时可以切换 URDF 配置。按 Stars 排序时取条目全部文件来源中最高的仓库星数。同一仓库的多款模型可能打平。
- **卡片预览**　点缩略图右上角的播放键，原地加载一台机器人的外观和动作。点叉号或切换卡片即可停止预览。
- **整机调姿**　直接打开 [Unitree G1](https://kane1440.github.io/RoboVellum/#/robots/unitreeg1)、[Go2](https://kane1440.github.io/RoboVellum/#/robots/unitreego2)、[Spot](https://kane1440.github.io/RoboVellum/#/robots/bostondynamicsspot)、[Panda](https://kane1440.github.io/RoboVellum/#/robots/frankaroboticspanda) 或 [UR5e](https://kane1440.github.io/RoboVellum/#/robots/universalrobotsur5e)。拖动旋转视角，滚轮缩放，点击部件定位关节。滑块或数值框控制角度和位移，点「透视」显示半透明外壳和骨架。选中关节时，橙色标记给出关节轴，左右拖动旁边的数值可调姿，按住 Shift 可精调。右侧可以切换同一机型的 URDF 配置。
- **跟踪一个点**　打开「轨迹」，点选模型表面（例如 G1 手指尖），拖动进度条或用左右箭头逐关键帧查看。只点关节列表时跟踪关节原点。XYZ 表示该点相对根连杆的当前位置，参考路径是所选动作中该点的累计路程估计，包含往返，不计展示时的地面高度调整。手动改姿势后需要更新关键帧才会改变参考路径。
- **编排动作**　G1 默认提供挥手、深蹲和前伸。也可以摆好姿势，点「记录姿势」，调整后再记录一次。点编号回到某一帧，点「播放」平滑串联动作。也可在「动作设置」里选择演示动作并追加预设帧，点帧编号、修改姿势、点「更新帧」覆盖这一帧。每个图鉴配置最多保存 24 帧，存储在当前浏览器。零位受限位约束，复位回到展示姿态。
- **复用动作**　「动作设置」支持 0.25× 至 2× 播放、循环和 JSON 导入导出。文件只记录独立关节的位置（弧度、米）与播放设置。另一台电脑打开相同机型和 URDF 配置，校验通过后可追加或替换全部帧。动作文件仅供可视化。
- **预览范围**　整机展示使用 URDF 的 visual 和关节变换，浮动或平面关节保持初始变换。缺失或极大的限位采用演示范围。动画仅做运动学插值，未计算碰撞、接触力或动态平衡。非 URDF 条目保留文件入口。
- **取原文件**　详情页可按提交版本查找原文件和整个资源包。MJCF、SDF、Webots PROTO、USD 需对应工具。Xacro 先展开成 URDF。资源路径、插件、贴图等可能另有依赖。格式索引不保证仿真器能直接运行。
- **导出索引 JSON**　下载当前所有匹配条目及所选格式的文件地址，跨越全部分页。导出包含仓库、提交、路径和链接。模型文件与网格需按原项目说明获取。

### 数据来源与维护

从 [robot_descriptions.py](https://github.com/robot-descriptions/robot_descriptions.py) 和 [Awesome Robot Descriptions](https://github.com/robot-descriptions/awesome-robot-descriptions) 等目录发现上游项目。索引参考 [Chong Liu 的模型图库](https://github.com/ImChong/Robot_Description_Gallery_Online)、[Daniella Tola 的 URDF 数据集](https://github.com/Daniella1/urdf_files_dataset)、[work_r](https://github.com/work-r-labs/robots)、[Robot URDF Collection](https://github.com/minsungchu/robot-urdf-collection)、[Robot Arm Zoo](https://github.com/hyyyyyyz/awesome-robot-arm-zoo) 和 [RoboticsHandURDF Assets](https://github.com/whats-lab/RoboticsHandURDF_Assets)，也包含 [Unitree ROS](https://github.com/unitreerobotics/unitree_ros)、[MuJoCo Menagerie](https://github.com/google-deepmind/mujoco_menagerie)、[Webots](https://github.com/cyberbotics/webots) 和 [PX4 Gazebo](https://github.com/PX4/PX4-gazebo-models) 等项目的公开模型信息。

[NASA/JPL-Caltech](https://github.com/nasa-jpl/m2020-urdf-models) 提供毅力号和机智号模型。毅力号建模与纹理由 Zareh Gorjian 制作，JPL RSVP 团队转换 URDF。展示时将向下的 Z 轴转为向上，机智号未标注类型的导航相机关节按固定连接处理。[灵巧手资源集](https://github.com/whats-lab/RoboticsHandURDF_Assets) 的外观从各自 meshes.json 指定的原仓库和提交读取。

完整来源见 [文件索引](src/catalog/models.json)、[版本快照](src/catalog/sources.json) 和[署名声明](docs/assets/catalog-credits.txt)。厂商标签指模型对应的品牌或项目，文件也可能来自社区复现。缩略图可能展示同一机型的其他配置。在线图鉴按需从 GitHub 加载缩略图、固定版本的 URDF 和外观网格，请求不带来源页，GitHub 可见资源路径和 IP 地址。默认 G1 使用随站点和离线版附带的 [Unitree ROS 资源](https://github.com/unitreerobotics/unitree_ros/tree/aba18f45d1bc4398b9e78293c63f4e2e6c520b71/robots/g1_description)，包含 35 份无减面网格及[许可](docs/assets/unitree-license.txt)。其他型号依赖上游文件，缺失时界面会提示并在有数据时显示关节树。外部纹理和材质库不自动下载。模型、缩略图、网格等各有许可，公开访问不代表可以自由再分发。

新增条目时，在 `models.json` 添加稳定的小写字母数字 ID 和 `[仓库, 路径, 格式, 可选提交]` 文件列表。在 `sources.json` 维护仓库默认提交和 Stars 快照。执行 `python3 tools/catalog.py --fetch` 下载缺失的 URDF 并重建运动链，不执行上游脚本。若文件有浮动关节、拓扑错误等不受支持的内容，会尝试下一变体，未生成关节树的条目保留原文件入口。执行 `python3 tools/meshes.py --fetch` 更新网格路径和 G1 资源包。运行 `npm run build`，启动本地站点后用 `node tools/catalog.mjs` 检查索引与交互。

## 平台实验

[平台实验](https://kane1440.github.io/RoboVellum/#/robots/lab) 保留 8 类 40 款教学平台。搜索机型、部件或任务，例如「管道 弹簧」「冠层」「双臂」。
点三维模型的编号查看部件作用、硬件和观测信号。下方可跳到控制链路、故障排查与建模验证。点选型对照能切换到另一种方案。

| 方向 | 代表平台 | 从一个工程问题开始 |
| --- | --- | --- |
| 工业操作 | 六轴、SCARA、龙门、Delta、七轴协作、双臂、六支链并联平台 | [保持腕心不动，肘部还能怎么走](https://kane1440.github.io/RoboVellum/#/robots/cobot) |
| 地面移动 | 差速、履带、移动抓取、阿克曼、麦克纳姆轮、无人叉车、两轮自平衡 | [转弯时两只前轮应该相差几度](https://kane1440.github.io/RoboVellum/#/robots/ack) |
| 足式与人形 | 双足人形、轮式人形、四足、六足、蛇形、轮足 | [加速度如何改变双足支撑余量](https://kane1440.github.io/RoboVellum/#/robots/human) |
| 空中飞行 | 四旋翼、固定翼、倾转旋翼 | [倾转时机翼能接过多少升力](https://kane1440.github.io/RoboVellum/#/robots/tilt) |
| 水面与水下 | 有缆潜水器、双体无人船、自主潜航器、水下滑翔机 | [逆流如何改变航程](https://kane1440.github.io/RoboVellum/#/robots/auv) |
| 仿生与人机 | 灵巧手、气动软体夹爪、连续体、下肢外骨骼、远心操作 | [拉索长度差与曲率有什么关系](https://kane1440.github.io/RoboVellum/#/robots/tendon) |
| 特种探测 | 管道巡检、负压爬壁、行星探测、舱内自由飞行 | [没有地面支点，转动机械臂会怎样](https://kane1440.github.io/RoboVellum/#/robots/orbit) |
| 作业与集群 | 田间巡检、液压挖掘、自主清洁、多机器人集群 | [放大编队半径，何时失联](https://kane1440.github.io/RoboVellum/#/robots/swarm) |

![平台实验中的部分机型](media/robots.png)

打开[六轴机械臂](http://127.0.0.1:4176/#/robots/six)，分别调整六个关节，观察基座到工具中心点的齐次变换。保持前五轴不动，转动 J6，观察姿态矩阵与位置列的区别。再把 J5 调到零度，检查腕部奇异提示。

![六轴机械臂关节控制面板](media/six.png)

从「规划与导航」的课程目录选择[差速移动底盘](http://127.0.0.1:4176/#/read/drive)。上半屏可查看驱动轮。下半屏可分别调整左右轮速并观察行驶轨迹。路线算例会按轮速上限重新分配四段运动的时长。

![移动平台与差速底盘教程](media/course.png)

## 从齿轮传动到关节剖面

点「机械结构」打开[齿轮与减速比](http://127.0.0.1:4176/#/read/gear)。在七组库存中筛选同时满足装配、节拍和力矩要求的齿数组合。点击表内的齿数对，把两轮齿数和输入转速送到下方外啮合实验。点击上方机械臂的「肘部减速器」可进一步查看行星轮系。

![齿数对的可行区与选型表](media/gear.png)

在[部件剖面](http://127.0.0.1:4176/#/bench/inspect)选择「03 肘部减速器」，再点「运行」。内齿圈固定，太阳轮转一周，行星架转四分之一周。把输入转速从 32 rpm 调到 64 rpm，观察行星架转速如何从 8 rpm 变为 16 rpm。选择「分解」查看各层的相对位置，再从「相关实验」进入齿轮与减速比实验。

![行星传动剖面、输入转速与输出读数](media/section.png)

| 部件 | 观察对象 | 可调参数与读数 |
| --- | --- | --- |
| 回转基座 | 光电编码器 | 每转计数与角度分辨率 |
| 肩部伺服 | 永磁同步电机 | q 轴电流与估算力矩 |
| 肘部减速器 | 行星齿轮传动 | 太阳轮与行星架转速 |
| 腕部轴承 | 内外圈、滚珠和保持架 | 内圈与保持架转速 |
| 平行夹爪 | 同步齿轮和双齿条 | 转角与夹爪开口增量 |

拖动旋转视角，滚轮或双指缩放，按 Esc 返回整机。用 ⌘ K 或 Ctrl K 搜索中英文名称、原理和排错关键词。三维操作需要 WebGL 2。缺少支持时，机械臂工作台仍能计算和导出数据，部件剖面显示带标注的静态视图，可继续切换部件、调参计算和进入实验。

## 项目实战

| 阶段 | 内容 | 动手交付 |
| --- | --- | --- |
| 01 工程基础 | Linux、Git、Python、C++、CMake、坐标变换 | [跨语言传感器回放器](examples/replay/README.md) |
| 02 机械与运动学 | 减速比、正逆解、雅可比、间隙和负载 | 桌面分拣臂的几何验证报告 |
| 03 嵌入式与驱动 | PWM、绕组暂态、编码器、FOC 和 CAN | 轮组反馈与通信预算 |
| 04 控制与轨迹 | PID、前馈、积分饱和、LQR 和轨迹生成 | 三组闭环响应对照 |
| 05 ROS 2 与系统 | URDF、QoS、时间同步、状态机和流水线 | 相机到控制器的消息链 |
| 06 感知与融合 | 相机模型、标定、雷达、惯性测量和卡尔曼滤波 | 目标定位误差报告 |
| 07 定位与导航 | 里程计、占据栅格、回环校正、路径搜索和跟踪 | 室内配送路线 |
| 08 具身 AI 与部署 | 注意力、模仿学习、强化学习、量化、仿真与实物差异 | 分拣策略评估 |

各阶段提供一段可下载的独立 Python 示例。六条专项路线可以单独学习，主线与专项共用同一份知识点进度。完整条目见 [课程数据](src/library.js)，算例和工程排错见 [实验手册](src/guide.js)。

## 试一次对照实验

打开[注意力与视觉特征](http://127.0.0.1:4176/#/read/attention)，展开「比较两组参数」，点「对照实验 · 两个区域同分」。观察查询角度改变后，两个区域为何几乎各占一半。拖动时间轴，两组动画会同步。也可以先自行调参，点击「留作基准」，再修改另一组。

![注意力实验与同一时刻的基准组](media/lab.png)

## 开发和验证

使用 Node.js 20+、npm 和 Python 3.8+。浏览器测试还需要本机安装 Google Chrome 和前述静态服务。

```sh
npm ci
npm run build
npm test
node tools/arm.mjs
node tools/pose.mjs
node tools/pose-ui.mjs
node tools/platforms.mjs
node tools/stack.mjs
node tools/touch.mjs
node tools/fallback.mjs
npm run offline
```

- [技术栈和左侧导航](src/stack.js) 连接各方向的首节课程。[课程预览](src/preview.js) 对应具体的部位和实验，[三维视图](src/viewer.js) 负责三维平台的渲染和操作。
- [工程案例](src/cases/) 的求解器同时用于页面计算与独立脚本。[结果图](src/plots.js) 显示工况变化。[案例测试](tools/engineering.mjs) 覆盖默认值、单变量边界和全部参数端点组合。浏览器测试逐节运行导出的脚本，核对页面读数。
- [运动学](src/kinematics.js) 和 [模型](src/robots.js) 配套使用。修改平台外观后，运行 `node tools/fleet.mjs` 更新缩略图。平台测试将六轴正解与三维模型的工具坐标系比对，并检查 Delta 三条支链的闭合误差。
- [路线数据](src/road.js) 定义每个阶段的目标、任务、验收项和示例代码。
- [动画实现](src/lab.js) 使用 Canvas 2D。运行 `node tools/sweep.mjs` 检查课程归属、算例参数及 3,168 组参数和时间组合。
- [三维场景](src/machine.js) 使用 Three.js。[部件模型](src/sections.js) 定义机构和运动关系，[视图控制](src/inspection.js) 处理拾取、旋转和缩放。修改模型或初始视角后，先执行 `node tools/sections.mjs` 重新生成静态视图和标注坐标，再构建站点。
- 修改中文后，安装 `fonttools` 和 `brotli`，执行 `python3 tools/subset.py` 更新字形。首次生成需要下载 Noto Sans SC 字体。
- [构建脚本](tools/build.mjs) 将站点写入 `docs/`，并把 [Python 和 C++ 练习项目](examples/replay/) 打包为 [rv-replay.zip](docs/assets/rv-replay.zip)。生成的单文件离线版不进入版本控制。

## 适用范围

40 款平台用于教学。课程预览展示应用位置与运动示意，平台页面提供相应的运动学或简化物理模型。例如人形机器人展示屈膝与简化的平衡判据，未进行完整多刚体接触动力学仿真。剖面按原理独立建模，局部尺寸和结构经过简化。所有实验使用教学模型与合成数据。项目提供工作步骤和自评标准，未连接实体设备，不能替代硬件测试。例子中的 SLAM 是简化的位姿图子问题，注意力实验演示单头权重计算，行为克隆实验以时间查表回放示范动作。

[教材与延伸阅读](http://127.0.0.1:4176/#/about) · [第三方许可](docs/assets/notices.txt) · [Noto Sans SC 许可](docs/assets/Noto-OFL.txt)
