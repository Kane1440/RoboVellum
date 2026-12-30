import { readBody, populate } from "./body.js";
import { studio } from "./stage.js";
import { rigging, interpolate } from "./motion.js";

// One live viewport for the entire grid. Network access starts on explicit play.
export function auditions(grid, lookup, trees, I) {
  let current;
  function stop() {
    current?.abort();
    current = null;
  }
  async function preview(button) {
    const active = button.getAttribute("aria-pressed") === "true";
    stop();
    if (active) return;
    current = new AbortController();
    const { signal } = current;
    const m = lookup.get(button.dataset.preview);
    const index = trees[m.id].file;
    const tile = button.parentElement;
    const badge = tile.querySelector(".rcBadge");
    const old = badge.textContent;
    const label = button.title;
    const canvas = document.createElement("canvas");
    let scene, frame;
    const observer = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting && !signal.aborted) stop();
    });
    observer.observe(tile);
    signal.onabort = () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      scene?.destroy();
      canvas.remove();
      badge.textContent = old;
      tile.classList.remove("rcPlaying");
      button.title = label;
      button.setAttribute("aria-pressed", "false");
      button.innerHTML = I("Play", 15);
    };
    button.title = "关闭预览";
    button.setAttribute("aria-pressed", "true");
    button.innerHTML = I("X", 16);
    badge.textContent = "加载中…";
    try {
      const body = await readBody(m, index, signal);
      if (signal.aborted) return;
      const { rest, motions } = rigging(body, m.id);
      const [name, poses] = Object.entries(motions)[0] || [];
      if (!poses) throw Error();
      canvas.className = "rcLive";
      tile.querySelector(".rcThumb").prepend(canvas);
      scene = studio(canvas, body, () => {}, true);
      scene.move(rest);
      let count = 0;
      await populate(
        body,
        m,
        index,
        null,
        signal,
        scene.add,
        (loaded, errors) => {
          count = loaded;
          badge.textContent = `装配 ${loaded + errors.length}/${body.visuals.length}`;
        },
      );
      if (signal.aborted) return;
      if (!count) throw Error();
      scene.toggle("rig", false);
      scene.fit(true);
      tile.classList.add("rcPlaying");
      badge.textContent = count === body.visuals.length ? name : "部分外观";
      const start = performance.now();
      // Return to the first frame smoothly even if the clip ends in a different pose.
      const seq = poses[0].every((v, i) => v === poses.at(-1)[i])
        ? poses
        : [...poses, poses[0]];
      const tick = (now) => {
        scene.move(
          interpolate(seq, (Math.max(0, now - start) / 790) % (seq.length - 1)),
        );
        frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    } catch {
      if (signal.aborted) return;
      badge.textContent = "预览不可用";
      setTimeout(() => {
        if (!signal.aborted) stop();
      }, 2000);
    }
  }
  grid.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-preview]");
    if (btn) preview(btn);
  });
  return stop;
}
