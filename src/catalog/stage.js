import { probe } from "./probe.js";
import * as T from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { frames } from "./preview.js";
import { dispose } from "./body.js";

export function studio(canvas, tree, choose, compact = false) {
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
  });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = !compact;
  renderer.shadowMap.type = T.PCFShadowMap;
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(31, 1, 0.001, 100);
  camera.up.set(0, 0, 1);
  camera.position.set(3, -2, 1);
  const controls = new OrbitControls(camera, canvas);
  controls.enabled = !compact;
  controls.maxPolarAngle = Math.PI * 0.97;
  const robot = new T.Group(),
    rig = new T.Group(),
    floor = new T.Group();
  const joints = [new T.Group(), ...tree.joints.map(() => new T.Group())];
  const links = new Map([
    [tree.root, joints[0]],
    ...tree.joints.map((j, i) => [j[1], joints[i + 1]]),
  ]);
  for (const [i, g] of joints.entries()) {
    g.userData.link = i - 1;
    g.matrixAutoUpdate = false;
    robot.add(g);
  }
  scene.add(robot, rig, floor);
  const hemi = new T.HemisphereLight(0xf0f6ff, 0xb4c8ec, 1.65);
  hemi.position.set(0, 0, 1);
  const key = new T.DirectionalLight(0xfff8ec, 2.25),
    rim = new T.DirectionalLight(0xb5d6ff, 3.2),
    fill = new T.DirectionalLight(0xe0efff, 1);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  scene.add(hemi, key, key.target, rim, rim.target, fill, fill.target);
  const plane = new T.Mesh(
    new T.PlaneGeometry(14, 14),
    new T.ShadowMaterial({ opacity: 0.43 }),
  );
  plane.receiveShadow = true;
  const grid = new T.GridHelper(14, 70, 0x6388a9, 0x54708c);
  grid.rotation.x = Math.PI / 2;
  grid.material.transparent = true;
  grid.material.opacity = 0.22;
  grid.material.depthWrite = false;
  const ring = new T.Mesh(
    new T.RingGeometry(0.42, 0.423, 96),
    new T.MeshBasicMaterial({
      color: 0x54cbb7,
      opacity: 0.46,
      transparent: true,
      side: T.DoubleSide,
    }),
  );
  floor.add(plane, grid, ring);
  const bone = new T.CylinderGeometry(1, 1, 1, 10),
    dot = new T.SphereGeometry(1, 14, 10);
  const blue = new T.MeshStandardMaterial({ color: 0x91b8dc }),
    mint = new T.MeshStandardMaterial({ color: 0x47ccbb });
  const markers = tree.joints.map(() => {
    const a = new T.Mesh(bone, blue),
      b = new T.Mesh(dot, mint);
    rig.add(a, b);
    return [a, b];
  });
  const pin = new T.Mesh(
    dot,
    new T.MeshBasicMaterial({
      color: 0xff7c37,
      depthTest: false,
      transparent: true,
      opacity: 0.87,
    }),
  );
  pin.renderOrder = 10;
  scene.add(pin);
  const scope = compact ? null : probe(scene, tree, joints, robot);
  let readout, onProject;
  const shells = new Map();
  const glass = new T.MeshBasicMaterial({
    color: 0x78c8ff,
    transparent: true,
    opacity: 0.14,
    depthWrite: false,
    side: T.DoubleSide,
  });
  const Y = new T.Vector3(0, 1, 0);
  const center = new T.Vector3();
  let size = 1,
    selected = -1,
    queued = 0,
    ready = false,
    grounded = false;
  const render = () => {
    queued = 0;
    renderer.render(scene, camera);
    if (onProject && selected >= 0)
      onProject(pin.position.clone().project(camera));
  };
  const paint = () => {
    if (!queued) queued = requestAnimationFrame(render);
  };
  controls.addEventListener("change", paint);
  function mark() {
    const measurement = scope?.move(selected, size);
    readout?.(measurement);
    pin.visible = selected >= 0;
    if (pin.visible)
      pin.position
        .setFromMatrixPosition(joints[selected + 1].matrix)
        .add(robot.position);
    pin.scale.setScalar(size * 0.014);
  }
  function align() {
    // Contact height follows the lowest visual for articulated leg poses only.
    if (!grounded) return;
    robot.position.z = 0;
    const box = new T.Box3().setFromObject(robot);
    robot.position.z = floor.position.z - box.min.z;
    rig.position.z = robot.position.z;
  }
  function move(values) {
    const transforms = frames(tree, values);
    transforms.forEach((f, i) => {
      const link = joints[i + 1];
      link.matrix.copy(f);
      link.matrixWorldNeedsUpdate = true;
      const [a, b] = markers[i],
        p = new T.Vector3().setFromMatrixPosition(
          joints[tree.joints[i][0] + 1].matrix,
        );
      b.position.setFromMatrixPosition(f);
      const delta = b.position.clone().sub(p);
      a.position.lerpVectors(p, b.position, 0.5);
      a.scale.set(size * 0.007, delta.length(), size * 0.007);
      if (delta.lengthSq())
        a.quaternion.setFromUnitVectors(Y, delta.normalize());
      b.scale.setScalar(size * 0.012);
    });
    align();
    mark();
    paint();
  }
  function view(mode = "iso") {
    const dir = {
      front: [1, 0, 0.035],
      side: [0, -1, 0.035],
      top: [0.001, 0, 1],
      iso: [1, -0.51, 0.2],
    }[mode];
    controls.target.copy(center);
    const distance = (size * 2.43) / Math.min(1, camera.aspect);
    camera.position
      .copy(center)
      .addScaledVector(new T.Vector3(...dir).normalize(), distance);
    controls.minDistance = size * 0.05;
    controls.maxDistance = size * 12;
    camera.near = size * 0.002;
    camera.far = size * 45;
    camera.updateProjectionMatrix();
    controls.update();
    paint();
  }
  function fit(done = false) {
    const box = new T.Box3().setFromObject(robot);
    if (box.isEmpty() || !done)
      for (const node of joints)
        box.expandByPoint(new T.Vector3().setFromMatrixPosition(node.matrix));
    if (box.isEmpty()) return;
    box.getCenter(center);
    const v = box.getSize(new T.Vector3());
    size = Math.max(0.001, v.x, v.y, v.z);
    floor.position.set(center.x, center.y, box.min.z - 0.001 * size);
    floor.scale.setScalar(size);
    grid.position.z = size * 0.0005;
    ring.position.z = size * 0.0008;
    for (const [l, dir] of [
      [key, [3, -2, 5]],
      [rim, [-3, 2, 3]],
      [fill, [1, 4, 1]],
    ]) {
      l.target.position.copy(center);
      l.position.copy(center).addScaledVector(new T.Vector3(...dir), size);
    }
    Object.assign(key.shadow.camera, {
      near: size * 0.01,
      far: size * 12,
      left: -size,
      right: size,
      bottom: -size,
      top: size,
    });
    key.shadow.camera.updateProjectionMatrix();
    key.shadow.normalBias = 0.0015 * size;
    key.shadow.bias = -0.00025;
    grounded =
      done &&
      !robot.children.every((g) => !g.children.length) &&
      tree.joints.some((j) => /ankle|calf|knee/i.test(j[2]));
    ready = done;
    view();
  }
  function resize() {
    const w = Math.max(1, canvas.clientWidth),
      h = Math.max(1, canvas.clientHeight);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    if (ready) view();
    else paint();
  }
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  resize();
  let down;
  canvas.onpointerdown = (e) => (down = [e.clientX, e.clientY]);
  canvas.onpointerup = (e) => {
    if (!down || Math.hypot(down[0] - e.clientX, down[1] - e.clientY) > 4)
      return;
    const rect = canvas.getBoundingClientRect(),
      ray = new T.Raycaster();
    ray.setFromCamera(
      new T.Vector2(
        ((e.clientX - rect.left) * 2) / rect.width - 1,
        1 - ((e.clientY - rect.top) * 2) / rect.height,
      ),
      camera,
    );
    const intersection = ray.intersectObject(robot, true)[0];
    let hit = intersection?.object;
    while (hit && hit.userData.link == null) hit = hit.parent;
    if (hit && hit.userData.link >= 0) {
      const link = hit.userData.link;
      choose(link, {
        link,
        local: hit.worldToLocal(intersection.point.clone()),
      });
    } else if (!hit) choose(-1);
  };
  return {
    move,
    fit,
    view,
    add(name, obj) {
      obj.traverse((o) => {
        if (o.isMesh) o.castShadow = o.receiveShadow = true;
      });
      links.get(name).add(obj);
      paint();
    },
    trace(poses, solve, selection, show) {
      readout = show;
      if (poses && !selection) {
        selection = scope.automatic(poses);
      }
      scope.sample(poses, solve, selection, size);
      mark();
      paint();
    },
    xray(enabled) {
      if (enabled) {
        robot.traverse((o) => {
          if (!o.isMesh || shells.has(o)) return;
          shells.set(o, o.material);
          o.material = glass;
        });
      } else {
        for (const [o, m] of shells) o.material = m;
        shells.clear();
      }
      paint();
    },
    project(callback) {
      onProject = callback;
    },
    select(i) {
      selected = i;
      mark();
      paint();
    },
    toggle(layer, on) {
      ({ rig, robot, floor })[layer].visible = on;
      paint();
    },
    destroy() {
      this.xray(false);
      glass.dispose();
      observer.disconnect();
      canvas.onpointerup = canvas.onpointerdown = null;
      controls.dispose();
      cancelAnimationFrame(queued);
      dispose(scene);
      key.shadow.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}
