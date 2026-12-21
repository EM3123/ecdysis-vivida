import { useEffect, useRef } from "react";
import { createWorld, feed, renderLayers, setRocks, tick } from "./snakeGame.js";

// A snakeskin field, drawn in text, with a game of snake played across it.
//
// Layers, each a <pre> sharing the box:
//   1. the skin: a still scale texture (structure-based ASCII, Xu, Zhang & Wong
//      2010). It is drawn once per layout, with a clear patch behind every word
//      and picture, so nothing sits under the page's content.
//   2. the game: one <canvas> on top. Each step draws only the few dozen
//      characters that make up the snakes, apples and crashes. (It used to be
//      six full-size <pre> layers rewritten seven times a second, and laying
//      that much text out again each time is what made the pages lag.)
//
// The snakes treat the page's content as walls and go round it. A tap on empty
// page drops an apple in the cell under the pointer.
//
// The game itself lives in snakeGame.js and is tested there. This file only
// measures, draws and times.

const RAMP = " ·:-=";
const SCALE_W = 11;
const SCALE_H = 4;
const STEP_HZ = 7; // how often the snakes move: a retro game pace
const SETTLE_STEPS = 30; // run the game a little before the first paint
const SNAKE_AIR = 12; // px the snakes keep from content
const SKIN_AIR = 8; // px the texture keeps from content
const MAX_ROCK_SHARE = 0.7; // past this there is no room to play, so no game
const SOLID = "img,svg,button,input,select,textarea,canvas,video,[data-ascii-avoid]";

// The five designs, as they read on cream and on ink.
const LIGHT_PALETTE = ["#1c1a3a", "#2bb5a0", "#4257f5", "#ff6a4d"];
const DARK_PALETTE = ["#ffc940", "#2bb5a0", "#ff6a4d", "#fed468"];

// Each mounted field gets its own seed, so no two play the same game.
let instances = 0;

const monoFont =
  'ui-monospace, SFMono-Regular, Menlo, Consolas, "Liberation Mono", monospace';

/** The real advance of one character in this element's font, in px. */
function charWidth(pre) {
  const probe = document.createElement("span");
  probe.textContent = "0".repeat(40);
  probe.style.cssText = "position:absolute;visibility:hidden;white-space:pre";
  pre.appendChild(probe);
  const w = probe.getBoundingClientRect().width / 40;
  probe.remove();
  return w || parseFloat(getComputedStyle(pre).fontSize) * 0.6;
}

/** Every box of text and every picture or control inside `root`, in px from `origin`. */
function contentRects(root, skip, origin) {
  const rects = [];
  const push = (r) => {
    if (r.width < 2 || r.height < 2) return;
    rects.push({
      l: r.left - origin.left,
      t: r.top - origin.top,
      r: r.right - origin.left,
      b: r.bottom - origin.top,
    });
  };
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    if (!n.nodeValue.trim()) continue;
    const el = n.parentElement;
    if (!el || skip.contains(el) || el.closest("[aria-hidden='true']")) continue;
    range.selectNodeContents(n);
    for (const r of range.getClientRects()) push(r);
  }
  for (const el of root.querySelectorAll(SOLID)) {
    if (skip.contains(el) || el.closest("[aria-hidden='true']")) continue;
    push(el.getBoundingClientRect());
  }
  return rects;
}

