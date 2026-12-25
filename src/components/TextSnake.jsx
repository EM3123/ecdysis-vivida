import { useEffect, useRef } from "react";
import { cx } from "../ui/logic.js";
import { motionAllowed } from "./motion.js";
import { createSnake, drawCells, GLYPHS, moveSnake } from "./textSnake.js";

// The snake that circles whatever is put inside it. It follows the cursor, and a
// click or a tap leaves an apple for it. It takes its colours from the band on
// show. It is decoration, so it is hidden from assistive technology, and it holds
// still when motion is paused or reduced.

const FPS = 30;
const STRENGTH = [0.3, 0.42, 0.62, 1];

export default function TextSnake({ colors, className, children }) {
  const box = useRef(null);
  const canvas = useRef(null);
  const inks = useRef(colors);
  const redraw = useRef(null);

  useEffect(() => {
    inks.current = colors;
    redraw.current?.();
  }, [colors]);

  useEffect(() => {
    const el = box.current;
    const c = canvas.current;
    const x = c.getContext("2d");
    let snake = null;
    let cw = 8.4;
    let ch = 13;
    let scale = 1;
    let sheet = null; // every glyph in every ink, drawn once
    let sheetKey = "";
    let pointer = null;
    let frame = 0;
    let last = 0;
    let seen = false;
    const cells = [];

    const makeSheet = () => {
      const all = [...inks.current, "#ffffff", "#ff7a5c"];
      const key = all.join() + cw + scale;
      if (key === sheetKey) return;
      sheetKey = key;
      const tw = Math.ceil(cw * scale) + 2;
      const th = Math.ceil(ch * scale) + 2;
      sheet = document.createElement("canvas");
      sheet.width = tw * GLYPHS.length;
      sheet.height = th * all.length * 4;
      const k = sheet.getContext("2d");
      k.font = `700 ${cw * 1.62 * scale}px "Atkinson Hyperlegible Mono Variable", ui-monospace, Menlo, monospace`;
      k.textAlign = "center";
      k.textBaseline = "middle";
      all.forEach((color, i) => {
        k.fillStyle = color;
        for (let s = 0; s < 4; s++) {
          k.globalAlpha = STRENGTH[s];
          GLYPHS.forEach((g, j) =>
            k.fillText(g, (j + 0.5) * tw, (i * 4 + s + 0.5) * th),
          );
        }
      });
      sheet.tw = tw;
      sheet.th = th;
    };

    const paint = () => {
      if (!snake) return;
      makeSheet();
      const { tw, th } = sheet;
      drawCells(snake, cw, ch, cells);
      x.clearRect(0, 0, c.width, c.height);
      for (let i = 0; i < cells.length; i += 4)
        x.drawImage(
          sheet,
          cells[i + 2] * tw,
          cells[i + 3] * th,
          tw,
          th,
          Math.round(cells[i] * cw * scale - tw / 2),
          Math.round(cells[i + 1] * ch * scale - th / 2),
          tw,
          th,
        );
    };
    redraw.current = paint;

    const measure = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      if (!w || !h || (snake && snake.w === w && snake.h === h)) return;
      scale = Math.min(window.devicePixelRatio || 1, 2);
      c.width = w * scale;
      c.height = h * scale;
      cw = w < 480 ? 6.4 : 8.4;
      ch = cw * 1.55;
      snake = createSnake(w, h);
      paint();
    };

    const tick = (now) => {
      frame = requestAnimationFrame(tick);
      if (now - last < 1000 / FPS - 2) return;
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      moveSnake(snake, dt, pointer);
      paint();
    };
    const update = () => {
      const run = seen && snake && motionAllowed();
      if (run && !frame) {
        last = performance.now();
        frame = requestAnimationFrame(tick);
      } else if (!run) {
        cancelAnimationFrame(frame);
        frame = 0;
      }
    };

    const place = (e) => {
      const r = el.getBoundingClientRect();
      const p = [e.clientX - r.left, e.clientY - r.top];
      return p[0] > 0 && p[1] > 0 && p[0] < r.width && p[1] < r.height
        ? p
        : null;
    };
    const onMove = (e) => {
      if (e.pointerType === "mouse") pointer = place(e);
    };
    const onClick = (e) => {
      const p = place(e);
      if (p && snake && motionAllowed()) snake.apple = p;
    };
    const onLeave = () => {
      pointer = null;
    };

    const size = new ResizeObserver(() => {
      measure();
      update();
    });
    size.observe(el);
    const view = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      update();
    });
    view.observe(el);
    const pause = new MutationObserver(update);
    pause.observe(document.documentElement, {
      attributeFilter: ["data-motion"],
    });
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    el.addEventListener("click", onClick);
    // The sheet may have been drawn before the font arrived.
    document.fonts?.ready.then(() => {
      sheetKey = "";
      paint();
    });
    return () => {
      cancelAnimationFrame(frame);
      size.disconnect();
      view.disconnect();
      pause.disconnect();
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
      el.removeEventListener("click", onClick);
      redraw.current = null;
    };
  }, []);

  return (
    <div ref={box} className={cx("relative isolate", className)}>
      <canvas
        ref={canvas}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 size-full"
      />
      {children}
    </div>
  );
}
