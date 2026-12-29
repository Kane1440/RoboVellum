import { robots, photo } from "./platforms.js";
// Every lesson points to a physical location. Pin indices 0–4 match the cutaways.
const targets = [
  ["回转基座", 0, "encoder sample"],
  [
    "肩部伺服",
    1,
    "motor pwm step foc winding pid feed delay windup lqr payload spring profile",
  ],
  ["肘部减速器", 2, "gear backlash"],
  ["传动机构对比", 2, "crank screw"],
  ["腕部关节", 3, "arm ik jacobian urdf tf error"],
  ["末端夹爪", 4, "grip pick force clone"],
  ["双目相机", 5, "camera stereo distort extrinsic attention"],
  ["激光雷达", 6, "lidar occupancy slam"],
  ["底盘驱动轮", 7, "drive odom pursuit"],
  [
    "车载计算单元",
    8,
    "gradient neuron knn softmax quant rl topic qos serial sync task state pipeline latency bus filter kalman astar dijkstra rrt field",
  ],
  ["移动底盘", 9, "power imu sim"],
];
const mapping = Object.fromEntries(
  targets.flatMap(([label, pin, ids]) =>
    ids.split(" ").map((id) => [id, { label, pin }]),
  ),
);
const scenarios = {
  six: [
    [4, "末端动作", "vla diffusion"],
    [3, "腕部轨迹", "wam"],
  ],
  rover: [
    [0, "视觉观测", "agent evaluation"],
    [3, "任务执行", "rua"],
  ],
  twin: [[1, "协同搬运", "demos"]],
  car: [
    [0, "激光雷达", "lidar occupancy slam"],
    [1, "差速轮组", "drive odom pursuit"],
    [2, "前向传感器", "astar dijkstra field"],
  ],
  human: [
    [0, "头部感知", "stereo"],
    [2, "骨盆姿态", "imu lqr"],
    [3, "膝关节", "spring"],
  ],
  wheeled: [
    [0, "多模态感知", "foundation"],
    [1, "双臂协同", "clone"],
    [2, "升降立柱", "payload"],
  ],
  dog: [[1, "髋关节", "rl sim"]],
  drone: [[1, "旋翼驱动", "power"]],
  xyz: [[2, "直线模组", "screw step"]],
  scara: [[1, "第二关节", "jacobian"]],
  delta: [[0, "并联动平台", "pipeline"]],
  rov: [[0, "垂向推进", "filter"]],
  tread: [[1, "履带轮组", "rrt"]],
};
for (const [id, groups] of Object.entries(scenarios))
  for (const [pin, label, keys] of groups)
    for (const key of keys.split(" ")) mapping[key] = { pin, label, id };
export function associated(t) {
  const { id, pin } = mapping[t.id];
  return id || (pin >= 5 ? "rover" : "six");
}
export function previewHTML(t, I, platform) {
  const id = platform || associated(t),
    bot = robots[id];
  const { label, pin } = platform ? { pin: 0 } : mapping[t.id],
    lab = id !== "six" || ["crank", "motor"].includes(t?.id);
  const control = (cmd, icon, title) =>
    `<button data-view="${cmd}" aria-label="${title}" title="${title}">${I(icon, 17)}</button>`;
  return `<section class="preview" data-pin="${pin}">
 <img class="still" src="${photo(id)}" alt="${bot.name}">
 ${platform ? `<div class="viewName"><b>${bot.code}</b>　${bot.en}</div>` : `<a class="viewName" href="#/robots/${id}"><b>${bot.code}</b>　${bot.name}　${I("ArrowUpRight", 14)}</a>`}
 <svg class="pointerLine" aria-hidden="true"><path/><circle r="4"/></svg>
 ${platform ? "" : `<${lab ? 'button data-view="lab"' : 'a href="#/bench/' + pin + '"'} class="focusPart">${label} ${I(lab ? "ChevronDown" : "ArrowUpRight", 14)}<span>${lab ? "查看实验" : "查看剖面"}</span></${lab ? "button" : "a"}>`}
 <div class="viewTools">${control("play", "Play", "运行动画")}${control("reset", "RotateCcw", "视角复位")}${control("expand", "Expand", "放大预览")}</div>
 <div class="viewHint">${I("Orbit", 16)} 拖动旋转</div></section>`;
}
export function attachPreview(el, t, I, platform, report) {
  let live,
    closed = false,
    playing = false;
  let pending;
  const still = () => el.classList.add("staticView");
  const timer = setTimeout(async () => {
    try {
      const engine = await import("./viewer.js");
      if (closed) return;
      live = engine.mount(
        el,
        platform ? 0 : mapping[t.id].pin,
        platform || associated(t),
        report,
      );
      if (pending) live.set(pending);
      el.classList.add("live");
    } catch (err) {
      if (!closed) {
        console.warn("3D preview unavailable", err);
        still();
      }
    }
  }, 100);
  function tool(key, icon, text) {
    const b = el.querySelector('[data-view="' + key + '"]');
    b.innerHTML = I(icon, 17);
    b.title = b.ariaLabel = text;
  }
  el.onvalues = (v) => {
    pending = v;
    playing = false;
    tool("play", "Play", "运行动画");
    live?.set(v);
  };
  el.onclick = (e) => {
    const cmd = e.target.closest("[data-view]")?.dataset.view;
    if (!cmd) return;
    if (cmd === "expand") {
      const on = el.classList.toggle("full");
      document.body.classList.toggle("locked", on);
      tool("expand", on ? "Minimize" : "Expand", on ? "退出放大" : "放大预览");
    } else if (cmd === "lab") {
      el.classList.remove("full");
      document.body.classList.remove("locked");
      tool("expand", "Expand", "放大预览");
      document.querySelector(".panel").scrollIntoView({ block: "start" });
    } else if (live) {
      playing = cmd === "play" && !playing;
      live.control(playing, cmd === "reset");
      tool(
        "play",
        playing ? "Pause" : "Play",
        playing ? "暂停动画" : "运行动画",
      );
    }
  };
  return () => {
    closed = true;
    clearTimeout(timer);
    live?.disconnect();
  };
}
