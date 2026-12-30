import {
  joint,
  validate,
  identity,
  compile,
  angles,
  position,
  rad,
  clamp,
  limit,
} from "./model.js";

const fail = (m) => {
  throw Error(m);
};
const num = (x, label = "参数") => {
  if (
    x === null ||
    x === undefined ||
    String(x).trim() === "" ||
    !Number.isFinite(Number(x))
  )
    fail(label + "需要有效数字。");
  return Number(x);
};
const vec = (s, fallback = [0, 0, 0], k = 1) => {
  if (s == null) return fallback;
  const a = s
    .trim()
    .split(/\s+/)
    .map((x) => num(x) * k);
  if (a.length !== 3) fail("XYZ、RPY 和轴向均需三个分量。");
  return a;
};
const kinds = { revolute: "R", continuous: "R", prismatic: "P", fixed: "F" };
const csvLine = (s) => s.trim().split(s.includes(",") ? /\s*,\s*/ : /\s+/);
const fields = ["theta", "d", "a", "alpha"];
const clean = (s) =>
  s
    .toLowerCase()
    .replace("θ", "theta")
    .replace("α", "alpha")
    .replace(/\(.*?\)|\[.*?\]/g, "");
export function parseDH(
  text,
  { form = "dh", order = fields, mm = 1, deg = 1 } = {},
) {
  const lines = text
    .trim()
    .replace(/，/g, ",")
    .split(/[;\n]/)
    .map((s) =>
      s
        .split("#")[0]
        .replace(/(theta|alpha|θ|α|d|a)\[\w+\]/gi, "$1")
        .replace(/[\[\]]/g, "")
        .trim(),
    )
    .filter(Boolean);
  if (!lines.length) fail("请输入 DH 参数。");
  const head = csvLine(lines[0]).map(clean);
  if (head.some((x) => fields.includes(x))) {
    if (
      !fields.every((x) => head.includes(x)) ||
      head.some(
        (x) =>
          ![
            ...fields,
            "kind",
            "type",
            "min",
            "max",
            "lo",
            "hi",
            "q",
            "name",
          ].includes(x),
      ) ||
      new Set(head).size !== head.length
    )
      fail("表头需要 θ、d、a、α。可追加 type、min、max、q。");
    order = head;
    lines.shift();
  }
  if (!lines.length || lines.length > limit)
    fail("DH 表需包含 1 到 24 行数据。");
  const rows = lines.map((line, i) => {
    const vals = csvLine(line);
    const keys =
      order.length === 4 && vals.length >= 5
        ? [...order, "type", "min", "max", "q"].slice(0, vals.length)
        : order;
    if (keys.length !== vals.length || vals.some((x) => !x))
      fail("DH 第 " + (i + 1) + " 行列数或空值有误。");
    const o = Object.fromEntries(keys.map((k, j) => [k, vals[j]]));
    const kind = (o.type ?? o.kind ?? "R").toUpperCase();
    const j = joint(o.name || "关节 " + (i + 1), kind, form);
    for (const k of fields)
      j[k] =
        num(o[k], "第 " + (i + 1) + " 行 " + k) *
        (k === "a" || k === "d" ? mm : deg);
    const scale = kind === "P" ? mm : deg;
    if (o.min != null || o.lo != null) j.lo = num(o.min ?? o.lo) * scale;
    if (o.max != null || o.hi != null) j.hi = num(o.max ?? o.hi) * scale;
    j.q = o.q == null ? clamp(0, j.lo, j.hi) : num(o.q) * scale;
    return j;
  });
  return validate({
    name: form === "mdh" ? "改进 DH 模型" : "标准 DH 模型",
    tcp: [0, 0, 0],
    rows,
  });
}

export function parseMatrices(text, mm = 1) {
  const vals = text
    .replace(/[\[\];,，]/g, " ")
    .trim()
    .split(/\s+/)
    .map((x) => num(x));
  if (!vals.length || vals.length % 16 || vals.length > 16 * limit)
    fail("请以行优先顺序输入一个或多个 4 × 4 局部变换。");
  const rows = [];
  for (let i = 0; i < vals.length; i += 16) {
    const a = vals.slice(i, i + 16),
      m = identity().set(...a);
    const rot = m.clone().setPosition(0, 0, 0);
    const prod = rot.clone().transpose().multiply(rot);
    if (
      Math.max(
        ...prod.elements.map((v, k) => Math.abs(v - (k % 5 === 0 ? 1 : 0))),
        ...a.slice(12).map((v, k) => Math.abs(v - (k === 3 ? 1 : 0))),
        Math.abs(rot.determinant() - 1),
      ) > 1e-4
    )
      fail(
        "矩阵 " +
          (rows.length + 1) +
          " 不是刚体齐次变换，请检查旋转正交性及末行。",
      );
    rows.push({
      ...joint("变换 " + (rows.length + 1), "F"),
      xyz: position(m).multiplyScalar(mm).toArray(),
      rpy: angles(m),
    });
  }
  return validate({ name: "局部变换序列", tcp: [0, 0, 0], rows });
}

