import { useEffect, useRef } from "react";
import {
  createWorld,
  feed,
  renderLayers,
  reverseSnake,
  setPointer,
  setRocks,
  snakeAt,
  tick,
} from "./snakeGame.js";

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
// The snakes treat the page's content as walls and go round it, a full cell
// clear on every side. A tap on a snake turns it round. A tap on empty page
// drops an apple in the cell under the pointer. A mouse makes them shy away.
//
// The game itself lives in snakeGame.js and is tested there. This file only
// measures, draws and times.

const RAMP = " ·:-=";
const SCALE_W = 11;
const SCALE_H = 4;
const STEP_HZ = 7; // how often the snakes move: a retro game pace
const SETTLE_STEPS = 30; // run the game a little before the first paint
const FLASH_MS = 200; // how long a turned snake shows the accent colour
const MIN_OPEN = 80; // cells the largest gap needs before a game is worth playing
const MIN_POCKET = 24; // a gap with fewer cells than this is closed off
const REMEASURE_MS = 120; // at most one re-read of the page's content per this long
const SOLID =
  "img,svg,canvas,picture,figure,video,button,input,select,textarea,table,hr,[data-ascii-avoid]";
const INTERACTIVE =
  "a,button,input,label,summary,select,textarea,[role='tab'],[role='button']";

// The five designs, as they read on cream and on ink.
const LIGHT_PALETTE = ["#1c1a3a", "#2bb5a0", "#4257f5", "#ff6a4d"];
const DARK_PALETTE = ["#ffc940", "#2bb5a0", "#ff6a4d", "#fed468"];

// A page can hold eight fields. Setting them all up in one go would block the
// main thread as the page opens, so they take turns, one per task.
const waiting = [];
function takeTurn(fn) {
  waiting.push(fn);
  if (waiting.length > 1) return;
  const next = () => {
    try {
      waiting[0]();
    } finally {
      waiting.shift();
      if (waiting.length) setTimeout(next, 0);
    }
  };
  setTimeout(next, 0);
}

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

const CLEAR = /^transparent$|, 0\)$|\/ 0\)$/;
const SIDES = ["Top", "Right", "Bottom", "Left"];

/** Does this element paint a box of its own, with a fill or a border? */
function paintsBox(el) {
  const cs = getComputedStyle(el);
  if (!CLEAR.test(cs.backgroundColor) || cs.backgroundImage !== "none")
    return true;
  return SIDES.some(
    (side) =>
      parseFloat(cs[`border${side}Width`]) > 0 &&
      cs[`border${side}Style`] !== "none" &&
      !CLEAR.test(cs[`border${side}Color`]),
  );
}

/**
 * Every box the field must keep out from under, in px from `origin`: each line
 * of text, each picture and control, and each element with a fill or a border.
 */
function contentRects(root, field, origin) {
  const rects = [];
  const push = (r) => {
    if (r.width < 2 && r.height < 2) return;
    rects.push({
      l: r.left - origin.left,
      t: r.top - origin.top,
      r: r.right - origin.left,
      b: r.bottom - origin.top,
    });
  };
  const range = document.createRange();
  const visit = (el) => {
    // Hidden text for screen readers has a box but nothing to see.
    if (el === field || el.classList.contains("sr-only")) return;
    if (el.matches(SOLID) || paintsBox(el)) {
      const r = el.getBoundingClientRect();
      push(r);
      // A drawing is one box. Its shapes do not need a visit each.
      if (el.tagName === "svg") return;
    }
    for (const n of el.childNodes) {
      if (n.nodeType === Node.ELEMENT_NODE) visit(n);
      else if (n.nodeType === Node.TEXT_NODE && n.nodeValue.trim()) {
        range.selectNodeContents(n);
        for (const r of range.getClientRects()) push(r);
      }
    }
  };
  for (const el of root.children) visit(el);

  // Two things are pinned to the window and not to the page. The header covers
  // the top of the page before any scroll. The section rail passes over the
  // whole height as the page scrolls, so its column stays clear all the way.
  for (const el of document.querySelectorAll("[data-ascii-pinned]")) {
    const r = el.getBoundingClientRect();
    if (!r.width || !r.height) continue;
    const column = el.dataset.asciiPinned === "column";
    const l = r.left - origin.left;
    const top = r.top - origin.top - window.scrollY;
    if (!column && top + r.height < 0) continue;
    rects.push({
      l,
      r: l + r.width,
      t: column ? 0 : top,
      b: column ? origin.height : top + r.height,
    });
  }
  return rects;
}

/**
 * The size of the largest connected run of open cells. Pockets too small to turn
 * round in are filled, so no snake starts there and no apple is out of reach.
 */
