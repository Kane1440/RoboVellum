import { Quaternion, Vector3 } from "three";

const colors = ["#ff645c", "#5be898", "#5eaeff"];
const basis = [
  new Vector3(1, 0, 0),
  new Vector3(0, 1, 0),
  new Vector3(0, 0, 1),
];
const pair = (x, y) => x.toFixed(2) + " " + y.toFixed(2);
const TAU = 2 * Math.PI;

// Project the 3D manipulator in CSS pixels so it stays easy to grasp at every zoom.
export function mountGizmo(host, cam, controls, cancelFlight, handlers) {
  const svg = host.querySelector(".armGizmo");
  svg.innerHTML = `<defs><radialGradient id="tcpKnob" cx="30%" cy="25%" r="80%"><stop stop-color="#fff1d4"/><stop offset=".38" stop-color="#ffb249"/><stop offset="1" stop-color="#c2490d"/></radialGradient></defs>
 <g class="tcpGrip">
 ${colors
   .map(
     (color, i) => `<g data-grip="ring" data-axis="${i}" style="color:${color}">
 <title>绕 ${"XYZ"[i]} 轴旋转</title><path class="gripHit"/><path class="ringRear"/><path class="ringFront"/></g>`,
   )
   .join("")}
 ${colors
   .map(
     (color, i) => `<g data-grip="axis" data-axis="${i}" style="color:${color}">
 <title>沿 ${"XYZ"[i]} 轴移动</title><path class="gripHit"/><path class="axisLine"/><path class="axisHead"/></g>`,
   )
   .join("")}
 <g data-grip="center"><title>拖动平移 · Shift 拖动自由旋转</title>
 <circle r="15" fill="transparent"/><circle r="10" fill="url(#tcpKnob)" stroke="#fff2ce" stroke-width="1.4"/></g>
 </g>`;
  const grip = svg.querySelector(".tcpGrip");
  const rings = [...svg.querySelectorAll('[data-grip="ring"]')],
    arrows = [...svg.querySelectorAll('[data-grip="axis"]')];
  let frame = null,
    drag = null,
    raf = 0;
  function draw(target, orientation, mode, width, height) {
    if (!target || mode === "off") {
      svg.style.display = "none";
      frame = null;
      return null;
    }
    svg.style.display = "block";
    const ndc = target.clone().project(cam);
    const x = ((ndc.x + 1) * width) / 2,
      y = ((1 - ndc.y) * height) / 2;
    const inv = cam.quaternion.clone().invert();
    const axes = basis.map((v) =>
      mode === "tool" ? v.clone().applyQuaternion(orientation) : v.clone(),
    );
    const projected = axes.map((v) =>
      v
        .clone()
        .applyQuaternion(inv)
        .multiply(new Vector3(1, -1, 1)),
    );
    const radius = Math.min(64, Math.max(38, Math.min(width, height) * 0.14));
    frame = {
      target: target.clone(),
      q: orientation.clone(),
      camera: cam.quaternion.clone(),
      x,
      y,
      radius,
      axes,
      projected,
      scale: (cam.top - cam.bottom) / height / cam.zoom,
    };
    grip.setAttribute("transform", "translate(" + pair(x, y) + ")");
    for (let i = 0; i < 3; i++) {
      const d = projected[i],
        a = projected[(i + 1) % 3],
        b = projected[(i + 2) % 3];
      const ring = rings[i],
        arrow = arrows[i];
      // The semicircle facing away from the camera gets a thinner dashed stroke.
      const split = Math.atan2(-a.z, b.z);
      function arc(start) {
        const seg = [];
        for (let j = 0; j <= 48; j++) {
          const angle = start + (j * TAU) / 96,
            c = radius * Math.cos(angle),
            s = radius * Math.sin(angle);
          seg.push(pair(c * a.x + s * b.x, c * a.y + s * b.y));
        }
        return "M" + seg.join(" L");
      }
      const front = arc(split),
        rear = arc(split + Math.PI);
      ring.children[1].setAttribute("d", front + " " + rear);
      ring.children[2].setAttribute("d", rear);
      ring.children[3].setAttribute("d", front);
      const mag = Math.hypot(d.x, d.y);
      arrow.style.display = mag < 0.14 ? "none" : "";
      if (mag < 0.14) continue;
      const length = (radius + 26) * mag,
        ux = d.x / mag,
        uy = d.y / mag;
      arrow.setAttribute(
        "transform",
        "rotate(" + (Math.atan2(uy, ux) * 180) / Math.PI + ")",
      );
      const shaft = "M11 0 H" + length;
      arrow.children[1].setAttribute("d", shaft);
      arrow.children[2].setAttribute("d", shaft);
      arrow.children[3].setAttribute(
        "d",
        "M" + (length + 5) + " 0 l-15 -6 v12 Z",
      );
    }
    return frame;
  }
  function advance() {
    raf = 0;
    if (!drag || !drag.moved) return;
    const { f, kind, i, dx, dy } = drag;
    const pos = f.target.clone(),
      q = f.q.clone(),
      axis = f.axes[i];
    if (kind === "center") {
      pos.add(
        new Vector3(dx, -dy, 0)
          .applyQuaternion(f.camera)
          .multiplyScalar(f.scale),
      );
    } else if (kind === "axis") {
      const v = f.projected[i];
      pos.addScaledVector(
        axis,
        (f.scale * (dx * v.x + dy * v.y)) / (v.x * v.x + v.y * v.y),
      );
    } else if (kind === "free") {
      const worldAxis = new Vector3(dy, dx, 0)
        .normalize()
        .applyQuaternion(f.camera);
      q.premultiply(
        new Quaternion().setFromAxisAngle(
          worldAxis,
          Math.hypot(dx, dy) / f.radius,
        ),
      );
    } else {
      const a = f.projected[(i + 1) % 3],
        b = f.projected[(i + 2) % 3];
      const det = a.x * b.y - a.y * b.x;
      let angle;
      if (Math.abs(det) > 0.13) {
        // Invert the projected ellipse to recover the actual rotation angle.
        const polar = (x, y) =>
          Math.atan2(a.x * y - a.y * x, x * b.y - y * b.x);
        angle = polar(drag.sx + dx, drag.sy + dy) - polar(drag.sx, drag.sy);
      } else {
        // An edge-on ring degenerates to a line. Use its screen tangent.
        const v = f.projected[i];
        angle = (dx * v.y - dy * v.x) / f.radius;
      }
      q.premultiply(new Quaternion().setFromAxisAngle(axis, angle));
    }
    handlers.move(
      pos.toArray(),
      q.normalize().toArray(),
      kind === "free" || kind === "ring",
    );
  }
  svg.addEventListener("pointerdown", (e) => {
    const node = e.target.closest("[data-grip]");
    if (!node || !frame || drag || e.button !== 0) return;
    e.preventDefault();
    cancelFlight();
    const rect = svg.getBoundingClientRect();
    const kind =
      e.shiftKey && node.dataset.grip === "center" ? "free" : node.dataset.grip;
    drag = {
      node,
      kind,
      id: e.pointerId,
      f: frame,
      i: Number(node.dataset.axis),
      x: e.clientX,
      y: e.clientY,
      sx: e.clientX - rect.left - frame.x,
      sy: e.clientY - rect.top - frame.y,
    };
    svg.setPointerCapture(e.pointerId);
    controls.enabled = false;
    node.classList.add("active");
    host.classList.add("manipulating");
    handlers.start();
  });
  function update(e) {
    if (!drag || e.pointerId !== drag.id) return;
    drag.dx = e.clientX - drag.x;
    drag.dy = e.clientY - drag.y;
    if (Math.hypot(drag.dx, drag.dy) > 1.5) drag.moved = true;
    if (!raf) raf = requestAnimationFrame(advance);
  }
  function finish(e) {
    if (!drag || e.pointerId !== drag.id) return;
    if (e.type === "pointerup") update(e);
    if (raf) {
      cancelAnimationFrame(raf);
      advance();
    }
    drag.node.classList.remove("active");
    host.classList.remove("manipulating");
    drag = null;
    controls.enabled = true;
    handlers.end();
  }
  svg.addEventListener("pointermove", update);
  for (const type of ["pointerup", "pointercancel", "lostpointercapture"])
    svg.addEventListener(type, finish);
  return {
    draw,
    destroy() {
      cancelAnimationFrame(raf);
    },
  };
}
