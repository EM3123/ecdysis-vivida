import { useEffect, useRef } from "react";
import { createWorld, feed, renderLayers, setRocks, tick } from "./snakeGame.js";

// A snakeskin field, drawn in text, with a game of snake played across it.
//
// Layers, each a <pre> sharing the box:
//   1. the skin: a scale texture (structure-based ASCII, Xu, Zhang & Wong 2010)
//      with a molt wave passing down it. Ecdysis is the shedding of an outer
//      skin, so the molt is the point of the skin.
//   2. the frame: the board's border, with the score written into its top edge
//   3. one layer per snake, each in a design colour from the band range
//   4. the accent: heads, apples and crashes, in the gold
//
// The game itself lives in snakeGame.js and is tested there. This file only
// measures, draws and times.

const RAMP = " ·:-=";
const SCALE_W = 11;
const SCALE_H = 4;
const FIELD_FPS = 14; // the molt; a background texture does not need more
const STEP_HZ = 7; // how often the snakes move: a retro game pace
const SETTLE_STEPS = 30; // run the game a little before the first paint
const MOLT_SPEED = 0.035; // rows per second the molt wave travels
const CHAR_W = 0.6; // monospace advance, as a fraction of the font size

// What the snakes keep clear of: anything a person reads or presses.
const CONTENT =
  "h1,h2,h3,h4,p,li,dl,a,button,img,svg,figure,form,input,label,summary,[data-ascii-avoid]";
const ROCK_MARGIN = 10; // px of air around each piece of content
const MAX_ROCK_SHARE = 0.72; // past this the board is too full to play on

// The five designs, as they read on cream and on ink.
const LIGHT_PALETTE = ["#1c1a3a", "#2bb5a0", "#4257f5", "#ff6a4d"];
const DARK_PALETTE = ["#ffc940", "#2bb5a0", "#ff6a4d", "#fed468"];

// Each mounted field gets its own seed, so no two play the same game.
let instances = 0;