const child = (el, tag) =>
  Array.from(el.children).filter((c) => c.localName === tag);
const attr = (el, tag, k) => child(el, tag)[0]?.getAttribute(k);
const origin = (el) => ({
  xyz: vec(attr(el, "origin", "xyz"), undefined, 1000),
  rpy: vec(attr(el, "origin", "rpy"), undefined, 1 / rad),
});
function visuals(link, colors) {
  const out = [];
  for (const v of child(link, "visual")) {
    const shape = child(v, "geometry")[0]?.firstElementChild;
    if (!shape) continue;
    const mat = child(v, "material")[0];
    const rgba =
      mat &&
      (attr(mat, "color", "rgba") || colors.get(mat.getAttribute("name")));
    const color = rgba
      ?.trim()
      .split(/\s+/)
      .slice(0, 3)
      .map((x) => clamp(num(x), 0, 1));
    const get = (k) => shape.getAttribute(k);
    const value = { ...origin(v), shape: shape.localName, color };
    if (value.shape === "mesh") {
      value.file = (get("filename") || "").split(/[\\/]/).pop();
      if (!value.file) fail("mesh 需要 filename。");
      value.scale = vec(get("scale"), [1000, 1000, 1000], 1000);
    } else if (value.shape === "box")
      value.size = vec(get("size"), undefined, 1000);
    else if (["sphere", "cylinder"].includes(value.shape)) {
      value.radius = num(get("radius")) * 1000;
      if (value.shape === "cylinder") value.length = num(get("length")) * 1000;
    } else continue;
    out.push(value);
  }
  return out;
}
export function readRobot(text) {
  if (
    !text.trim() ||
    text.length > 4e6 ||
    /<!DOCTYPE|<!ENTITY|xacro:/i.test(text)
  )
    fail("请提供已展开、不含 DTD 的 URDF 文件（小于 4 MB）。");
  const xml = new DOMParser().parseFromString(text, "application/xml"),
    root = xml.documentElement;
  if (xml.querySelector("parsererror") || root.localName !== "robot")
    fail("XML 解析失败，需要 <robot> 根节点。");
  const links = new Map(),
    edges = new Map(),
    parents = new Set(),
    names = new Set(),
    colors = new Map();
  for (const m of child(root, "material"))
    colors.set(m.getAttribute("name"), attr(m, "color", "rgba"));
  for (const l of child(root, "link")) {
    const name = l.getAttribute("name");
    if (!name || links.has(name)) fail("link 缺少名称或重名。");
    links.set(name, l);
  }
  if (links.size < 2 || links.size > 1024) fail("URDF 需要 2 到 1024 个连杆。");
  for (const j of child(root, "joint")) {
    const name = j.getAttribute("name"),
      from = attr(j, "parent", "link"),
      to = attr(j, "child", "link");
    if (
      !name ||
      names.has(name) ||
      !links.has(from) ||
      !links.has(to) ||
      edges.has(to)
    )
      fail("关节名称或父子连接无效：" + (name || "未命名"));
    names.add(name);
    edges.set(to, { from, j, name });
    parents.add(from);
  }
  const bases = [...links.keys()].filter((l) => !edges.has(l));
  if (bases.length !== 1) fail("需要一棵具有唯一根连杆的运动树。");
  const base = bases[0],
    depth = new Map([[base, 0]]);
  for (const name of links.keys()) {
    const path = [];
    let k = name;
    while (!depth.has(k)) {
      if (path.length >= links.size) fail("URDF 中有闭环。");
      path.push(k);
      k = edges.get(k).from;
    }
    let d = depth.get(k);
    while (path.length) depth.set(path.pop(), ++d);
  }
  const tips = [...edges.keys()].sort(
    (a, b) =>
      Number(parents.has(a)) - Number(parents.has(b)) ||
      depth.get(b) - depth.get(a),
  );
  function ancestors(tip) {
    const list = [];
    while (edges.has(tip)) {
      tip = edges.get(tip).from;
      list.push(tip);
    }
    return list.reverse();
  }
  function select(tip = tips[0], start = base) {
    if (!ancestors(tip).includes(start)) fail("请检查基座与末端连杆。");
    if (!edges.has(tip)) fail("末端连杆不存在。");
    const rows = [],
      path = [tip],
      notes = [];
    for (let k = tip; k !== start;) {
      const { j, name, from } = edges.get(k);
      const type = j.getAttribute("type"),
        kind = kinds[type];
      if (!Object.hasOwn(kinds, type) || child(j, "mimic").length)
        fail(
          name +
            " 含不支持的 " +
            (child(j, "mimic").length ? "mimic" : type) +
            " 关节，请选取其上游连杆。",
        );
      const row = { ...joint(name, kind), ...origin(j) };
      if (kind !== "F") {
        row.axis = vec(attr(j, "axis", "xyz"), [1, 0, 0]);
        const scale = kind === "P" ? 1000 : 1 / rad;
        if (type !== "continuous") {
          const lo = attr(j, "limit", "lower"),
            hi = attr(j, "limit", "upper");
          if (lo == null || hi == null)
            notes.push(name + " 缺少限位，采用默认值。");
          if (lo != null) row.lo = num(lo) * scale;
          if (hi != null) row.hi = num(hi) * scale;
        }
      }
      rows.unshift(row);
      path.unshift(from);
      k = from;
    }
    const model = validate({
      name: root.getAttribute("name") || "URDF",
      rows,
      tcp: [0, 0, 0],
    });
    const shapes = path.map((l) => visuals(links.get(l), colors));
    if (rows.length < edges.size) notes.push("只载入所选基座至末端路径。");
    return { model, shapes, notes };
  }
  return { base, tips, ancestors, select };
}

