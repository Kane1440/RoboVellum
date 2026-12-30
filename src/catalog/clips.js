// Motion files carry independent joint positions only, in URDF units (rad/m).
// Recompute fixed and mimic joints with the active model's own solver.
const speeds = [0.25, 0.5, 1, 1.5, 2];
export function clips(model, file, body, rig) {
  const { axes, limits, zero, solve } = rig;
  const joints = axes.map((i) => [body.joints[i][2], body.joints[i][3]]);
  const header = {
    format: "RoboVellum/motion-v1",
    model: model.id || "local",
    source: file ? file.slice(0, 2) : body.name,
    joints,
  };
  function encode(poses, settings) {
    return JSON.stringify(
      {
        ...header,
        speed: settings.speed,
        loop: settings.loop,
        frames: poses.map((p) => axes.map((i) => p[i])),
      },
      null,
      2,
    );
  }
  function decode(text) {
    let data;
    try {
      data = JSON.parse(text);
    } catch {
      throw Error("请使用 JSON 动作文件");
    }
    if (data?.format !== header.format) throw Error("无法识别动作文件版本");
    for (const k of ["model", "source", "joints"]) {
      if (JSON.stringify(data[k]) !== JSON.stringify(header[k]))
        throw Error("机型或关节配置不同，请切换到对应的 URDF");
    }
    const { frames, speed, loop } = data;
    if (!speeds.includes(speed) || typeof loop !== "boolean")
      throw Error("播放设置无效");
    if (!Array.isArray(frames) || frames.length < 1 || frames.length > 24)
      throw Error("动作应包含 1 到 24 帧");
    const poses = frames.map((frame, n) => {
      if (!Array.isArray(frame) || frame.length !== axes.length)
        throw Error("第 " + (n + 1) + " 帧的关节数不符");
      const q = zero.slice();
      axes.forEach((i, j) => {
        const [lo, hi] = limits[i];
        const value = frame[j];
        if (!Number.isFinite(value) || value < lo || value > hi)
          throw Error("第 " + (n + 1) + " 帧有无效或越界的关节值");
        q[i] = value;
      });
      return solve(q);
    });
    return { poses, speed, loop };
  }
  return { encode, decode, speeds };
}

export function downloadClip(text, name) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([text], { type: "application/json" }));
  a.download = name + ".motion.json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 3000);
}
