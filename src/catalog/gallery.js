import {
  models,
  makers,
  types,
  formats,
  stars,
  search,
  date,
  urls,
  fileCount,
  compare,
  esc,
} from "./index.js";
import trees from "./trees.json";
import { draw, orbit } from "./preview.js";
import { sendModel } from "./transfer.js";

const byId = new Map(models.map((m) => [m.id, m]));
const initial = {
  q: "",
  maker: "",
  type: "",
  format: "",
  order: "",
  interactive: false,
  page: 0,
};
let state = { ...initial },
  restore = 0;
const limit = 24;
const n = (x) => x.toLocaleString("en-US");
const options = (list, all, selected) =>
  `<option value="">${all}</option>` +
  list
    .map(
      (x) => `<option ${selected === x ? "selected" : ""}>${esc(x)}</option>`,
    )
    .join("");
const link = (url, name) =>
  `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${name} ↗</a>`;
function visual(m, I) {
  const image =
    m.image && location.protocol !== "file:"
      ? `<img referrerpolicy="no-referrer" loading="lazy" alt="${esc(m.name)}" src="${esc(urls(m.image).raw)}">`
      : "";
  return `<div class="rcVisual" data-model="${m.id}">${trees[m.id] ? '<canvas width="540" height="360"></canvas>' : `<div class="rcFile">${I("FileJson", 39)}${m.formats[0]}</div>`}${image}</div>`;
}
function previews(root) {
  for (const el of root.querySelectorAll(".rcVisual")) {
    const canvas = el.querySelector("canvas"),
      image = el.querySelector("img");
    if (canvas) draw(canvas, trees[el.dataset.model]);
    if (image) {
      const ready = () =>
        image.naturalWidth ? el.classList.add("loaded") : image.remove();
      image.onload = image.onerror = ready;
      if (image.complete) ready();
    }
  }
}
function card(m, I) {
  return `<a class="rcCard" href="#/robots/${m.id}">
 ${visual(m, I)}
 <div class="rcName"><span>${esc(m.maker)}</span><b>${esc(m.name)}</b>${I("ArrowUpRight", 18)}</div>
 <div class="rcFoot"><span>${m.type}</span><span>${m.formats.join(" · ")}</span></div>
 ${state.order === "stars" ? `<div class="rcStars">${I("Star", 14)} ${n(stars(m.top))}　${esc(m.top)}</div>` : ""}
 </a>`;
}
function exportIndex(list) {
  const items = list.map(({ id, maker, name, type, files }) => ({
    id,
    maker,
    name,
    type,
    files: files
      .filter((f) => !state.format || f[2] === state.format)
      .map((f) => ({
        repo: f[0],
        path: f[1],
        format: f[2],
        ...urls(f),
      })),
  }));
  const download = document.createElement("a");
  download.href = URL.createObjectURL(
    new Blob([JSON.stringify({ date, items }, null, 2)], {
      type: "application/json",
    }),
  );
  download.download = "robovellum-" + date + ".json";
  download.click();
  setTimeout(() => URL.revokeObjectURL(download.href), 3000);
}
function directory(root, I) {
  const $ = (s) => root.querySelector(s);
  root.innerHTML = `<div class="rcHead"><div><div class="eyeline">ROBOTICS　/　MODEL INDEX</div>
 <h1>机器人图鉴</h1><p><b>${models.length}</b> 个模型条目　/　<b>${makers.length}</b> 家厂商与团队　/　<b>${n(fileCount)}</b> 个文件</p></div>
 <button class="rcLink" data-export title="导出筛选结果的文件地址，不含模型本体">${I("Download", 16)} 导出索引 JSON</button></div>
 <div class="rcFilters"><label>${I("Search", 18)}<input type="search" placeholder="搜型号、厂商或文件名" aria-label="搜索机器人" value="${esc(state.q)}"></label>
 <select aria-label="厂商与团队" name="maker">${options(makers, "全部厂商与团队", state.maker)}</select>
 <select aria-label="类型" name="type">${options(types, "全部类型", state.type)}</select>
 <select aria-label="文件格式" name="format">${options(formats, "全部格式", state.format)}</select></div>
 <div class="rcBar"><span role="status"></span><button data-reset>清空筛选</button>
 <label class="rcToggle"><input type="checkbox" ${state.interactive ? "checked" : ""}>可交互</label>
 <select aria-label="排列方式" name="order"><option value="">精选优先</option><option value="maker">按厂商分组</option><option value="type">按类型分组</option><option value="stars">来源仓库 Stars ↓</option></select></div>
 <div class="rcNote" hidden>按每个条目所关联的最高仓库 Stars 排序。同仓库共享数值，反映项目关注度。快照 ${date}。</div>
 <div class="rcGrid"></div><div class="rcPager"></div>
 <div class="rcNote">数据快照 ${date} · 条目包含不同配置和仿真模型。可交互指条目有可预览的 URDF 关节树。缩略图来自关联 GitHub 仓库，缺图时优先显示 URDF 运动链。${link("./assets/catalog-credits.txt", "来源声明")}　${link("https://github.com/Kane1440/RoboVellum/issues/new?title=Robot+model+request", "提交机型")}</div>`;
  $('[name="order"]').value = state.order;
  function render() {
    const list = search(state.q).filter(
      (m) =>
        (!state.interactive || trees[m.id]) &&
        (!state.type || m.type === state.type) &&
        (!state.maker || m.maker === state.maker) &&
        (!state.format || m.formats.includes(state.format)),
    );
    const group = ["maker", "type"].includes(state.order) ? state.order : null;
    if (group)
      list.sort(
        (a, b) =>
          compare(a[group], b[group]) ||
          compare(a.maker, b.maker) ||
          compare(a.name, b.name),
      );
    if (state.order === "stars")
      list.sort((a, b) => stars(b.top) - stars(a.top));
    $("[data-export]").disabled = !list.length;
    $("[data-export]").onclick = () => exportIndex(list);
    $(".rcNote").hidden = state.order !== "stars";
    const start = state.page * limit,
      end = Math.min(start + limit, list.length),
      pages = Math.ceil(list.length / limit);
    $("[role=status]").textContent = list.length
      ? `${start + 1}–${end} / ${list.length} 个条目`
      : "没有匹配的模型";
    $("[data-reset]").hidden =
      !state.q &&
      !state.type &&
      !state.maker &&
      !state.format &&
      !state.interactive;
    $(".rcGrid").innerHTML =
      list
        .slice(start, end)
        .map(
          (m, i, arr) =>
            (group && arr[i - 1]?.[group] !== m[group]
              ? `<h2>${esc(m[group])} <small>${list.filter((a) => a[group] === m[group]).length}</small></h2>`
              : "") + card(m, I),
        )
        .join("") || "<p>可以减少筛选条件，或试试型号缩写。</p>";
    $(".rcPager").innerHTML =
      pages > 1
        ? `<button data-prev ${state.page === 0 ? "disabled" : ""}>${I("ChevronLeft", 18)} 上一页</button><select aria-label="页码">${Array.from({ length: pages }, (_, i) => `<option value="${i}" ${i === state.page ? "selected" : ""}>${i + 1} / ${pages}</option>`).join("")}</select><button data-next ${end === list.length ? "disabled" : ""}>下一页 ${I("ChevronRight", 18)}</button>`
        : "";
    if (pages > 1) {
      function go(p) {
        state.page = p;
        render();
        $(".rcFilters").scrollIntoView({ block: "start" });
      }
      $("[data-prev]").onclick = () => go(state.page - 1);
      $("[data-next]").onclick = () => go(state.page + 1);
      $(".rcPager select").onchange = (e) => go(Number(e.target.value));
    }
    previews(root);
  }
  $(".rcToggle input").onchange = (e) => {
    state.interactive = e.target.checked;
    state.page = 0;
    render();
  };
  $(".rcFilters input").oninput = (e) => {
    state.q = e.target.value;
    state.page = 0;
    render();
  };
  for (const el of root.querySelectorAll("select[name]"))
    el.onchange = () => {
      state[el.name] = el.value;
      state.page = 0;
      render();
    };
  $("[data-reset]").onclick = () => {
    state = { ...initial };
    directory(root, I);
  };
  $(".rcGrid").onclick = () => {
    restore = window.scrollY;
  };
  render();
  if (restore) {
    window.scrollTo(0, restore);
    restore = 0;
  }
}

