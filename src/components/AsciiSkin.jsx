import { useEffect, useRef } from "react";

// A snakeskin field rendered as text, with snakes moving across it.
//
// Two layers, two <pre> elements sharing one grid, so each can carry its own
// colour without wrapping thousands of characters in spans:
//   1. the skin — a static scale field, structure-based ASCII (Xu, Zhang &
//      Wong 2010), characters tracing each scale's parabolic arc
//   2. the snakes — agents that wander the grid and leave a body behind them
//
// The snakes are why this moves. It is a band named after a snake, in five
// designs a child picks, and the motion is the animal the brand is named for.
// Locomotion is a travelling sine down the body, which is roughly how a real
// snake moves and what separates a slither from a line being dragged.

const RAMP = " ·:-=";
const SCALE_W = 11;
const SCALE_H = 4;
const FPS = 15;

const HEAD = "@";
const TAIL = ".";
// Structure-based body: the glyph follows the segment's direction.
const dirGlyph = (dx, dy) => {
  if (Math.abs(dx) >= Math.abs(dy) * 2) return "~";
  if (Math.abs(dy) >= Math.abs(dx) * 2) return "|";
  return dx * dy > 0 ? "\\" : "/";
};

export default function AsciiSkin({
  className = "",
  color = "#57527a",
  opacity = 0.14,
  snakeColor,
  snakeOpacity,
  snakes = 3,
  cell = 11,
  tone = "light",
}) {
  const host = useRef(null);
  const skinRef = useRef(null);
  const snakeRef = useRef(null);

  useEffect(() => {
    const box = host.current;
    const skinEl = skinRef.current;
    const snakeEl = snakeRef.current;
    if (!box || !skinEl || !snakeEl) return;

    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    const charW = cell * 0.6;
    const charH = cell;

    let cols = 0;
    let rows = 0;
    let visible = true;
    let raf = 0;
    let last = 0;
    let acc = 0;
    let t = 0;

    // Deterministic per-snake constants. Noise, never Math.random per frame:
    // random each tick reads as jitter rather than as a living thing.
    const herd = Array.from({ length: snakes }, (_, i) => ({
      seed: i * 2.399963,
      speed: 10 + (i % 3) * 3,
      // ~0.7 cells per tick, so ~48 points is a body about 32 cells long.
      len: 60 + (i % 4) * 18,
      trail: [],
      x: 0,
      y: 0,
    }));

    /** The scale arc. Static, so it is built once per resize, not per frame. */
    const buildSkin = () => {
      const out = [];
      const top = RAMP.length - 1;
      for (let row = 0; row < rows; row += 1) {
        let line = "";
        for (let col = 0; col < cols; col += 1) {
          const r = row / SCALE_H;
          const band = Math.floor(r);
          const c = col / SCALE_W + (band % 2) * 0.5;
          const fx = c - Math.floor(c) - 0.5;
          const fy = r - band;
          const dome = 0.12 + 3.2 * fx * fx;
          const v = 1 - Math.abs(fy - dome) * 7.2;
          line += RAMP[Math.max(0, Math.min(top, Math.round(v * top)))];
        }
        out.push(line);
      }
      skinEl.textContent = out.join("\n");
    };

    const measure = () => {
      const r = box.getBoundingClientRect();
      cols = Math.max(8, Math.ceil(r.width / charW));
      rows = Math.max(6, Math.ceil(r.height / charH));
      herd.forEach((s, i) => {
        s.x = ((i + 1) / (herd.length + 1)) * cols;
        s.y = ((i * 2.7) % 1) * rows;
        s.trail = [];
      });
      buildSkin();
    };

    const wrap = (v, n) => ((v % n) + n) % n;

    const step = (dt) => {
      for (const s of herd) {
        // Two slow sines of different periods: a wandering heading that never
        // repeats on a short loop and never snaps.
        const heading =
          Math.sin(t * 0.31 + s.seed) * 1.15 +
          Math.sin(t * 0.13 + s.seed * 2.1) * 0.6;
        s.x += Math.cos(heading) * s.speed * dt;
        // Halved on y because a monospace cell is about 1.67x taller than wide,
        // so equal cell counts are not equal distances.
        s.y += Math.sin(heading) * s.speed * dt * 0.55;
        s.x = wrap(s.x, cols);
        s.y = wrap(s.y, rows);
        s.trail.unshift({ x: s.x, y: s.y });
        if (s.trail.length > s.len) s.trail.length = s.len;
      }
    };

    const drawSnakes = () => {
      const grid = Array.from({ length: rows }, () =>
        new Array(cols).fill(" "),
      );
      for (const s of herd) {
        for (let i = 0; i < s.trail.length; i += 1) {
          const p = s.trail[i];
          const prev = s.trail[Math.min(i + 1, s.trail.length - 1)];
          const dx = p.x - prev.x;
          const dy = p.y - prev.y;
          // The slither: a wave travelling backwards down the body, offset
          // perpendicular to the direction of travel.
          const len = Math.hypot(dx, dy) || 1;
          const nx = -dy / len;
          const ny = dx / len;
          const wave = Math.sin(i * 0.26 - t * 5) * 0.55;
          const px = Math.round(wrap(p.x + nx * wave, cols));
          const py = Math.round(wrap(p.y + ny * wave * 0.6, rows));
          if (py < 0 || py >= rows || px < 0 || px >= cols) continue;
          grid[py][px] =
            i === 0 ? HEAD : i > s.trail.length - 3 ? TAIL : dirGlyph(dx, dy);
        }
      }
      snakeEl.textContent = grid.map((r) => r.join("")).join("\n");
    };

    const loop = (now) => {
      raf = requestAnimationFrame(loop);
      if (!visible) return;
      if (!last) last = now;
      const dt = Math.min((now - last) / 1000, 0.1);
      last = now;
      acc += dt;
      if (acc < 1 / FPS) return;
      t += acc;
      step(acc);
      acc = 0;
      drawSnakes();
    };

    measure();
    // Settle the herd so the snakes have bodies before the first paint.
    for (let i = 0; i < 140; i += 1) {
      t += 1 / FPS;
      step(1 / FPS);
    }
    drawSnakes();

    const ro = new ResizeObserver(() => {
      measure();
      drawSnakes();
    });
    ro.observe(box);

    const io = new IntersectionObserver(
      ([e]) => {
        visible = e.isIntersecting;
        last = 0;
      },
      { rootMargin: "100px" },
    );
    io.observe(box);

    const root = document.documentElement;
    const motionOff = () => root.dataset.motion === "off";

    const start = () => {
      if (raf || reduced || motionOff()) return;
      last = 0;
      raf = requestAnimationFrame(loop);
    };
    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };

    // The viewer can switch all motion off; honour it live.
    const mo = new MutationObserver(() => (motionOff() ? stop() : start()));
    mo.observe(root, { attributes: true, attributeFilter: ["data-motion"] });

    start();

    return () => {
      stop();
      ro.disconnect();
      io.disconnect();
      mo.disconnect();
    };
  }, [cell, snakes]);

  const base = {
    margin: 0,
    fontSize: `${cell}px`,
    lineHeight: 1,
    fontFamily:
      'ui-monospace, SFMono-Regular, Menlo, Consolas, "Liberation Mono", monospace',
    whiteSpace: "pre",
    letterSpacing: 0,
    mixBlendMode: tone === "dark" ? "screen" : "multiply",
  };

  return (
    <div
      ref={host}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden select-none ${className}`}
    >
      <pre ref={skinRef} style={{ ...base, color, opacity }} />
      <pre
        ref={snakeRef}
        style={{
          ...base,
          position: "absolute",
          inset: 0,
          color: snakeColor ?? color,
          opacity: snakeOpacity ?? Math.min(1, opacity * 2.6),
        }}
      />
    </div>
  );
}
