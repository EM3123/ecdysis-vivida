import { useEffect, useRef } from "react";

// A snakeskin field rendered as text, which sheds.
//
// Structure-based ASCII (Xu, Zhang & Wong 2010): characters are chosen to trace
// the ARC of each scale rather than to fill it by brightness, which is why this
// reads at a low character count where a tone ramp would need ten times the grid.
//
// The molt is the point. Ecdysis is the shedding of an outer skin, so a wave
// travels down the field and the scales behind it are newer than the scales
// ahead. The motion's structure matches the concept's structure, which is the
// only test that justifies motion at all.

// Light-to-dense. Rendered as dark marks on paper, so index 0 is bare paper.
// Kept short on purpose: this is a texture behind body copy, not a photograph.
const RAMP = " ·:-=";

// 11 x 4 cells at a 0.6 character aspect gives a scale about 1.65x wider than
// tall, which matches the proportions of the SVG tile the motif comes from.
const SCALE_W = 11; // columns per scale
const SCALE_H = 4; // rows per scale
const FPS = 12; // deliberately below 60: this is texture, not animation
const HYSTERESIS = 0.055; // a cell must clear this margin before its glyph changes

export default function AsciiSkin({
  className = "",
  color = "#57527a",
  opacity = 0.34,
  cell = 10,
  speed = 0.035,
  tone = "light",
}) {
  const host = useRef(null);
  const pre = useRef(null);

  useEffect(() => {
    const el = pre.current;
    const box = host.current;
    if (!el || !box) return;

    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    let cols = 0;
    let rows = 0;
    let prev = null; // last value per cell, for hysteresis
    let glyph = null; // last glyph index per cell
    let raf = 0;
    let last = 0;
    let acc = 0;
    let t = 0;
    let visible = true;

    // Monospace cells are roughly 1.67x taller than wide. Correcting for that
    // here keeps a scale the same shape it is in the SVG motif.
    const charW = cell * 0.6;
    const charH = cell;

    const measure = () => {
      const r = box.getBoundingClientRect();
      cols = Math.max(1, Math.ceil(r.width / charW));
      rows = Math.max(1, Math.ceil(r.height / charH));
      prev = new Float32Array(cols * rows).fill(-1);
      glyph = new Int8Array(cols * rows).fill(-1);
    };

    /** Value of one cell: the scale arc, plus the travelling molt. */
    const field = (col, row, time) => {
      const r = row / SCALE_H;
      const band = Math.floor(r);
      const offset = (band % 2) * 0.5; // alternate rows interlock
      const c = col / SCALE_W + offset;
      const fx = c - Math.floor(c) - 0.5;
      const fy = r - band;

      // A parabolic dome, open at the bottom, tracing the same arc the SVG tile
      // draws with Q. A circle here would close into a ring and read as a grid
      // of beads rather than as overlapping scales.
      const dome = 0.12 + 3.2 * fx * fx;
      let v = 1 - Math.abs(fy - dome) * 7.2;

      // The shed: a soft band travelling down, brightening the skin it crosses.
      let p = (row / Math.max(rows, 1) - time * speed) % 1;
      if (p < 0) p += 1;
      v += Math.exp(-(((p - 0.5) / 0.16) ** 2)) * 0.5;

      return v;
    };

    const draw = (time) => {
      const out = [];
      const top = RAMP.length - 1;
      for (let row = 0; row < rows; row += 1) {
        let line = "";
        for (let col = 0; col < cols; col += 1) {
          const i = row * cols + col;
          const v = field(col, row, time);
          // Hysteresis stops cells flickering between neighbouring glyphs.
          let idx;
          if (glyph[i] >= 0 && Math.abs(v - prev[i]) < HYSTERESIS) {
            idx = glyph[i];
          } else {
            idx = Math.max(0, Math.min(top, Math.round(v * top)));
            prev[i] = v;
            glyph[i] = idx;
          }
          line += RAMP[idx];
        }
        out.push(line);
      }
      el.textContent = out.join("\n");
    };

    const loop = (now) => {
      raf = requestAnimationFrame(loop);
      if (!visible) return;
      if (!last) last = now;
      const dt = (now - last) / 1000;
      last = now;
      acc += dt;
      if (acc < 1 / FPS) return;
      acc = 0;
      t += 1 / FPS;
      draw(t);
    };

    measure();
    draw(0);

    const ro = new ResizeObserver(() => {
      measure();
      draw(t);
    });
    ro.observe(box);

    // Offscreen fields cost nothing.
    const io = new IntersectionObserver(
      ([e]) => {
        visible = e.isIntersecting;
        last = 0;
      },
      { rootMargin: "100px" },
    );
    io.observe(box);

    if (!reduced) raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
    };
  }, [cell, speed]);

  return (
    <div
      ref={host}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden select-none ${className}`}
    >
      <pre
        ref={pre}
        style={{
          margin: 0,
          color,
          opacity,
          fontSize: `${cell}px`,
          lineHeight: 1,
          fontFamily:
            'ui-monospace, SFMono-Regular, Menlo, Consolas, "Liberation Mono", monospace',
          whiteSpace: "pre",
          letterSpacing: 0,
          mixBlendMode: tone === "dark" ? "screen" : "multiply",
        }}
      />
    </div>
  );
}
