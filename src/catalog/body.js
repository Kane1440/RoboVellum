import {
  BufferGeometry,
  BufferAttribute,
  BoxGeometry,
  CylinderGeometry,
  SphereGeometry,
  MeshStandardMaterial,
  Mesh,
  LoadingManager,
  TextureLoader,
  Group,
  DoubleSide,
} from "three";
import { urls } from "./index.js";

const vec = (str, fallback = [0, 0, 0]) => {
  const values =
    str
      ?.trim()
      .split(/[,\s]+/)
      .map(Number) ?? fallback;
  if (values.length !== fallback.length || !values.every(Number.isFinite))
    throw Error("URDF 向量无效");
  return values;
};
const origin = (el) => {
  const o = el.querySelector(":scope > origin");
  return [vec(o?.getAttribute("xyz")), vec(o?.getAttribute("rpy"))];
};
const attr = (el, key) => el?.getAttribute(key);
const num = (el, key, f = 0) => {
  const v = Number(attr(el, key) ?? f);
  if (!Number.isFinite(v)) throw Error("URDF 数值无效");
  return v;
};
export function parseBody(text, mars = false) {
  if (!text || text.length > 5e6 || /<!DOCTYPE|<!ENTITY/i.test(text))
    throw Error("需要展开后的 URDF，不支持 DTD");
  const xml = new DOMParser().parseFromString(text, "application/xml"),
    robot = xml.documentElement;
  if (robot.tagName !== "robot" || xml.querySelector("parsererror"))
    throw Error("URDF 解析失败");
  const all = (tag) => [...robot.children].filter((c) => c.tagName === tag);
  const colors = new Map(),
    links = new Map(),
    edges = new Map(),
    children = new Set(),
    joints = [],
    mimics = [],
    visuals = [];
  const rgba = (m) => {
    const s = attr(m?.querySelector("color"), "rgba");
    return s ? vec(s, [1, 1, 1, 1]) : colors.get(attr(m, "name"));
  };
  for (const m of all("material")) colors.set(attr(m, "name"), rgba(m));
  let meshIndex = 0;
  for (const link of all("link")) {
    const name = attr(link, "name");
    if (!name || links.has(name) || links.size >= 1024)
      throw Error("连杆名称重复或数量超限");
    links.set(name, link);
    for (const el of link.querySelectorAll(":scope > visual")) {
      const g = el.querySelector("geometry")?.firstElementChild;
      if (!g) continue;
      const v = {
        link: name,
        kind: g.tagName,
        origin: origin(el),
        color: rgba(el.querySelector("material")),
      };
      if (v.kind === "mesh")
        Object.assign(v, {
          uri: attr(g, "filename") || "",
          index: meshIndex++,
          scale: vec(attr(g, "scale"), [1, 1, 1]),
        });
      if (v.kind === "box") v.size = vec(attr(g, "size"));
      if (v.kind === "cylinder" || v.kind === "sphere") {
        v.radius = num(g, "radius");
        v.length = num(g, "length");
      }
      visuals.push(v);
    }
  }
  for (const el of all("joint")) {
    const child = attr(el.querySelector("child"), "link"),
      parent = attr(el.querySelector("parent"), "link");
    if (!links.has(child) || !links.has(parent) || children.has(child))
      throw Error("关节父子连杆无效");
    children.add(child);
    if (!edges.has(parent)) edges.set(parent, []);
    edges.get(parent).push({ el, child });
  }
  const roots = [...links.keys()].filter((l) => !children.has(l));
  if (roots.length !== 1) throw Error("模型需要唯一的根连杆");
  const queue = [[roots[0], -1]],
    names = new Map(),
    locked = [];
  for (const [parent, index] of queue) {
    for (const { el, child } of edges.get(parent) || []) {
      const type =
          attr(el, "type") ||
          (mars && attr(el, "name") === "MHS_NAVCAM" ? "fixed" : ""),
        kind = {
          revolute: "R",
          continuous: "C",
          fixed: "F",
          prismatic: "P",
          floating: "F",
          planar: "F",
        }[type];
      const name = attr(el, "name");
      if (!kind || !name || names.has(name)) throw Error("关节定义无效或重名");
      if (type === "floating" || type === "planar") locked.push(name);
      const row = [index, child, name, kind, ...origin(el)];
      if (kind !== "F") {
        const axis = vec(attr(el.querySelector("axis"), "xyz"), [1, 0, 0]);
        if (!Math.hypot(...axis)) throw Error("无效关节轴");
        row.push(axis);
        const limit = el.querySelector("limit");
        if (
          kind !== "C" &&
          limit?.hasAttribute("lower") &&
          limit.hasAttribute("upper")
        ) {
          const lo = num(limit, "lower"),
            hi = num(limit, "upper");
          if (
            lo <= hi &&
            Math.max(Math.abs(lo), Math.abs(hi)) *
              (kind === "P" ? 1000 : 180 / Math.PI) <=
              1e6
          )
            row.push(lo, hi);
        }
        const mimic = el.querySelector("mimic");
        if (mimic)
          mimics.push([
            joints.length,
            attr(mimic, "joint"),
            num(mimic, "multiplier", 1),
            num(mimic, "offset"),
          ]);
      }
      names.set(name, joints.length);
      queue.push([child, joints.length]);
      joints.push(row);
    }
  }
  if (queue.length !== links.size) throw Error("关节树存在断开或闭环");
  const dependencies = new Map(
    mimics.map(([i, target, k, b]) => [i, [names.get(target), k, b]]),
  );
  const ordered = [],
    seen = new Set();
  function visit(i) {
    if (!dependencies.has(i)) return;
    if (seen.has(i)) throw Error("关节联动存在闭环");
    seen.add(i);
    const [p, k, b] = dependencies.get(i);
    if (p == null) throw Error("联动关节不存在");
    visit(p);
    ordered.push([i, p, k, b]);
    dependencies.delete(i);
  }
  for (const [i] of mimics) visit(i);
  return {
    root: roots[0],
    zDown: mars,
    name: attr(robot, "name"),
    joints,
    visuals,
    mimics: ordered,
    locked,
  };
}