function closePockets(cells, cols, rows) {
  const seen = Uint8Array.from(cells);
  const queue = new Int32Array(cells.length);
  let best = 0;
  for (let k = 0; k < seen.length; k += 1) {
    if (seen[k]) continue;
    let head = 0;
    let tail = 1;
    queue[0] = k;
    seen[k] = 1;
    while (head < tail) {
      const c = queue[head];
      head += 1;
      const x = c % cols;
      const next = [
        x > 0 ? c - 1 : -1,
        x < cols - 1 ? c + 1 : -1,
        c - cols,
        c < cols * (rows - 1) ? c + cols : -1,
      ];
      for (const n of next) {
        if (n < 0 || seen[n]) continue;
        seen[n] = 1;
        queue[tail] = n;
        tail += 1;
      }
    }
    if (tail < MIN_POCKET)
      for (let i = 0; i < tail; i += 1) cells[queue[i]] = 1;
    best = Math.max(best, tail);
  }
  return best;
}

export default function AsciiSkin({
  className = "",
  color = "#57527a",
  opacity = 0.1,
  palette,
  accent,
  snakes = 3,
  snakeOpacity = 0.55,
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
  look.current = { colours, accentColour, snakeOpacity };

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
    let signature = ""; // the last layout read, so an unchanged one costs no drawing
    let flash = null; // the snake that was just turned: { index, colour }
    let flashTimer = 0;

    let visible = true;
    let raf = 0;
    let last = 0;
    let stepAcc = 0;

    const drawSkin = () => {
      const clear = new Uint8Array(sCols * sRows);
      for (const q of rects) {
        const x0 = Math.max(0, Math.floor((q.l - blockW) / skinW));
        const x1 = Math.min(sCols - 1, Math.floor((q.r + blockW) / skinW));
        const y0 = Math.max(0, Math.floor((q.t - gameCell) / cell));
        const y1 = Math.min(sRows - 1, Math.floor((q.b + gameCell) / cell));
        for (let y = y0; y <= y1; y += 1)
          clear.fill(1, y * sCols + x0, y * sCols + x1 + 1);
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
      const { colours, accentColour, snakeOpacity } = look.current;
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
      layers.bodies.forEach((rows, i) =>
        paint(rows, colours[i % colours.length]),
      );
      paint(layers.accent, accentColour);
      // A snake that was just turned shows its colour at full strength.
      if (flash) {
        ctx.globalAlpha = 1;
        const { index, colour } = flash;
        paint(layers.bodies[index], colour);
        const head = world.snakes[index].body[0];
        if (head) {
          ctx.clearRect(
            (head.x + 1) * blockW,
            (head.y + 1) * gameCell,
            blockW,
            gameCell,
          );
          ctx.fillStyle = colour;
          ctx.fillText(
            layers.accent[head.y + 1].slice((head.x + 1) * 2, (head.x + 2) * 2),
            (head.x + 1) * blockW,
            (head.y + 1) * gameCell,
          );
        }
      }
      ctx.globalAlpha = 1;
    };

    /** Find the page's content and wall it off from the snakes and the texture. */
    const placeRocks = () => {
      if (!world) return;
      const origin = box.getBoundingClientRect();
      rects = contentRects(page, box, origin);
      const read = [origin.width, origin.height, gCols, gRows]
        .concat(rects.flatMap((q) => [q.l, q.t, q.r, q.b]))
        .map(Math.round)
        .join();
      if (read === signature) return;
      signature = read;
      const cells = new Uint8Array(gCols * gRows);
      for (const q of rects) {
        // Cell (x, y) is drawn one cell in from the board's top-left corner.
        const x0 = Math.max(0, Math.floor((q.l - blockW) / blockW) - 1);
        const x1 = Math.min(gCols - 1, Math.floor((q.r + blockW) / blockW) - 1);
        const y0 = Math.max(0, Math.floor((q.t - gameCell) / gameCell) - 1);
        const y1 = Math.min(
          gRows - 1,
          Math.floor((q.b + gameCell) / gameCell) - 1,
        );
        for (let y = y0; y <= y1; y += 1) {
          for (let x = x0; x <= x1; x += 1) {
            cells[y * gCols + x] = 1;
          }
        }
      }
      crowded = closePockets(cells, gCols, gRows) < MIN_OPEN;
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
      // Setting a canvas's size wipes it, so only do it when the size is new.
      const cw = Math.round(r.width * dpr);
      const ch = Math.round(r.height * dpr);
      if (canvas.width !== cw || canvas.height !== ch) {
        canvas.width = cw;
        canvas.height = ch;
        signature = "";
      }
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
        signature = "";
        placeRocks();
        for (let i = 0; i < SETTLE_STEPS; i += 1) tick(world);
        drawGame();
      } else {
        placeRocks();
      }
    };

    const loop = (now) => {
      raf = requestAnimationFrame(loop);
      if (!world || !visible || crowded) return;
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

    let gone = false;
    takeTurn(() => {
      if (!gone) measure();
    });

    // Content moves after the first paint (fonts, images) and when the reader
    // opens a tab or picks an option. Re-read it then, not on a timer.
    let pending = 0;
    let measuredAt = performance.now();
    const again = () => {
      clearTimeout(pending);
      pending = 0;
      measure();
      measuredAt = performance.now();
    };
    // The first change is read at once, before the browser paints it, so a
    // snake never shows under content that has just moved. A run of changes is
    // read at most once per REMEASURE_MS, and once more when it ends.
    const changed = () => {
      if (performance.now() - measuredAt > REMEASURE_MS) again();
      else if (!pending) pending = setTimeout(again, REMEASURE_MS);
    };
    const later = () => {
      if (!pending) pending = setTimeout(again, REMEASURE_MS);
    };
    const settle = [400, 1500, 4000].map((ms) => setTimeout(again, ms));
    document.fonts?.ready.then(later);
    window.addEventListener("load", later);
    const ro = new ResizeObserver(changed);
    ro.observe(box);

    // Content can also change with no resize and no tap: a tab picked with the
    // keyboard, a message that appears. Changes inside the field are its own.
    const content = new MutationObserver((records) => {
      if (records.some((m) => !box.contains(m.target))) changed();
    });
    content.observe(page, {
      childList: true,
      subtree: true,
      characterData: true,
    });

    const root = document.documentElement;
    const still = () => reduced || root.dataset.motion === "off";

    /** The game cell under a pointer event. */
    const cellAt = (e) => {
      const r = box.getBoundingClientRect();
      return {
        x: Math.floor((e.clientX - r.left) / blockW) - 1,
        y: Math.floor((e.clientY - r.top) / gameCell) - 1,
      };
    };

    const turn = (index) => {
      if (!reverseSnake(world, index)) return;
      clearTimeout(flashTimer);
      if (!still()) {
        const { colours } = look.current;
        flash = { index, colour: colours[index % colours.length] };
        flashTimer = setTimeout(() => {
          flash = null;
          drawGame();
        }, FLASH_MS);
      }
      drawGame();
    };

    // The field itself takes no pointer events, so it listens on the section it
    // sits in. It listens for click, because a touch that starts a scroll also
    // fires pointerdown. Taps on links, buttons and fields are left alone, and
    // they may change the layout, so the content is read again after them.
    const onTap = (e) => {
      if (e.target.closest(INTERACTIVE)) {
        later();
        return;
      }
      if (!world || crowded) return;
      const { x, y } = cellAt(e);
      const hit = snakeAt(world, x, y);
      if (hit !== -1) turn(hit);
      else if (feed(world, x, y)) drawGame();
    };
    page.addEventListener("click", onTap);

    // A mouse near a snake nudges it aside. A finger does not hover.
    const onMove = (e) => {
      if (!world || e.pointerType !== "mouse") return;
      setPointer(world, still() ? null : cellAt(e));
    };
    const onLeave = () => world && setPointer(world, null);
    page.addEventListener("pointermove", onMove, { passive: true });
    page.addEventListener("pointerleave", onLeave);

    // For tests only: ?debug-snakes lists each field's live state on window.
    const debug = window.location.search.includes("debug-snakes")
      ? {
          box,
          ready: () => world !== null,
          read: () => ({
            crowded,
            blockW,
            gameCell,
            skinW,
            skinCell: cell,
            skin: skinEl.textContent,
            cols: gCols,
            rows: gRows,
            snakes: world.snakes.map((s) => ({
              alive: s.alive,
              dir: s.dir,
              body: s.alive ? s.body.map((p) => ({ ...p })) : [],
            })),
            apples: [...world.apples.values()],
            sparkles: world.sparkles.map(({ x, y }) => ({ x, y })),
            crashes: world.lastDeaths.map(({ x, y }) => ({ x, y })),
          }),
        }
      : null;
    if (debug) (window.__snakeFields ??= new Set()).add(debug);

    // Offscreen fields cost nothing.
    const io = new IntersectionObserver(
      ([e]) => {
        visible = e.isIntersecting;
        last = 0;
      },
      { rootMargin: "100px" },
    );
    io.observe(box);

    const start = () => {
      if (raf || still()) return;
      last = 0;
      raf = requestAnimationFrame(loop);
    };
    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };

    // The viewer can switch all motion off; honour it live.
    const mo = new MutationObserver(() => (still() ? stop() : start()));
    mo.observe(root, { attributes: true, attributeFilter: ["data-motion"] });

    start();

    return () => {
      gone = true;
      stop();
      clearTimeout(pending);
      clearTimeout(flashTimer);
      if (debug) window.__snakeFields.delete(debug);
      settle.forEach(clearTimeout);
      window.removeEventListener("load", later);
      page.removeEventListener("click", onTap);
      page.removeEventListener("pointermove", onMove);
      page.removeEventListener("pointerleave", onLeave);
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
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
        }}
      />
    </div>
  );
}