export function parseProject(text) {
  const v = JSON.parse(text);
  if (v?.format !== "RoboVellum/1")
    fail("请选择 RoboVellum 导出的 JSON 工程。");
  // Do not accept HTML, arbitrary visual resources or executable configuration.
  const { name, rows, tcp } = validate(v);
  return {
    name,
    rows: rows.map((j) =>
      Object.fromEntries(Object.keys(joint("")).map((k) => [k, j[k]])),
    ),
    tcp,
  };
}
const fmt = (v) => String(+v.toFixed(10));
export function dhCSV(model) {
  if (
    !model.rows.length ||
    model.rows.some((r) => r.form !== model.rows[0].form || r.form === "xyz")
  )
    fail("需要整条链为同一 DH 约定。混合模型可导出 JSON 或 URDF。");
  return [
    "theta,d,a,alpha,type,min,max,q",
    ...model.rows.map((j) =>
      [j.theta, j.d, j.a, j.alpha, j.kind, j.lo, j.hi, j.q].join(","),
    ),
  ].join("\n");
}
export function urdf(model) {
  if (!model.rows.length) fail("请先装配关节。");
  const lines = [
    '<?xml version="1.0"?>',
    '<robot name="robovellum">',
    '  <link name="base"/>',
  ];
  let parent = "base",
    i = 0;
  const list = (v) => v.map(fmt).join(" ");
  function append(m, kind = "F", axis, j) {
    const name = "link_" + ++i,
      type = { F: "fixed", P: "prismatic", R: "revolute" }[kind];
    const k = kind === "P" ? 0.001 : rad;
    lines.push(
      '  <link name="' + name + '"/>',
      '  <joint name="joint_' + i + '" type="' + type + '">',
      '    <parent link="' + parent + '"/><child link="' + name + '"/>',
      '    <origin xyz="' +
        list(position(m).multiplyScalar(0.001).toArray()) +
        '" rpy="' +
        list(angles(m).map((x) => x * rad)) +
        '"/>',
    );
    if (j && kind !== "F")
      lines.push(
        '    <axis xyz="' + list(axis.toArray()) + '"/>',
        '    <limit lower="' +
          fmt(j.lo * k) +
          '" upper="' +
          fmt(j.hi * k) +
          '" effort="0" velocity="0"/>',
      );
    lines.push("  </joint>");
    parent = name;
  }
  compile(model).steps.forEach(({ before, after, axis, kind }, idx) => {
    append(before, kind, axis, model.rows[idx]);
    if (!after.equals(identity())) append(after);
  });
  if (model.tcp.some(Boolean)) append(identity().makeTranslation(...model.tcp));
  return [...lines, "</robot>"].join("\n");
}