// A minimal skeleton for teaching. Meshes, inertial data and actuator coupling
// remain in the linked upstream file.
function skeleton(m, tree) {
  const attr = (v) => esc(Array.isArray(v) ? v.join(" ") : v);
  return `<robot name="${attr(m.maker + " " + m.name)}">
<link name="${attr(tree.root)}"/>
${tree.joints
  .map(
    ([
      parent,
      child,
      name,
      k,
      xyz,
      rpy,
      axis,
      lo,
      hi,
    ]) => `<link name="${attr(child)}"/>
<joint name="${attr(name)}" type="${{ F: "fixed", P: "prismatic", R: "revolute", C: "continuous" }[k]}">
 <parent link="${attr(tree.joints[parent]?.[1] ?? tree.root)}"/><child link="${attr(child)}"/>
 <origin xyz="${attr(xyz)}" rpy="${attr(rpy)}"/>
 ${axis ? `<axis xyz="${attr(axis)}"/>` : ""}${lo != null ? `<limit lower="${lo}" upper="${hi}"/>` : ""}
</joint>`,
  )
  .join("\n")}
</robot>`;
}
const tips = {
  URDF: "ROS · 网格资源需从同一版本的包中获取。",
  MJCF: "MuJoCo · 保留 XML 引用和 assets 的相对路径。",
  Xacro: "ROS · 先安装依赖包并用 xacro 展开为 URDF。",
  SDF: "Gazebo · 同时获取 model.config 和引用的模型资源。",
  PROTO: "Webots · 保留外部 PROTO 和纹理引用。",
  USD: "OpenUSD · 下载对应目录中的所有引用层和几何资源。",
};
function source(file) {
  const [repo, path, fmt] = file,
    { blob, raw, sha } = urls(file);
  return `<article><div><strong>${fmt}</strong> ${link("https://github.com/" + repo + "/tree/" + sha, esc(repo))} <small>${sha.slice(0, 7)}　★ ${n(stars(repo))}</small></div>
 <p>${link(blob, esc(path))}</p><div><span>${tips[fmt]}</span>${link(raw, "原文件")}</div></article>`;
}
function detail(root, m, I) {
  document.title = m.maker + " " + m.name + " · 机器人图鉴 · RoboVellum";
  const tree = trees[m.id];
  const movable =
    tree?.joints.flatMap((j, i) => (j[3] !== "F" ? [i] : [])) || [];
  const file = tree ? m.files[tree.file] : m.files[0];
  const meta = tree
    ? [
        [tree.joints.length + 1, "连杆"],
        [movable.length, "非固定关节"],
        [tree.meshes, "外观网格引用"],
        [tree.collisions, "碰撞几何"],
        [tree.inertials, "惯性定义"],
        [tree.mimic, "联动定义"],
      ]
    : [
        [m.files.length, "模型文件"],
        [new Set(m.files.map((f) => f[0])).size, "来源仓库"],
      ];
  root.innerHTML = `<a class="rcBack" href="#/robots">${I("ArrowLeft", 17)} 机器人图鉴</a>
 <div class="rcHead"><div><div class="eyeline">${esc(m.maker)}　/　${m.type}</div><h1>${esc(m.name)}</h1></div>
 <div class="rcLinks">${m.url ? link(m.url, "项目页面") : ""}${m.image ? link(urls(m.image).blob, "图片来源") : ""}</div></div>
 <div class="rcDetail">
 <div class="rcStage">
 ${
   tree
     ? `<canvas class="rcOrbit" aria-label="旋转查看 URDF 运动链" width="960" height="720"></canvas><div class="rcCaption">运动链示意 · 拖动旋转，滚轮缩放</div>
 <div class="rcControls"><select aria-label="选择关节" ${movable.length ? "" : "disabled"}>${movable.length ? movable.map((i) => `<option value="${i}">${esc(tree.joints[i][2])}</option>`).join("") : "<option>全部固定</option>"}</select>
 <button aria-label="复位" title="复位">${I("RotateCcw", 17)}</button><input aria-label="关节位移" type="range" step="any" ${movable.length ? "" : "disabled"}><output></output></div>`
     : visual(m, I)
 }
 </div>
 <div class="rcInfo">
 ${tree && m.image ? visual(m, I) : ""}
 <h2>${tree ? "URDF 结构" : "模型资源"}</h2>
 <div class="rcStats">${meta.map(([v, k]) => `<div><b>${v}</b>${k}</div>`).join("")}</div>
 <p>${link(urls(file).blob, esc(file[1].split("/").pop()))}</p>
 ${tree ? `<button class="rcLink" data-work>${I("Box", 17)} 在三维工作台打开运动链 ${I("ArrowRight", 16)}</button><p>选择基座和末端导入单条链，最多 24 个关节。忽略网格与联动。缺失或超大限位采用示意范围。</p>` : `<p>此条目未生成可交互的关节树。请从下方选择源文件，并使用对应仿真器查看。</p>`}
 </div></div>
 <div class="rcSources"><h2>模型文件 · ${m.files.length}</h2><p>固定到来源提交版本。Stars 为 ${date} 仓库快照。使用或分发模型前，请核对原项目与各资源的许可。</p>${m.files.map(source).join("")}</div>`;
  previews(root);
  if (tree) {
    const $ = (s) => root.querySelector(s);
    orbit(
      $(".rcOrbit"),
      tree,
      $(".rcControls select"),
      $(".rcControls input"),
      $(".rcControls output"),
      $(".rcControls button"),
    );
    $("[data-work]").onclick = () => sendModel(skeleton(m, tree));
  }
}
export function mount(root, id, I) {
  if (!id) return directory(root, I);
  const m = byId.get(id);
  if (m) return detail(root, m, I);
  root.innerHTML =
    '<a class="rcBack" href="#/robots">找不到此模型，返回机器人图鉴</a>';
}
