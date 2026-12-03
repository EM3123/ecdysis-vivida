// Runs the real snake module for a long game and checks the rules hold.
// Usage: node scripts/test-snake.mjs
import { createWorld, tick, render, recklessness } from "../src/components/snakeGame.js";

let failures = 0;
const check = (ok, msg) => {
  console.log(`${ok ? "PASS" : "FAIL"}  ${msg}`);
  if (!ok) failures += 1;
};

const COLS = 80;
const ROWS = 40;
const STEPS_PER_SEC = 7;

// A long game: 15 simulated minutes, several seeds.
const SEEDS = [7, 42, 1337];
const DURATION_STEPS = 15 * 60 * STEPS_PER_SEC;

const wrapDist = (a, b, n) => {
  const d = Math.abs(a - b);
  return Math.min(d, n - d);
};

for (const seed of SEEDS) {
  const w = createWorld({ cols: COLS, rows: ROWS, snakes: 4, seed, stepsPerSecond: STEPS_PER_SEC });

  let firstEat = null;
  let firstDeathTime = null;
  let firstOtherDeathTime = null;
  let minAliveSeen = Infinity;
  let maxAliveSeen = 0;
  let integrityBreaks = 0;
  let overlapBreaks = 0;
  let appleShortfall = 0;
  let crashFrames = 0;

  for (let i = 0; i < DURATION_STEPS; i += 1) {
    tick(w);
    if (i % 5 === 0 && render(w).some((row) => row.includes("X"))) crashFrames += 1;

    if (firstEat === null && w.stats.eaten > 0) firstEat = w.t;
    if (firstDeathTime === null && w.stats.deaths > 0) firstDeathTime = w.t;
    if (firstOtherDeathTime === null && w.stats.byOther > 0) firstOtherDeathTime = w.t;

    const alive = w.snakes.filter((s) => s.alive).length;
    minAliveSeen = Math.min(minAliveSeen, alive);
    maxAliveSeen = Math.max(maxAliveSeen, alive);

    // Body integrity, sampled: every living snake is a connected chain with no
    // repeated cell.
    if (i % 10 === 0) {
      for (const s of w.snakes) {
        if (!s.alive) continue;
        const seen = new Set();
        for (let j = 0; j < s.body.length; j += 1) {
          const c = s.body[j];
          const k = c.y * COLS + c.x;
          if (seen.has(k)) overlapBreaks += 1;
          seen.add(k);
          if (j > 0) {
            const p = s.body[j - 1];
            const adj =
              wrapDist(p.x, c.x, COLS) + wrapDist(p.y, c.y, ROWS) === 1;
            if (!adj) integrityBreaks += 1;
          }
        }
      }
      // Apples should stay near the target so the field never goes bare.
      if (w.apples.size < 6) appleShortfall += 1;
    }
  }

  const r = recklessness(w);
  console.log(`\n-- seed ${seed}: ${(DURATION_STEPS / STEPS_PER_SEC / 60).toFixed(0)} min simulated --`);
  console.log(`   eaten ${w.stats.eaten}, deaths ${w.stats.deaths} (into a body ${w.stats.byOther}, head-on ${w.stats.headOn}, own body ${w.stats.self})`);
  console.log(`   first apple eaten at ${firstEat?.toFixed(1)}s, first death at ${firstDeathTime?.toFixed(1)}s, first snake-on-snake death at ${firstOtherDeathTime?.toFixed(1)}s`);
  console.log(`   alive snakes range ${minAliveSeen}..${maxAliveSeen}, final recklessness ${r.toFixed(2)}`);

  check(w.stats.eaten > 50, "bots eat apples over a long game");
  check(firstEat !== null && firstEat < 30, "first apple is eaten early");
  check(minAliveSeen >= 1, "at least one snake is always alive (respawn works)");
  check(integrityBreaks === 0, "every living body is a connected chain");
  check(overlapBreaks === 0, "no body overlaps itself");
  check(appleShortfall < 5, "apples stay stocked");
  check(w.stats.deaths > 0, "snakes do run into each other and die");
  check(firstOtherDeathTime !== null && firstOtherDeathTime >= w.grace, `snake-on-snake collisions wait for the grace period (first at ${firstOtherDeathTime?.toFixed(1)}s, grace ${w.grace}s)`);
  check(w.stats.byOther > 0, "some deaths are a snake running into another snake's body");
  check(crashFrames > 0, "crashes are drawn as X on the frame they happen");
}

// The render helper is what the page actually displays. Check the glyphs.
const sample = createWorld({ cols: 60, rows: 20, snakes: 3, seed: 9 });
for (let i = 0; i < 40; i += 1) tick(sample);
const text = render(sample).join("\n");
check(text.includes("%"), "apples render as %");
check(/[\^>v<]/.test(text), "snake heads render as direction arrows");
check(text.includes("o"), "snake bodies render as o");
check(render(sample).every((row) => row.length === 60), "rendered rows are exactly the grid width");

console.log(failures === 0 ? "\nall checks passed" : `\n${failures} check(s) FAILED`);
process.exit(failures === 0 ? 0 : 1);
