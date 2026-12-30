import { Euler, Matrix4, Vector3 } from "three";

const identity = new Matrix4();
const point = (matrix) => new Vector3().setFromMatrixPosition(matrix);
const zAxis = new Vector3(0, 0, 1);

// URDF uses fixed-axis roll, pitch, yaw followed by motion about the local axis.
export function frames(tree, values = []) {
  const frames = [];
  for (const [i, [parent, , , , xyz, rpy, axis]] of tree.joints.entries()) {
    const frame = new Matrix4()
      .makeRotationFromEuler(new Euler(...rpy, "ZYX"))
      .setPosition(...xyz);
    const q = values[i] || 0;
    if (q && axis) {
      const v = new Vector3(...axis).normalize();
      frame.multiply(
        tree.joints[i][3] === "P"
          ? new Matrix4().makeTranslation(v.multiplyScalar(q))
          : new Matrix4().makeRotationAxis(v, q),
      );
    }
    frames.push(frame.premultiply(frames[parent] || identity));
  }
  return frames;
}

export function draw(canvas, tree, view = {}) {
  const { yaw = -0.92, pitch = 0.32, zoom = 1, joint = -1, values } = view;
  const matrices = frames(tree, values);
  const points = [new Vector3(), ...matrices.map(point)];
  const bounds = (axis) => {
    const list = points.map((p) => p[axis]);
    return (Math.min(...list) + Math.max(...list)) / 2;
  };
  const center = new Vector3(bounds("x"), bounds("y"), bounds("z"));
  const radius = Math.max(0.00001, ...points.map((p) => p.distanceTo(center)));
  const { width: w, height: h } = canvas,
    ctx = canvas.getContext("2d");
  const scale = (0.42 * Math.min(w, h) * zoom) / radius;
  const cam = new Vector3(
    Math.cos(yaw) * Math.cos(pitch),
    Math.sin(yaw) * Math.cos(pitch),
    Math.sin(pitch),
  );
  const right = new Vector3().crossVectors(zAxis, cam).normalize();
  const up = new Vector3().crossVectors(cam, right);
  function project(p) {
    const v = p.clone().sub(center);
    return [
      w / 2 + v.dot(right) * scale,
      h / 2 - v.dot(up) * scale,
      v.dot(cam),
    ];
  }
  const projected = points.map(project);
  ctx.clearRect(0, 0, w, h);
  ctx.lineCap = "round";
  const unit = Math.max(2, h / (points.length > 24 ? 76 : 53));
  function line(a, b, color, width) {
    ctx.beginPath();
    ctx.moveTo(...a.slice(0, 2));
    ctx.lineTo(...b.slice(0, 2));
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke();
  }
  function circle(p, r, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(p[0], p[1], r, 0, Math.PI * 2);
    ctx.fill();
  }
  const links = tree.joints.map(([parent, , , kind], i) => ({
    a: projected[parent + 1],
    b: projected[i + 1],
    kind,
    i,
  }));
  links.sort((p, q) => p.a[2] + p.b[2] - q.a[2] - q.b[2]);
  for (const { a, b, kind, i } of links) {
    const active = i === joint;
    line(a, b, "#0a1826", 2.65 * unit);
    line(a, b, active ? "#ff833f" : "#7295b2", 1.85 * unit);
    line(a, b, active ? "#ffd2af" : "#d1e7f6", 0.9 * unit);
    const size = kind === "F" ? unit : 1.7 * unit;
    circle(b, size, "#152537");
    circle(b, size * 0.78, kind === "F" ? "#87a4bd" : "#57d7cb");
    circle(b, size * 0.38, "#142337");
  }
  if (joint >= 0) {
    const tip = points[joint + 1],
      pos = project(tip);
    const axis = new Vector3(...tree.joints[joint][6]).transformDirection(
      matrices[joint],
    );
    line(
      project(tip.clone().addScaledVector(axis, -radius * 0.19)),
      project(tip.clone().addScaledVector(axis, radius * 0.19)),
      "#ff883e",
      unit * 0.55,
    );
    circle(pos, unit * 2, "#ff8237");
    circle(pos, unit, "#fff5d6");
  }
}
export function orbit(canvas, tree, select, slider, output, reset) {
  const defaults = () =>
    tree.joints.map(([, , , , , , , low, high]) =>
      Math.min(high ?? Infinity, Math.max(low ?? -Infinity, 0)),
    );
  const view = { values: defaults(), joint: -1 };
  let start;
  const paint = () => draw(canvas, tree, view);
  canvas.onpointerdown = (e) => {
    canvas.setPointerCapture(e.pointerId);
    start = [e.clientX, e.clientY, view.yaw ?? -0.92, view.pitch ?? 0.32];
  };
  canvas.onpointermove = (e) => {
    if (!start || !canvas.hasPointerCapture(e.pointerId)) return;
    view.yaw = start[2] - (e.clientX - start[0]) * 0.012;
    view.pitch = Math.min(
      1.53,
      Math.max(-1.53, start[3] + (e.clientY - start[1]) * 0.012),
    );
    paint();
  };
  canvas.onlostpointercapture = () => (start = null);
  canvas.onwheel = (e) => {
    e.preventDefault();
    view.zoom = Math.min(
      4,
      Math.max(0.5, (view.zoom || 1) * Math.exp(-e.deltaY * 0.001)),
    );
    paint();
  };
  function change() {
    if (select.disabled) return paint();
    const i = (view.joint = Number(select.value));
    const [, , , kind, , , , low, high] = tree.joints[i];
    const prismatic = kind === "P",
      factor = prismatic ? 1000 : 180 / Math.PI;
    slider.min = (low ?? (prismatic ? -0.1 : -Math.PI)) * factor;
    slider.max = (high ?? (prismatic ? 0.1 : Math.PI)) * factor;
    slider.value = (view.values[i] || 0) * factor;
    slider.oninput = () => {
      view.values[i] = slider.valueAsNumber / factor;
      output.textContent =
        slider.valueAsNumber.toFixed(1) + (prismatic ? " mm" : "°");
      paint();
    };
    slider.oninput();
  }
  select.onchange = change;
  reset.onclick = () => {
    view.values = defaults();
    view.yaw = view.pitch = view.zoom = undefined;
    change();
  };
  change();
}
