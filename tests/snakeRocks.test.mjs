// The snakes go round the page's content. These check the game's side of that.
import assert from "node:assert/strict";
import test from "node:test";
import {
  createWorld,
  feed,
  setRocks,
  tick,
} from "../src/components/snakeGame.js";

function rockyWorld() {
  const world = createWorld({ cols: 30, rows: 20, snakes: 3, seed: 42 });
  const rocks = new Uint8Array(30 * 20);
  for (let y = 5; y < 12; y += 1) for (let x = 4; x < 18; x += 1) rocks[y * 30 + x] = 1;
  setRocks(world, rocks);
  return { world, rocks };
}

test("no snake and no apple ends up on a rock", () => {
  const { world, rocks } = rockyWorld();
  for (let i = 0; i < 600; i += 1) {
    tick(world);
    if (i < 20) continue; // snakes that started on the rocks get a moment to leave or respawn
    for (const s of world.snakes) {
      if (!s.alive) continue;
      const h = s.body[0];
      assert.equal(rocks[h.y * 30 + h.x], 0, `head on a rock at step ${i}`);
    }
    for (const a of world.apples.values()) assert.equal(rocks[a.y * 30 + a.x], 0);
  }
});

test("a tap feeds the snakes on open ground and not on a rock", () => {
  const { world } = rockyWorld();
  assert.equal(feed(world, 25, 15), true);
  assert.ok(world.apples.has(15 * 30 + 25));
  assert.equal(feed(world, 6, 6), false);
  assert.equal(feed(world, -1, 3), false);
});

test("rocks of the wrong size are ignored", () => {
  const world = createWorld({ cols: 10, rows: 10, snakes: 1, seed: 1 });
  setRocks(world, new Uint8Array(7));
  assert.equal(world.rocks, null);
});

test("no sparkle is kept or drawn on a rock", () => {
  const world = createWorld({ cols: 30, rows: 20, snakes: 3, seed: 42 });
  for (let i = 0; i < 20; i += 1) tick(world);
  const all = new Uint8Array(30 * 20).fill(1);
  assert.ok(world.sparkles.length > 0);
  setRocks(world, all);
  assert.equal(world.sparkles.length, 0, "existing sparkles are cleared");

  const { world: w, rocks } = rockyWorld();
  let seen = 0;
  for (let i = 0; i < 600; i += 1) {
    tick(w);
    for (const sp of w.sparkles) {
      seen += 1;
      assert.equal(rocks[sp.y * 30 + sp.x], 0, `sparkle on a rock at step ${i}`);
    }
  }
  assert.ok(seen > 0, "open ground still sparkles");
});
