import * as T from "three";
import { frames } from "./preview.js";
import { interpolate } from "./motion.js";

// Store the picked point in link coordinates so both rotation and translation
// contribute to its path. The studio's ground offset is display-only.
export function tracePoints(tree, poses, solve, link, local) {
  const count = Math.min(300, (poses.length - 1) * 18);
  const points = [];
  let length = 0;
  for (let k = 0; k <= count; k++) {
    const q = solve(interpolate(poses, (k * (poses.length - 1)) / count));
    const p = local.clone().applyMatrix4(frames(tree, q)[link]);
    if (k) length += p.distanceTo(points[k - 1]);
    points.push(p);
  }
  return { points, length };
}

export function probe(scene, tree, joints, robot) {
  const overlay = new T.Group();
  const line = new T.Mesh(
    new T.BufferGeometry(),
    new T.MeshBasicMaterial({
      transparent: true,
      depthTest: false,
      depthWrite: false,
      opacity: 0.85,
      vertexColors: true,
    }),
  );
  const target = new T.Mesh(
    new T.SphereGeometry(1, 18, 12),
    new T.MeshBasicMaterial({
      color: 0x78fff2,
      transparent: true,
      depthTest: false,
    }),
  );
  const axis = new T.Group();
  const amber = new T.MeshBasicMaterial({
    color: 0xff8a42,
    transparent: true,
    opacity: 0.91,
    depthTest: false,
  });
  const ring = new T.Mesh(new T.TorusGeometry(0.72, 0.028, 8, 68), amber);
  const shaft = new T.Mesh(new T.CylinderGeometry(0.025, 0.025, 2, 12), amber);
  const tip = new T.Mesh(new T.ConeGeometry(0.105, 0.22, 12), amber);
  shaft.rotation.x = tip.rotation.x = Math.PI / 2;
  tip.position.z = 1.06;
  axis.add(ring, shaft, tip);
  axis.children.forEach((o) => (o.renderOrder = 9));
  target.renderOrder = 11;
  line.renderOrder = 8;
  overlay.add(line, target, axis);
  scene.add(overlay);
  line.visible = target.visible = axis.visible = false;
  let track = null;
  function sample(poses, solve, selection, size) {
    track = null;
    line.visible = target.visible = false;
    if (!poses) return;
    const { link, local } = selection;
    const { points, length } = tracePoints(tree, poses, solve, link, local);
    track = { link, local, length };
    target.visible = true;
    target.scale.setScalar(size * 0.011);
    if (length > size * 1e-6) {
      const curve = new T.CurvePath();
      for (let i = 1; i < points.length; i++) {
        if (points[i].distanceToSquared(points[i - 1]) > 1e-20)
          curve.add(new T.LineCurve3(points[i - 1], points[i]));
      }
      const segments = points.length * 2;
      const tube = new T.TubeGeometry(curve, segments, size * 0.0034, 6, false);
      const colors = [];
      const a = new T.Color(0x42a6ff),
        b = new T.Color(0x66ffda);
      for (let j = 0; j < tube.attributes.position.count; j++)
        colors.push(
          ...a
            .clone()
            .lerp(b, Math.floor(j / 7) / segments)
            .toArray(),
        );
      tube.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
      line.geometry.dispose();
      line.geometry = tube;
      line.visible = true;
    }
  }
  const z = new T.Vector3(0, 0, 1);
  function move(selected, size) {
    overlay.position.copy(robot.position);
    axis.visible = selected >= 0 && !!tree.joints[selected][6];
    if (axis.visible) {
      const m = joints[selected + 1].matrix;
      axis.position.setFromMatrixPosition(m);
      const v = new T.Vector3(...tree.joints[selected][6]).transformDirection(
        m,
      );
      axis.quaternion.setFromUnitVectors(z, v);
      axis.scale.setScalar(0.078 * size);
      ring.visible = tree.joints[selected][3] !== "P";
    }
    if (!track) return;
    const { link, local, length } = track;
    target.position.copy(local).applyMatrix4(joints[link + 1].matrix);
    const { x, y, z: height } = target.position;
    return {
      name: tree.joints[link][1],
      length,
      xyz: tree.zDown ? [x, -y, -height] : [x, y, height],
    };
  }
  // Pick the moving link with the largest travel when the user hasn't picked one.
  function automatic(poses) {
    const basis = poses.map((q) => frames(tree, q));
    let best = -1,
      link = 0;
    const p = new T.Vector3(),
      prev = new T.Vector3();
    tree.joints.forEach((j, i) => {
      let distance = 0;
      basis.forEach((sample, k) => {
        p.setFromMatrixPosition(sample[i]);
        if (k) distance += prev.distanceTo(p);
        prev.copy(p);
      });
      if (distance > best) {
        best = distance;
        link = i;
      }
    });
    // Pure rotations (e.g. a helicopter rotor) can leave every origin fixed.
    // In that case choose a real off-axis vertex instead of drawing a zero path.
    const local = new T.Vector3();
    if (best < 1e-8) {
      robot.updateWorldMatrix(true, true);
      for (const [i, j] of tree.joints.entries()) {
        if (!poses.some((q) => q[i] !== poses[0][i])) continue;
        const node = joints[i + 1],
          inverse = node.matrixWorld.clone().invert();
        node.traverse((o) => {
          if (!o.isMesh) return;
          const attr = o.geometry.attributes.position;
          const toLocal = inverse.clone().multiply(o.matrixWorld);
          for (
            let n = 0;
            n < attr.count;
            n += Math.max(1, Math.ceil(attr.count / 48))
          ) {
            const vertex = new T.Vector3()
              .fromBufferAttribute(attr, n)
              .applyMatrix4(toLocal);
            let distance = 0;
            basis.forEach((sample, k) => {
              p.copy(vertex).applyMatrix4(sample[i]);
              if (k) distance += prev.distanceTo(p);
              prev.copy(p);
            });
            if (distance > best) {
              best = distance;
              link = i;
              local.copy(vertex);
            }
          }
        });
      }
    }
    return { link, local };
  }
  return { sample, move, automatic };
}
