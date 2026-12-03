import { test } from "node:test";
import assert from "node:assert/strict";
import {
  bestOn,
  contrastRatio,
  grade,
  hexToRgb,
  luminance,
} from "../src/lib/contrast.js";

// Reference values from the WCAG 2.2 definitions, worked by hand.

test("hex parsing accepts six and three digits, with or without the hash", () => {
  assert.deepEqual(hexToRgb("#ff8000"), { r: 255, g: 128, b: 0 });
  assert.deepEqual(hexToRgb("f80"), { r: 255, g: 136, b: 0 });
  assert.throws(() => hexToRgb("#12345"), RangeError);
  assert.throws(() => hexToRgb("blue"), RangeError);
});

test("luminance runs from black at 0 to white at 1", () => {
  assert.equal(luminance("#000000"), 0);
  assert.equal(luminance("#ffffff"), 1);
});

test("black on white is the maximum contrast, 21 to 1", () => {
  assert.equal(contrastRatio("#000000", "#ffffff"), 21);
});

test("contrast is symmetric and never below 1", () => {
  const a = contrastRatio("#1c1a3a", "#fef7ee");
  const b = contrastRatio("#fef7ee", "#1c1a3a");
  assert.equal(a, b);
  assert.ok(contrastRatio("#777777", "#777777") === 1);
});

test("the classic borderline grey, #777 on white, sits just under 4.5 to 1", () => {
  const r = contrastRatio("#777777", "#ffffff");
  assert.ok(r > 4.4 && r < 4.5, `got ${r}`);
  assert.equal(grade(r).text, false, "so it fails body text");
  assert.equal(grade(r).large, true, "but passes large text");
});

test("the grades follow the WCAG thresholds exactly", () => {
  assert.deepEqual(grade(4.5), {
    ratio: 4.5,
    text: true,
    large: true,
    ui: true,
  });
  assert.deepEqual(grade(3), { ratio: 3, text: false, large: true, ui: true });
  assert.deepEqual(grade(2.99), {
    ratio: 2.99,
    text: false,
    large: false,
    ui: false,
  });
});

test("bestOn picks the candidate with the most contrast", () => {
  assert.equal(bestOn("#1c1a3a", ["#1c1a3a", "#fffdf8"]), "#fffdf8");
  assert.equal(bestOn("#fffdf8", ["#fffdf8", "#14122c"]), "#14122c");
});