async function get(url, signal) {
  const r = await fetch(url, {
    signal: AbortSignal.any([signal, AbortSignal.timeout(40000)]),
    credentials: "omit",
    referrerPolicy: "no-referrer",
  });
  if (!r.ok) throw Error("资源请求失败 " + r.status);
  return r;
}
const decoder = new TextDecoder();
async function g1(signal) {
  const response = await get("./assets/g1-v1.bin", signal);
  const buf = await new Response(
    response.body.pipeThrough(new DecompressionStream("gzip")),
  ).arrayBuffer();
  const nums = new Uint32Array(buf),
    len = nums[0];
  const tree = parseBody(decoder.decode(new Uint8Array(buf, 4, len)));
  let off = 1 + Math.ceil(len / 4);
  for (const v of tree.visuals) {
    if (v.kind !== "mesh") continue;
    const n = nums[off++],
      count = nums[off++];
    const positions = new Float32Array(buf, off * 4, n * 3);
    off += n * 3;
    const indices = new Uint32Array(buf, off * 4, count);
    off += count;
    v.packed = { positions, indices };
  }
  return tree;
}
export async function readBody(m, index, signal, local) {
  if (local) return parseBody(local.xml);
  if (
    m.id === "unitreeg1" &&
    index === 0 &&
    typeof DecompressionStream !== "undefined"
  ) {
    try {
      return await g1(signal);
    } catch (e) {
      if (signal.aborted) throw e;
    }
  }
  if (location.protocol === "file:") throw Error("离线模式");
  return parseBody(
    await (await get(urls(m.files[index]).raw, signal)).text(),
    m.files[index][0] === "nasa-jpl/m2020-urdf-models",
  );
}
function primitive(v) {
  if (v.kind === "box") return new BoxGeometry(...v.size);
  if (v.kind === "sphere") return new SphereGeometry(v.radius, 28, 18);
  if (v.kind === "cylinder")
    return new CylinderGeometry(v.radius, v.radius, v.length, 36).rotateX(
      Math.PI / 2,
    );
  if (v.packed) {
    const geo = new BufferGeometry();
    geo.setAttribute("position", new BufferAttribute(v.packed.positions, 3));
    geo.setIndex(new BufferAttribute(v.packed.indices, 1));
    geo.computeVertexNormals();
    return geo;
  }
}
function material(rgba) {
  const [r, g, b, a] = rgba || [0.7, 0.76, 0.83, 1];
  const mat = new MeshStandardMaterial({
    roughness: 0.48,
    metalness: 0.23,
    side: DoubleSide,
    opacity: a,
    transparent: a < 1,
  });
  mat.color.setRGB(r, g, b).convertSRGBToLinear();
  return mat;
}
function resource(m, index, v, local, resolved) {
  if (local) {
    const name = v.uri.split("/").pop().toLowerCase();
    const candidates = local.files.filter((f) => f.name.toLowerCase() === name);
    if (candidates.length === 1) return candidates[0];
    const exact = candidates.filter((f) =>
      f.webkitRelativePath?.endsWith(v.uri.replace(/^package:\/\//, "")),
    );
    if (exact.length === 1) return exact[0];
    throw Error("本地网格缺失或重名");
  }
  if (resolved?.paths) {
    const path = resolved.paths[v.index];
    if (!path) throw Error("外部清单缺少网格");
    return urls([resolved.repo, path, "URDF", resolved.commit]).raw;
  }
  const file = m.files[index],
    base = urls(file).raw;
  const ref =
    resolved?.[v.index] ?? v.uri.replace(/^package:\/\/[^/]+\//, "../");
  const u = new URL(ref.split("/").map(encodeURIComponent).join("/"), base);
  if (!u.href.startsWith(base.split("/").slice(0, 6).join("/") + "/"))
    throw Error("非法资源路径");
  return u.href;
}
// The rover's links share one texture. Decode it once per model, including on mobile.
async function texture(url, signal) {
  const blob = URL.createObjectURL(await (await get(url, signal)).blob());
  try {
    return await new TextureLoader().loadAsync(blob);
  } finally {
    URL.revokeObjectURL(blob);
  }
}

async function decode(src, signal, textures) {
  const data = await (
    typeof src === "string" ? await get(src, signal) : src
  ).arrayBuffer();
  const name = typeof src === "string" ? src : src.name;
  const ext = name.split(".").pop().toLowerCase();
  if (ext === "stl") {
    const { STLLoader } = await import("three/addons/loaders/STLLoader.js");
    return new STLLoader().parse(data);
  }
  // A model cannot initiate arbitrary network requests through material paths.
  const manager = new LoadingManager();
  manager.setURLModifier((url) =>
    /^(data:image\/|blob:)/.test(url)
      ? url
      : "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwAOw==",
  );
  if (ext === "dae") {
    const { ColladaLoader } =
      await import("three/addons/loaders/ColladaLoader.js");
    const scene = new ColladaLoader(manager).parse(
      decoder.decode(data),
      "",
    ).scene;
    scene.rotation.set(0, 0, 0);
    return scene;
  }
  if (ext === "obj") {
    const { OBJLoader } = await import("three/addons/loaders/OBJLoader.js");
    return new OBJLoader(manager).parse(decoder.decode(data));
  }
  if (ext === "3ds") {
    const { TDSLoader } = await import("three/addons/loaders/TDSLoader.js");
    return new TDSLoader(manager).parse(data, "");
  }
  if (ext === "gltf" && typeof src === "string") {
    // External references must stay inside this mesh directory. Fetch only the
    // declared binary buffers and images, never arbitrary material URLs.
    const doc = JSON.parse(decoder.decode(data));
    const safe = (uri) => {
      if (!/^(?:[\w-]+\/)*[\w.-]+\.(?:bin|jpg|png|jpeg)$/i.test(uri))
        throw Error("非法 glTF 资源路径");
      return new URL(uri, src).href;
    };
    const blobs = new Map();
    try {
      for (const { uri } of doc.buffers || []) {
        const response = await get(safe(uri), signal);
        blobs.set(uri, URL.createObjectURL(await response.blob()));
      }
      manager.setURLModifier((url) => {
        if (!blobs.has(url)) throw Error("未知 glTF 缓冲区");
        return blobs.get(url);
      });
      manager.addHandler(/\.(?:jpg|png|jpeg)$/i, {
        load(uri, done, progress, fail) {
          const url = safe(uri);
          if (!textures.has(url)) textures.set(url, texture(url, signal));
          textures.get(url).then(done, fail);
        },
      });
      const { GLTFLoader } = await import("three/addons/loaders/GLTFLoader.js");
      return (await new GLTFLoader(manager).parseAsync(doc, "")).scene;
    } finally {
      for (const url of blobs.values()) URL.revokeObjectURL(url);
    }
  }
  if (ext === "glb") {
    const { GLTFLoader } = await import("three/addons/loaders/GLTFLoader.js");
    return (await new GLTFLoader(manager).parseAsync(data, "")).scene;
  }
  throw Error("未知网格格式");
}
export function dispose(root) {
  root.traverse((obj) => {
    obj.geometry?.dispose();
    for (const mat of [obj.material].flat())
      if (mat) {
        for (const texture of Object.values(mat))
          if (texture?.isTexture) texture.dispose();
        mat.dispose();
      }
  });
}
export async function populate(tree, m, index, local, signal, add, status) {
  const cache = new Map(),
    textures = new Map(),
    todo = [...tree.visuals],
    missing = [];
  let loaded = 0,
    resolved;
  if (!local && todo.some((v) => v.kind === "mesh" && !v.packed)) {
    try {
      const { default: paths } = await import("./meshPaths.json");
      resolved = paths[m.id]?.[index];
    } catch {
      /* The literal relative path can still work. */
    }
  }
  async function worker() {
    while (todo.length && !signal.aborted) {
      const v = todo.shift();
      try {
        let shape = primitive(v);
        if (!shape) {
          const src = resource(m, index, v, local, resolved);
          if (!cache.has(src)) cache.set(src, decode(src, signal, textures));
          shape = await cache.get(src);
        }
        const mesh = shape.isBufferGeometry
          ? new Mesh(shape, material(v.color))
          : shape.clone();
        if (!shape.isBufferGeometry) {
          let count = 0;
          mesh.traverse((o) => {
            if (o.isMesh) {
              count++;
              if (v.color || /\.obj$/i.test(v.uri))
                o.material = material(v.color);
            }
          });
          if (!count) throw Error("网格为空");
        }
        if (signal.aborted) {
          dispose(mesh);
          return;
        }
        const group = new Group();
        group.add(mesh);
        group.position.fromArray(v.origin[0]);
        group.rotation.set(...v.origin[1], "ZYX");
        if (v.scale) group.scale.fromArray(v.scale);
        add(v.link, group);
        loaded++;
      } catch (e) {
        if (signal.aborted) return;
        missing.push(v.uri || v.kind);
      }
      status(loaded, missing);
    }
  }
  await Promise.all(Array.from({ length: 5 }, worker));
}
