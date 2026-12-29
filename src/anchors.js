const { min, max, abs } = Math;
const clamp = (n, a, b) => min(b, max(n, a));
export function placeTags(scene, pts, detail, hide = false) {
  const w = scene.clientWidth,
    h = scene.clientHeight,
    narrow = w < 700;
  const anchors = scene.querySelectorAll(".anchor"),
    labels = scene.querySelectorAll(".callout"),
    paths = scene.querySelectorAll(".leaders path");
  const locations = [];
  anchors.forEach((dot, i) => {
    const point = pts[i],
      label = labels[i],
      line = paths[i];
    dot.hidden = label.hidden =
      hide ||
      !point ||
      point.x < 8 ||
      point.x > w - 8 ||
      point.y < 12 ||
      point.y > h - 12;
    line.style.display = "none";
    if (dot.hidden) return;
    const { x, y } = point;
    dot.style.left = x + "px";
    dot.style.top = y + "px";
    dot.disabled = detail;
    const side = detail
      ? i === 0
        ? -1
        : i === 1
          ? 1
          : x < w * 0.5
            ? -1
            : 1
      : [-1, 1, 1, -1, -1][i];
    const sign = x < w * 0.28 ? -1 : x > w * 0.73 ? 1 : side;
    const lift = (
      detail ? [-0.096, 0.093, 0.125] : [0.056, 0.061, -0.076, -0.063, 0.111]
    )[i];
    const labelWidth = label.offsetWidth;
    const inset = narrow ? 11 : 30,
      range = detail ? min(w * 0.365, h * 0.437) : min(w * 0.3, h * 0.46);
    const desired = clamp(
      x + sign * min(h * 0.21, w * 0.152),
      w * 0.5 + sign * range - (sign < 0 ? w * 0.18 : 0),
      w * 0.5 + sign * range + (sign > 0 ? w * 0.18 : 0),
    );
    let left = sign < 0 ? desired - labelWidth : desired;
    left = clamp(left, inset, w - labelWidth - inset);
    let top = clamp(y + h * lift, narrow ? 64 : 93, h - (narrow ? 83 : 101));
    const conflicts = () =>
      locations.some(
        ([l, top0]) =>
          Math.abs(l - left) < labelWidth + 6 && Math.abs(top - top0) < 39,
      );
    for (let k = 0; k < 5 && conflicts(); k++) top += 40;
    if (top > h - 75 || (narrow && detail && h < 320)) {
      label.hidden = true;
      return;
    }
    locations.push([left, top]);
    if (narrow && sign < 0 && left + labelWidth > x - 15)
      top = y + (i === 3 ? -1 : 1) * max(40, h * 0.087);
    if (narrow && sign > 0 && left < x + 15)
      top = y + (i === 2 ? -1 : 1) * max(40, h * 0.088);
    top = clamp(top, narrow ? 48 : 68, h - (narrow ? 72 : 82));
    label.style.left = left + "px";
    label.style.top = top + "px";
    const end = sign < 0 ? left + labelWidth + 5 : left - 5;
    const bend = end - sign * min(abs(end - x) * 0.56, abs(y - top) * 1.25);
    line.style.display = "";
    line.setAttribute("d", `M${x},${y} L${bend},${top} H${end}`);
  });
}
