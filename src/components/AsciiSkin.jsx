import { useEffect, useRef } from "react";
import { createWorld, render, tick } from "./snakeGame.js";

// A snakeskin field, rendered as text, with a game of snake played across it.
//
// Two layers, two <pre> elements sharing one grid, so each can carry its own
// colour without wrapping thousands of characters in spans:
//   1. the skin: a scale field (structure-based ASCII, Xu, Zhang & Wong 2010),
//      characters tracing each scale's arc, with a molt wave passing down it
//   2. the game: bot snakes hunting apples, avoiding each other, and eventually
//      running into each other. The rules live in snakeGame.js and are tested
//      there, so this file only draws and times.
//
// Ecdysis is the shedding of an outer skin, so the molt is the point of the
// skin, and the snakes are the animal the brand is named for.

const RAMP = " ·:-=";
const SCALE_W = 11;
const SCALE_H = 4;
const FIELD_FPS = 14; // the molt wave; a background texture doesn't need more
const STEP_HZ = 7; // how often the snakes move: a retro game pace
const SETTLE_STEPS = 30; // run the game a little before the first paint
const MOLT_SPEED = 0.035; // rows per second the molt wave travels

// Each mounted instance gets its own seed so no two fields play the same game.
let instances = 0;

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
  const gameRef = useRef(null);

  useEffect(() => {
    const box = host.current;
    const skinEl = skinRef.current;
    const gameEl = gameRef.current;
    if (!box || !skinEl || !gameEl) return;

    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    const charW = cell * 0.6;
    const charH = cell;

    instances += 1;
    const seed = 1000 + instances * 7919;

    let cols = 0;
    let rows = 0;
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
      for (let row = 0; row < rows; row += 1) {
        const r = row / SCALE_H;
        const band = Math.floor(r);
        const fy = r - band;
        // The molt: a soft band of brightness travelling down the field. The
        // scales it crosses are the newer skin, so it reads as shedding.
        let p = row / rows - t * MOLT_SPEED;
        p -= Math.floor(p);
        const molt = Math.exp(-(((p - 0.5) / 0.16) ** 2)) * 0.5;
        let line = "";
        for (let col = 0; col < cols; col += 1) {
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
      if (world) gameEl.textContent = render(world).join("\n");
    };

    /** Size the grid to the box. Returns true if the grid changed. */
    const measure = () => {
      const r = box.getBoundingClientRect();
      const nc = Math.max(12, Math.ceil(r.width / charW));
      const nr = Math.max(8, Math.ceil(r.height / charH));
      if (world && nc === cols && nr === rows) return false;
      cols = nc;
      rows = nr;
      world = createWorld({
        cols,
        rows,
        snakes,
        seed,
        stepsPerSecond: STEP_HZ,
      });
      for (let i = 0; i < SETTLE_STEPS; i += 1) tick(world);
      return true;
    };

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
      if (measure()) {
        drawField();
        drawGame();
      }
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
        ref={gameRef}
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