const monoFont =
  'ui-monospace, SFMono-Regular, Menlo, Consolas, "Liberation Mono", monospace';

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
  const frameRef = useRef(null);
  const accentRef = useRef(null);
  const bodyRefs = useRef([]);

  useEffect(() => {
    const box = host.current;
    const skinEl = skinRef.current;
    const frameEl = frameRef.current;
    const accentEl = accentRef.current;
    if (!box || !skinEl || !frameEl || !accentEl) return;

    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    instances += 1;
    const seed = 1000 + instances * 7919;

    // Skin grid, in the small cell.
    let sCols = 0;
    let sRows = 0;
    // Game board, in the large cell. Two characters wide per cell, and the
    // border takes one cell on each side.
    let gCols = 0;
    let gRows = 0;
    let world = null;

    let visible = true;
    let raf = 0;
    let last = 0;
    let fieldAcc = 0;
    let stepAcc = 0;
    let t = 0;

    const drawField = () => {
      const out = [];
      const top = RAMP.length - 1;
      for (let row = 0; row < sRows; row += 1) {
        const r = row / SCALE_H;
        const band = Math.floor(r);
        const fy = r - band;
        // The molt: a soft band of brightness travelling down the field. The
        // scales it crosses are the newer skin.
        let p = row / sRows - t * MOLT_SPEED;
        p -= Math.floor(p);
        const molt = Math.exp(-(((p - 0.5) / 0.16) ** 2)) * 0.5;
        let line = "";
        for (let col = 0; col < sCols; col += 1) {
          const c = col / SCALE_W + (band % 2) * 0.5;
          const fx = c - Math.floor(c) - 0.5;
          const dome = 0.12 + 3.2 * fx * fx;
          const v = 1 - Math.abs(fy - dome) * 7.2 + molt;
          line += RAMP[Math.max(0, Math.min(top, Math.round(v * top)))];
        }
        out.push(line);
      }
      skinEl.textContent = out.join("\n");
    };

    const drawGame = () => {
      if (!world) return;
      const layers = renderLayers(world);
      frameEl.textContent = layers.frame.join("\n");
      accentEl.textContent = layers.accent.join("\n");
      layers.bodies.forEach((rows, i) => {
        const el = bodyRefs.current[i];
        if (el) el.textContent = rows.join("\n");
      });
    };

    /** Size both grids to the box. Returns true if the game board changed. */
    const measure = () => {
      const r = box.getBoundingClientRect();
      sCols = Math.max(12, Math.ceil(r.width / (cell * CHAR_W)));
      sRows = Math.max(8, Math.ceil(r.height / cell));

      const blockW = 2 * gameCell * CHAR_W;
      const nc = Math.max(8, Math.floor(r.width / blockW) - 2);
      const nr = Math.max(6, Math.floor(r.height / gameCell) - 2);
      if (world && nc === gCols && nr === gRows) return false;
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
      return true;
    };

    /** Mark the cells that sit behind the page's words and pictures. */
    function placeRocks() {
      if (!world || !box.parentElement) return;
      const r = box.getBoundingClientRect();
      const blockW = 2 * gameCell * CHAR_W;
      const cells = new Uint8Array(gCols * gRows);
      let filled = 0;
      for (const el of box.parentElement.querySelectorAll(CONTENT)) {
        if (box.contains(el) || el.closest("[aria-hidden='true']")) continue;
        const e = el.getBoundingClientRect();
        if (e.width < 4 || e.height < 4) continue;
        const x0 = Math.floor((e.left - r.left - ROCK_MARGIN) / blockW) - 1;
        const x1 = Math.floor((e.right - r.left + ROCK_MARGIN) / blockW) - 1;
        const y0 = Math.floor((e.top - r.top - ROCK_MARGIN) / gameCell) - 1;
        const y1 = Math.floor((e.bottom - r.top + ROCK_MARGIN) / gameCell) - 1;
        for (let y = Math.max(0, y0); y <= Math.min(gRows - 1, y1); y += 1) {
          for (let x = Math.max(0, x0); x <= Math.min(gCols - 1, x1); x += 1) {
            if (!cells[y * gCols + x]) filled += 1;
            cells[y * gCols + x] = 1;
          }
        }
      }
      setRocks(world, filled / cells.length > MAX_ROCK_SHARE ? null : cells);
    }

    // A tap or click on empty page drops an apple there, and the snakes go
    // for it. Taps on links, buttons and fields are left alone.
    const onFeed = (e) => {
      if (!world || e.target.closest("a,button,input,label,summary,select,textarea")) return;
      const r = box.getBoundingClientRect();
      const x = Math.floor((e.clientX - r.left) / (2 * gameCell * CHAR_W)) - 1;
      const y = Math.floor((e.clientY - r.top) / gameCell) - 1;
      if (feed(world, x, y)) drawGame();
    };
    const feedHost = box.parentElement;
    feedHost?.addEventListener("pointerdown", onFeed);
    // Fonts and images land after the first paint and move the content.
    const rockTimer = setInterval(placeRocks, 1500);

    const loop = (now) => {
      raf = requestAnimationFrame(loop);
      if (!visible) return;
      if (!last) last = now;
      const dt = Math.min((now - last) / 1000, 0.1);
      last = now;
      t += dt;

      fieldAcc += dt;
      if (fieldAcc >= 1 / FIELD_FPS) {
        fieldAcc = 0;
        drawField();
      }

      stepAcc += dt;
      const stepDur = 1 / STEP_HZ;
      if (stepAcc >= stepDur) {
        stepAcc %= stepDur;
        tick(world);
        drawGame();
      }
    };

    measure();
    drawField();
    drawGame();

    const ro = new ResizeObserver(() => {
      const changed = measure();
      if (!changed) placeRocks();
      drawField();
      if (changed) drawGame();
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
      clearInterval(rockTimer);
      feedHost?.removeEventListener("pointerdown", onFeed);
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
    mixBlendMode: dark ? "screen" : "multiply",
  };
  const gameStyle = {
    margin: 0,
    position: "absolute",
    inset: 0,
    fontSize: `${gameCell}px`,
    lineHeight: 1,
    fontFamily: monoFont,
    whiteSpace: "pre",
    letterSpacing: 0,
    fontWeight: 700,
    mixBlendMode: dark ? "screen" : "multiply",
  };

  return (
    <div
      ref={host}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden select-none ${className}`}
    >
      <pre ref={skinRef} style={{ ...skinStyle, color, opacity }} />
      <pre
        ref={frameRef}
        style={{
          ...gameStyle,
          color,
          // The board's border and score are hidden unless a page asks for them:
          // on a page of text they read as stray lines.
          opacity: frameOpacity ?? 0,
        }}
      />
      {colours.slice(0, count).map((c, i) => (
        <pre
          key={`body-${i}`}
          ref={(el) => {
            bodyRefs.current[i] = el;
          }}
          style={{ ...gameStyle, color: c, opacity: snakeOpacity }}
        />
      ))}
      <pre
        ref={accentRef}
        style={{ ...gameStyle, color: accentColour, opacity: snakeOpacity }}
      />
    </div>
  );
}
