import models from "./models.json";
import { repos, date } from "./sources.json";
const aliases = {
  Unitree: "宇树 宇树科技",
  AgiBot: "智元 智元机器人 远征 灵犀",
  "LimX Dynamics": "逐际动力",
  "Leju Robotics": "乐聚 夸父",
  Fourier: "傅利叶",
  "DEEP Robotics": "云深处",
  "Booster Robotics": "加速进化",
  "UBTECH Robotics": "优必选",
  RealMan: "睿尔曼",
  AgileX: "松灵",
  Dobot: "越疆",
  JAKA: "节卡",
  "Elephant Robotics": "大象机器人",
  EngineAI: "众擎",
  RobotEra: "星动纪元",
  "X-Humanoid": "北京人形 天工",
  "Galaxea AI": "星海图",
  Galbot: "银河通用",
  LinkerBot: "灵心巧手",
  BrainCo: "强脑",
  "Wuji Technology": "舞肌",
  "Inspire Robots": "因时",
  "Flexiv Robotics": "非夕",
  AUBO: "遨博",
  FAIRINO: "法奥 法奥意威",
  ROKAE: "珞石",
  "Boston Dynamics": "波士顿动力",
  "Franka Robotics": "弗兰卡",
  KUKA: "库卡",
  "Honor Robotics": "荣耀",
  "BXI Robotics": "精灵",
  FANUC: "发那科",
  Yaskawa: "安川",
  "Universal Robots": "优傲 UR",
  "Doosan Robotics": "斗山",
  DJI: "大疆",
  "SoftBank Robotics": "软银",
  Sony: "索尼",
  Kawasaki: "川崎",
  NASA: "美国宇航局 火星",
};
export const esc = (v) =>
  String(v)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
const norm = (s) => s.toLowerCase().replace(/[\s_./-]+/g, "");
const numeric = new Intl.Collator("zh-CN", {
  numeric: true,
  sensitivity: "base",
});
export const compare = numeric.compare;
export const types = [...new Set(models.map((m) => m.type))];
export const formats = [
  ...new Set(models.flatMap((m) => m.files.map((f) => f[2]))),
];
export const makers = [...new Set(models.map((m) => m.maker))].sort(compare);
export const fileCount = models.reduce((n, m) => n + m.files.length, 0);
export const stars = (k) => repos[k][1];
for (const m of models) {
  m.formats = [...new Set(m.files.map((f) => f[2]))];
  m.top = m.files.map((f) => f[0]).sort((a, b) => stars(b) - stars(a))[0];
  m.search = norm(
    [
      m.maker,
      m.name,
      m.type,
      m.formats.join(" "),
      aliases[m.maker] || "",
      {
        nasaingenuity: "机智号 火星 直升机 无人机",
        nasaperseverance: "毅力号 火星车",
        ubtechroboticswalkertienkungdex: "天工行者",
        xhumanoidtienkung: "天工",
      }[m.id] || "",
      m.type.includes("四足") ? "机器狗" : "",
      ...m.files.flatMap((f) => f.slice(0, 2)),
    ].join(" | "),
  );
}
export function search(q) {
  const parts = q.trim().split(/\s+/).map(norm).filter(Boolean);
  const found = models.filter((m) => parts.every((p) => m.search.includes(p)));
  if (!parts.length) return found;
  const rank = (m) =>
    parts.some((p) => norm(m.name) === p)
      ? 0
      : parts.some((p) => norm(m.name).includes(p))
        ? 1
        : 2;
  return found.sort((a, b) => rank(a) - rank(b));
}
export function urls([k, path, , rev]) {
  const sha = rev || repos[k][0],
    p = path.split("/").map(encodeURIComponent).join("/");
  return {
    blob: `https://github.com/${k}/blob/${sha}/${p}`,
    raw: `https://raw.githubusercontent.com/${k}/${sha}/${p}`,
    sha,
  };
}
export { models, date };
