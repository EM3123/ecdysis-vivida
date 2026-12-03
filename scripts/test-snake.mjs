// Runs the real snake module for a long game and checks the rules hold.
// Usage: npm run test:snake
import {
  createWorld,
  render,
  renderLayers,
  tick,
  recklessness,
} from "../src/components/snakeGame.js";

let failures = 0;
const check = (ok, msg) => {
  console.log(`${ok ? "PASS" : "FAIL"}  ${msg}`);
  if (!ok) failures += 1;
};

const COLS = 60;
const ROWS = 26;
const STEPS_PER_SEC = 7;
const SEEDS = [7, 42, 1337];
const DURATION_STEPS = 15 * 60 * STEPS_PER_SEC;

const HEADS = ["^^", "@>", "vv", "<@"];
const BODIES = ["/\\", "\\/"];

for (const seed of SEEDS) {
  const w = createWorld({
    cols: COLS,
    rows: ROWS,
    snakes: 4,
    seed,
    stepsPerSecond: STEPS_PER_SEC,
  });

  let firstEat = null;
  let firstOtherDeathTime = null;
  let minAlive = Infinity;
  let maxAlive = 0;
  let outOfBounds = 0;
  let integrityBreaks = 0;
  let overlapBreaks = 0;
  let appleShortfall = 0;
  let crashFrames = 0;

  for (let i = 0; i < DURATION_STEPS; i += 1) {
    tick(w);

    if (i % 5 === 0 && render(w).some((row) => row.includes("XX"))) {
      crashFrames += 1;
    }
    if (firstEat === null && w.stats.eaten > 0) firstEat = w.t;
    if (firstOtherDeathTime === null && w.stats.byOther > 0) {
      firstOtherDeathTime = w.t;
    }

    const alive = w.snakes.filter((s) => s.alive).length;
    minAlive = Math.min(minAlive, alive);
    maxAlive = Math.max(maxAlive, alive);

    // Sampled: every living body is connected, on the board, and not
    // overlapping itself. Walls mean adjacency is a plain distance of one.
    if (i % 10 === 0) {
      for (const s of w.snakes) {
        if (!s.alive) continue;
        const seen = new Set();
        for (let j = 0; j < s.body.length; j += 1) {
          const c = s.body[j];
          if (c.x < 0 || c.y < 0 || c.x >= COLS || c.y >= ROWS)
            outOfBounds += 1;
          const k = c.y * COLS + c.x;
          if (seen.has(k)) overlapBreaks += 1;
          seen.add(k);
          if (j > 0) {
            const p = s.body[j - 1];
            if (Math.abs(p.x - c.x) + Math.abs(p.y - c.y) !== 1) {
              integrityBreaks += 1;
            }
          }
        }
      }
      if (w.apples.size < 6) appleShortfall += 1;
    }
  }

  console.log(
    `\n-- seed ${seed}: ${(DURATION_STEPS / STEPS_PER_SEC / 60).toFixed(0)} min simulated --`,
  );
  console.log(
    `   eaten ${w.stats.eaten}, deaths ${w.stats.deaths} (into a body ${w.stats.byOther}, head-on ${w.stats.headOn}, own body ${w.stats.self}, a wall ${w.stats.wall})`,
  );
  console.log(
    `   first apple at ${firstEat?.toFixed(1)}s, first snake-on-snake death at ${firstOtherDeathTime?.toFixed(1)}s, alive ${minAlive}..${maxAlive}, final recklessness ${recklessness(w).toFixed(2)}`,
  );

  check(w.stats.eaten > 50, "bots eat apples over a long game");
  check(firstEat !== null && firstEat < 30, "first apple is eaten early");
  check(minAlive >= 1, "at least one snake is always alive (respawn works)");
  check(outOfBounds === 0, "no snake ever occupies a cell outside the walls");
  check(integrityBreaks === 0, "every living body is a connected chain");
  check(overlapBreaks === 0, "no body overlaps itself");
  check(appleShortfall < 5, "apples stay stocked");
  check(w.stats.deaths > 0, "snakes do run into things and die");
  check(
    firstOtherDeathTime !== null && firstOtherDeathTime >= w.grace,
    `snake-on-snake collisions wait for the grace period (first at ${firstOtherDeathTime?.toFixed(1)}s, grace ${w.grace}s)`,
  );
  check(
    w.stats.byOther > 0,
    "some deaths are a snake running into another snake",
  );
  check(crashFrames > 0, "crashes are drawn as XX on the frame they happen");
}

// The rendering is what the page displays, so check its shape and glyphs.
const sample = createWorld({ cols: 30, rows: 12, snakes: 3, seed: 9 });
for (let i = 0; i < 60; i += 1) tick(sample);
const rows = render(sample);
const text = rows.join("");
check(rows.length === 12 + 2, "the board has its border: rows = playable + 2");
check(
  rows.every((r) => r.length === (30 + 2) * 2),
  "every row is the full width, two characters per cell",
);
check(text.includes("()"), "apples render as ()");
check(
  HEADS.some((h) => text.includes(h)),
  "snake heads render with eyes facing the way they move",
);
check(
  BODIES.some((b) => text.includes(b)),
  "snake bodies render as scale ribbing",
);
check(text.includes("++") && text.includes("--"), "the border is drawn");

const layers = renderLayers(sample);
check(layers.frame[0].includes("SNAKE"), "the top border carries the score");
check(
  layers.bodies.length === 3,
  "each snake has its own body layer, so each can take a band colour",
);
check(
  layers.frame.length === layers.accent.length,
  "frame and accent layers line up",
);

console.log(
  failures === 0 ? "\nall checks passed" : `\n${failures} check(s) FAILED`,
);
process.exit(failures === 0 ? 0 : 1);
