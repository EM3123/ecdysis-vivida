// The snakes answer the reader: a tap turns one round, and the pointer nudges
// them aside.
import assert from "node:assert/strict";
import test from "node:test";
import {
  createWorld,
  renderLayers,
  reverseSnake,
  setPointer,
  setRocks,
  snakeAt,
  tick,
} from "../src/components/snakeGame.js";

/** One snake lying flat, heading right, with its head at (12, 10). */
function oneSnake() {
  const world = createWorld({ cols: 30, rows: 20, snakes: 1, seed: 5 });
  const s = world.snakes[0];
  s.alive = true;
  s.dir = 1;
  s.body = [12, 11, 10, 9].map((x) => ({ x, y: 10 }));
  world.apples.clear();
  return { world, s };
}

test("a turned snake's tail becomes its head and it leaves the other way", () => {
  const { world, s } = oneSnake();
  world.apples.set(10 * 30 + 15, { x: 15, y: 10 }); // food where it was going
  assert.equal(reverseSnake(world, 0), true);
  assert.deepEqual(
    s.body.map((p) => p.x),
    [9, 10, 11, 12],
  );
  assert.equal(s.dir, 3);
  tick(world);
  assert.deepEqual(s.body[0], { x: 8, y: 10 });
  for (let i = 0; i < 3; i += 1) tick(world);
  assert.deepEqual(s.body[0], { x: 5, y: 10 }, "it holds the new heading");
});

test("a bent snake heads out along its tail, not opposite its head", () => {
  const { world, s } = oneSnake();
  s.body = [
    { x: 12, y: 10 },
    { x: 11, y: 10 },
    { x: 11, y: 11 },
    { x: 11, y: 12 },
  ];
  reverseSnake(world, 0);
  assert.equal(s.dir, 2, "the tail pointed down");
});

test("turning twice puts the snake back as it was", () => {
  const { world, s } = oneSnake();
  const before = structuredClone(s.body);
  reverseSnake(world, 0);
  reverseSnake(world, 0);
  assert.deepEqual(s.body, before);
  assert.equal(s.dir, 1);
});

test("turning a missing or dead snake does nothing", () => {
  const { world, s } = oneSnake();
  assert.equal(reverseSnake(world, 7), false);
  s.alive = false;
  assert.equal(reverseSnake(world, 0), false);
});

test("a turned snake doesn't hold its heading into a rock", () => {
  const { world, s } = oneSnake();
  const rocks = new Uint8Array(30 * 20);
  rocks[10 * 30 + 7] = 1;
  setRocks(world, rocks);
  reverseSnake(world, 0);
  for (let i = 0; i < 4; i += 1) tick(world);
  assert.equal(s.alive, true);
  assert.equal(world.stats.deaths, 0);
});

test("a tap finds the snake in its cell or a neighbouring one", () => {
  const { world } = oneSnake();
  assert.equal(snakeAt(world, 10, 10), 0);
  assert.equal(snakeAt(world, 13, 11), 0);
  assert.equal(snakeAt(world, 14, 10), -1);
  world.snakes[0].alive = false;
  assert.equal(snakeAt(world, 10, 10), -1);
});

test("the snake in the tapped cell wins over one beside it", () => {
  const world = createWorld({ cols: 30, rows: 20, snakes: 2, seed: 5 });
  const lay = (s, y) => {
    s.alive = true;
    s.dir = 1;
    s.body = [12, 11, 10].map((x) => ({ x, y }));
  };
  lay(world.snakes[0], 10);
  lay(world.snakes[1], 11);
  assert.equal(snakeAt(world, 11, 11), 1);
  assert.equal(snakeAt(world, 11, 10), 0);
});

test("snakes keep further from the pointer than they would without it", () => {
  const close = (pointer) => {
    let n = 0;
    for (let seed = 1; seed <= 6; seed += 1) {
      const world = createWorld({ cols: 24, rows: 16, snakes: 3, seed });
      setPointer(world, pointer);
      for (let i = 0; i < 400; i += 1) {
        tick(world);
        for (const s of world.snakes) {
          if (s.alive && Math.hypot(s.body[0].x - 12, s.body[0].y - 8) < 3)
            n += 1;
        }
      }
    }
    return n;
  };
  const without = close(null);
  const withIt = close({ x: 12, y: 8 });
  assert.ok(withIt < without / 2, `${withIt} close steps against ${without}`);
});

test("a sparkle in a snake's cell isn't drawn over it", () => {
  const { world } = oneSnake();
  const at = (rows, x, y) => rows[y + 1].slice((x + 1) * 2, (x + 2) * 2);
  world.sparkles = [11, 20].map((x) => ({ x, y: 10, life: 9, ch: "+" }));
  const { accent } = renderLayers(world);
  assert.equal(at(accent, 11, 10), "  ");
  assert.equal(at(accent, 20, 10), " +");
});
