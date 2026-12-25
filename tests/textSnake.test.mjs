import { test } from "node:test";
import assert from "node:assert/strict";
import {
  createSnake,
  drawCells,
  GLYPHS,
  moveSnake,
} from "../src/components/textSnake.js";

const run = (s, seconds, pointer) => {
  for (let i = 0; i < seconds * 30; i++) moveSnake(s, 1 / 30, pointer);
};

test("left alone, the snake stays on the page", () => {
  const s = createSnake(640, 550);
  for (let i = 0; i < 30 * 60; i++) {
    moveSnake(s, 1 / 30, null);
    assert.ok(s.x > 0 && s.x < s.w && s.y > 0 && s.y < s.h, `at ${s.x},${s.y}`);
  }
});

test("it goes to the pointer and stops near it", () => {
  const s = createSnake(640, 550);
  run(s, 8, [200, 300]);
  assert.ok(Math.hypot(s.x - 200, s.y - 300) < s.r * 4);
});

test("it eats an apple wherever it is dropped", () => {
  for (const apple of [
    [5, 5],
    [320, 275],
    [635, 545],
    [600, 20],
  ]) {
    const s = createSnake(640, 550);
    s.apple = apple;
    run(s, 15, null);
    assert.equal(s.meals, 1, `apple at ${apple}`);
  }
});

test("every cell it draws is a known character on the page", () => {
  const s = createSnake(320, 275);
  const cells = drawCells(s, 6.4, 10);
  assert.ok(cells.length > 400);
  for (let i = 0; i < cells.length; i += 4) {
    assert.ok(cells[i + 2] < GLYPHS.length);
    assert.ok(cells[i + 3] < 20);
  }
});
