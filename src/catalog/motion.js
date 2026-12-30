const rad = Math.PI / 180;
const parts = {
  left_arm: "左臂",
  right_arm: "右臂",
  left_leg: "左腿",
  right_leg: "右腿",
  waist: "腰部",
  fl: "左前腿",
  fr: "右前腿",
  rl: "左后腿",
  rr: "右后腿",
};
export function group(name) {
  const k = name.toLowerCase(),
    side = k.startsWith("left_")
      ? "left"
      : k.startsWith("right_")
        ? "right"
        : "";
  if (side && /knee|ankle|hip|leg/.test(k)) return parts[side + "_leg"];
  if (side && /elbow|shoulder|wrist|arm/.test(k)) return parts[side + "_arm"];
  return parts[k.split("_")[0]] || "其他";
}
export function rigging(tree, id) {
  const coupled = new Set(tree.mimics?.map(([i]) => i));
  const limits = tree.joints.map((j) => {
    const span = j[3] === "P" ? 0.1 : Math.PI;
    return [j[7] ?? -span, j[8] ?? span];
  });
  const constrain = (q, i) => Math.min(limits[i][1], Math.max(limits[i][0], q));
  function solve(q) {
    const out = q.map(constrain);
    for (const [i, p, k, b] of tree.mimics || [])
      out[i] = constrain(k * out[p] + b, i);
    return out;
  }
  const axes = tree.joints.flatMap((j, i) =>
    j[3] === "F" || coupled.has(i) ? [] : [i],
  );
  const at = (fn) =>
    solve(tree.joints.map((j, i) => (j[3] === "F" ? 0 : fn(j[2], i))));
  const zero = at(() => 0);
  const motions = {};
  let rest = zero;
  if (
    id === "unitreeg1" &&
    tree.joints.some((j) => j[2] === "right_elbow_joint")
  ) {
    const stand = {
      left_shoulder_roll_joint: 0.2,
      right_shoulder_roll_joint: -0.2,
      left_elbow_joint: 1.15,
      right_elbow_joint: 1.15,
    };
    const pose = (extra) => at((name) => extra[name] ?? stand[name] ?? 0);
    rest = pose({});
    const wave = (angle) =>
      pose({
        right_shoulder_pitch_joint: -0.79,
        right_shoulder_roll_joint: -0.43,
        right_elbow_joint: -1,
        right_shoulder_yaw_joint: angle,
        right_wrist_roll_joint: 0.2,
        right_wrist_yaw_joint: angle * 0.75,
        waist_yaw_joint: 0.12,
      });
    const squat = pose({
      left_hip_pitch_joint: -0.54,
      right_hip_pitch_joint: -0.54,
      left_knee_joint: 1.02,
      right_knee_joint: 1.02,
      left_ankle_pitch_joint: -0.48,
      right_ankle_pitch_joint: -0.48,
      left_shoulder_pitch_joint: -1.12,
      right_shoulder_pitch_joint: -1.12,
      waist_pitch_joint: 0.13,
    });
    const reach = pose({
      left_shoulder_pitch_joint: -1.46,
      right_shoulder_pitch_joint: -1.46,
      left_shoulder_roll_joint: 0.04,
      right_shoulder_roll_joint: -0.04,
    });
    motions["挥手"] = [
      rest,
      wave(-0.64),
      wave(0.04),
      wave(-0.64),
      wave(0.04),
      wave(-0.64),
      rest,
    ];
    motions["深蹲"] = [rest, squat, squat, rest];
    motions["前伸"] = [rest, reach, reach, rest];
  } else if (tree.joints.some((j) => /^FL_calf_joint$/i.test(j[2]))) {
    const stance = (a, b) =>
      at((n) => (/thigh/i.test(n) ? a : /calf/i.test(n) ? b : 0));
    rest = stance(0.78, -1.56);
    motions["屈伸"] = [
      rest,
      stance(1.24, -2.48),
      rest,
      stance(0.54, -1.08),
      rest,
    ];
  } else if (id === "nasaperseverance" && tree.zDown) {
    const turn = (a) =>
      at((n) => (/^[LR][FR]_STEER$/.test(n) ? (n[1] === "F" ? a : -a) : 0));
    const scan = (a) =>
      at((n) => (n === "RSM_AZ_ENC" ? a : n === "RSM_EL_ENC" ? 0.25 : 0));
    motions["四轮转向"] = [rest, turn(0.55), turn(-0.55), rest];
    motions["桅杆扫描"] = [rest, scan(0.4), scan(1.7), scan(0.4), rest];
  } else if (id === "nasaingenuity" && tree.zDown) {
    const blades = (angle) =>
      at((n) =>
        /TopBlades/.test(n) ? angle : /BottomBlades/.test(n) ? -angle : 0,
      );
    motions["共轴反转"] = [blades(-Math.PI), rest, blades(Math.PI)];
  } else if (id === "trossenroboticsphantomx") {
    const tripod = (left) =>
      at((n) => {
        const leg = n.slice(-2);
        const up = ["lf", "rm", "lr"].includes(leg) === left;
        const sign = leg[0] === "l" ? 1 : -1;
        if (n.includes("thigh")) return up ? -0.28 : 0;
        return n.includes("c1") ? (up ? 0.15 : -0.15) * sign : 0;
      });
    motions["交替抬腿"] = [rest, tripod(true), rest, tripod(false), rest];
  } else if (
    ["psyonicabilityhand", "linkerbotl6", "linkerbotl20"].includes(id) &&
    axes.some((i) => tree.joints[i][2].includes("index_"))
  ) {
    const curl = (fingers) =>
      at((name, i) => {
        if (
          !fingers.some((f) => name.includes(f + "_")) ||
          /mcp_roll/.test(name)
        )
          return 0;
        const [lo, hi] = limits[i];
        const target = Math.abs(lo) > Math.abs(hi) ? lo : hi;
        return target * (name.includes("thumb") ? 0.42 : 0.68);
      });
    const fingers = ["pinky", "ring", "middle", "index", "thumb"];
    motions["握拳"] = [rest, curl(fingers), curl(fingers), rest];
    motions["依次屈指"] = [
      rest,
      ...fingers.map((_, i) => curl(fingers.slice(0, i + 1))),
      rest,
    ];
  } else if (axes.length) {
    const sweep = (sign) =>
      at((name, i) => {
        if (!axes.includes(i)) return zero[i];
        const [lo, hi] = limits[i],
          span = Math.min(
            tree.joints[i][3] === "P" ? 0.05 : 32 * rad,
            (hi - lo) * 0.32,
          );
        const q = sign * (i % 2 ? -1 : 1) * span;
        return zero[i] + (zero[i] + q > hi || zero[i] + q < lo ? -q : q);
      });
    motions["关节演示"] = [rest, sweep(1), rest, sweep(-1), rest];
  }
  return { axes, limits, solve, zero, rest, motions };
}
export function interpolate(poses, phase) {
  const p = Math.min(poses.length - 1, Math.max(0, phase)),
    i = Math.min(poses.length - 2, Math.floor(p));
  const t = p - i,
    w = t * t * (3 - 2 * t);
  return poses[i].map((a, j) => a + (poses[i + 1][j] - a) * w);
}