export default function AsciiSkin({
  className = "",
  color = "#57527a",
  opacity = 0.1,
  palette,
  accent,
  snakes = 3,
  snakeOpacity = 0.55,
  frameOpacity,
  cell = 11,
  gameCell = 21,
  tone = "light",
}) {
  const dark = tone === "dark";
  const colours = palette ?? (dark ? DARK_PALETTE : LIGHT_PALETTE);
  const accentColour = accent ?? (dark ? "#ffc940" : "#a86f00");
  const count = Math.min(snakes, colours.length);

  const host = useRef(null);
  const skinRef = useRef(null);
  const gameRef = useRef(null);
  // What the game is painted with. Read at draw time, so a page can recolour
  // the snakes without restarting the game.
  const look = useRef({});
  look.current = { colours, accentColour, snakeOpacity, frameOpacity, color };

  useEffect(() => {
    const box = host.current;
    const skinEl = skinRef.current;
    const canvas = gameRef.current;
    const page = box?.parentElement;
    if (!box || !page || !skinEl || !canvas) return;
    const ctx = canvas.getContext("2d");
    const gameFont = `700 ${gameCell}px ${monoFont}`;
    let dpr = 1;

    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    instances += 1;
    const seed = 1000 + instances * 7919;

    let skinW = cell * 0.6; // px per character of the texture
    let blockW = 2 * gameCell * 0.6; // px per game cell (two characters)
    let sCols = 0;
    let sRows = 0;
    let gCols = 0;
    let gRows = 0;
    let world = null;
    let crowded = false; // too much content to play around
    let rects = [];

    let visible = true;
    let raf = 0;
    let last = 0;
    let stepAcc = 0;

    const drawSkin = () => {
      const clear = new Uint8Array(sCols * sRows);
      for (const q of rects) {
        const x0 = Math.max(0, Math.floor((q.l - SKIN_AIR) / skinW));
        const x1 = Math.min(sCols - 1, Math.floor((q.r + SKIN_AIR) / skinW));
        const y0 = Math.max(0, Math.floor((q.t - SKIN_AIR) / cell));
        const y1 = Math.min(sRows - 1, Math.floor((q.b + SKIN_AIR) / cell));
        for (let y = y0; y <= y1; y += 1) clear.fill(1, y * sCols + x0, y * sCols + x1 + 1);
      }
      const out = [];
      const top = RAMP.length - 1;
      for (let row = 0; row < sRows; row += 1) {
        const r = row / SCALE_H;
        const band = Math.floor(r);
        const fy = r - band;
        let line = "";
        for (let col = 0; col < sCols; col += 1) {
          if (clear[row * sCols + col]) {
            line += " ";
            continue;
          }
          const c = col / SCALE_W + (band % 2) * 0.5;
          const fx = c - Math.floor(c) - 0.5;
          const dome = 0.12 + 3.2 * fx * fx;
          const v = 1 - Math.abs(fy - dome) * 7.2;
          line += RAMP[Math.max(0, Math.min(top, Math.round(v * top)))];
        }
        out.push(line);
      }
      skinEl.textContent = out.join("\n");
    };

    const drawGame = () => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (!world || crowded) return;
      const { colours, accentColour, snakeOpacity, frameOpacity, color } = look.current;
      const layers = renderLayers(world);
      const charW = blockW / 2;
      ctx.font = gameFont;
      ctx.textBaseline = "top";
      ctx.globalAlpha = snakeOpacity;
      const paint = (rows, colour) => {
        ctx.fillStyle = colour;
        for (let y = 0; y < rows.length; y += 1) {
          const line = rows[y];
          for (let x = 0; x < line.length; x += 1) {
            const ch = line[x];
            if (ch !== " ") ctx.fillText(ch, x * charW, y * gameCell);
          }
        }
      };
      layers.bodies.forEach((rows, i) => paint(rows, colours[i % colours.length]));
      paint(layers.accent, accentColour);
      if (frameOpacity) {
        ctx.globalAlpha = frameOpacity;
        paint(layers.frame, color);
      }
      ctx.globalAlpha = 1;
    };

    /** Find the page's content and wall it off from the snakes and the texture. */
    const placeRocks = () => {
      if (!world) return;
      rects = contentRects(page, box, box.getBoundingClientRect());
      const cells = new Uint8Array(gCols * gRows);
      let filled = 0;
      for (const q of rects) {
        // Cell (x, y) is drawn one cell in from the board's top-left corner.
        const x0 = Math.max(0, Math.floor((q.l - SNAKE_AIR) / blockW) - 1);
        const x1 = Math.min(gCols - 1, Math.floor((q.r + SNAKE_AIR) / blockW) - 1);
        const y0 = Math.max(0, Math.floor((q.t - SNAKE_AIR) / gameCell) - 1);
        const y1 = Math.min(gRows - 1, Math.floor((q.b + SNAKE_AIR) / gameCell) - 1);
        for (let y = y0; y <= y1; y += 1) {
          for (let x = x0; x <= x1; x += 1) {
            if (!cells[y * gCols + x]) filled += 1;
            cells[y * gCols + x] = 1;
          }
        }
      }
      crowded = filled / cells.length > MAX_ROCK_SHARE;
      setRocks(world, cells);
      // A snake caught under content that has just moved starts again elsewhere.
      for (const s of world.snakes) {
        if (s.alive && s.body.some((p) => cells[p.y * gCols + p.x])) {
          s.alive = false;
          s.respawnIn = 2;
        }
      }
      drawSkin();
      drawGame();
    };

    /** Size both grids to the box. Rebuilds the game when the board changes. */
    const measure = () => {
      const r = box.getBoundingClientRect();
      skinW = charWidth(skinEl);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(r.width * dpr);
      canvas.height = Math.round(r.height * dpr);
      ctx.font = gameFont;
      blockW = 2 * ctx.measureText("0").width;
      sCols = Math.max(12, Math.ceil(r.width / skinW));
      sRows = Math.max(8, Math.ceil(r.height / cell));

      const nc = Math.max(8, Math.floor(r.width / blockW) - 2);
      const nr = Math.max(6, Math.floor(r.height / gameCell) - 2);
      if (!world || nc !== gCols || nr !== gRows) {
        gCols = nc;
        gRows = nr;
        world = createWorld({
          cols: gCols,
          rows: gRows,
          snakes: count,
          seed,
          stepsPerSecond: STEP_HZ,
        });
        placeRocks();
        for (let i = 0; i < SETTLE_STEPS; i += 1) tick(world);
        drawGame();
      } else {
        placeRocks();
      }
    };

    const loop = (now) => {
      raf = requestAnimationFrame(loop);
      if (!visible || crowded) return;
      if (!last) last = now;
      stepAcc += Math.min((now - last) / 1000, 0.1);
      last = now;
      const stepDur = 1 / STEP_HZ;
      if (stepAcc >= stepDur) {
        stepAcc %= stepDur;
        tick(world);
        drawGame();
      }
    };

    measure();

    // Content moves after the first paint (fonts, images) and when the reader
    // opens a tab or picks an option. Re-read it then, not on a timer.
    let pending = 0;
    const later = (ms = 120) => {
      clearTimeout(pending);
      pending = setTimeout(measure, ms);
    };
    const settle = [400, 1500, 4000].map((ms) => setTimeout(measure, ms));
    document.fonts?.ready.then(() => later(50));
    window.addEventListener("load", later);
    const ro = new ResizeObserver(() => later(80));
    ro.observe(box);

    // Content can also change with no resize and no tap: a tab picked with the
    // keyboard, a message that appears. Changes inside the field are its own.
    const content = new MutationObserver((records) => {
      if (records.some((m) => !box.contains(m.target))) later(150);
    });
    content.observe(page, {
      childList: true,
      subtree: true,
      characterData: true,
    });

    // A tap or click on empty page drops an apple in the cell under the
    // pointer. It listens for click, because a touch that starts a scroll also
    // fires pointerdown. Taps on links, buttons and fields are left alone, and they may
    // change the layout, so the content is read again after them.
    const onTap = (e) => {
      if (e.target.closest("a,button,input,label,summary,select,textarea,[role='tab']")) {
        later(300);
        return;
      }
      if (!world || crowded) return;
      const r = box.getBoundingClientRect();
      const x = Math.floor((e.clientX - r.left) / blockW) - 1;
      const y = Math.floor((e.clientY - r.top) / gameCell) - 1;
      if (feed(world, x, y)) drawGame();
    };
    page.addEventListener("click", onTap);

    // Offscreen fields cost nothing.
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
      clearTimeout(pending);
      settle.forEach(clearTimeout);
      window.removeEventListener("load", later);
      page.removeEventListener("click", onTap);
      content.disconnect();
      ro.disconnect();
      io.disconnect();
      mo.disconnect();
    };
  }, [cell, gameCell, count]);

  const skinStyle = {
    margin: 0,
    fontSize: `${cell}px`,
    lineHeight: 1,
    fontFamily: monoFont,
    whiteSpace: "pre",
    letterSpacing: 0,
  };
  return (
    <div
      ref={host}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden select-none ${className}`}
      style={{ contain: "strict" }}
    >
      <pre ref={skinRef} style={{ ...skinStyle, color, opacity }} />
      <canvas
        ref={gameRef}
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}
      />
    </div>
  );
}
