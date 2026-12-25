import assert from "node:assert/strict";
import test from "node:test";
import { createSkin, DETAILS, GLYPHS, glyphCode, markAt } from "../src/home/skin.js";

const rowText = (skin, r, from, n) =>
  Array.from({ length: n }, (_, k) => skin.letterAt(from - k, r)).join("");

test("every letter and mark the band can show is in the glyph sheet", () => {
  for (const ch of DETAILS) assert.ok(GLYPHS.includes(ch), ch);
  for (let c = 0; c < 20; c += 1)
    for (let r = -7; r <= 7; r += 1) assert.ok(GLYPHS.includes(markAt(c, r)));
  assert.equal(glyphCode("é"), GLYPHS.indexOf("É"));
  assert.equal(glyphCode("\u{1F40D}"), 0);
  assert.ok(new Set(GLYPHS).size === [...GLYPHS].length && [...GLYPHS].length <= 144);
});

test("the name reads from left to right on both runs of the band", () => {
  const skin = createSkin(110, 15);
  skin.setTurn(50);
  skin.setMessage("Maya");
  assert.match(rowText(skin, 0, 45, 14), /MAYA /);
  const after = Array.from({ length: 14 }, (_, k) => skin.letterAt(55 + k, 0)).join("");
  assert.match(after, /MAYA /);
});

test("a scale wakes to its letter and goes back to its mark", () => {
  const skin = createSkin(110, 15);
  const at = (7 * 110 + 20) * 4;
  assert.equal(skin.data[at], glyphCode(markAt(20, 0)));
  skin.excite(20, 0, 1);
  for (let i = 0; i < 40; i += 1) skin.step(1 / 60, i / 60);
  assert.equal(skin.data[at], glyphCode(skin.letterAt(20, 0)));
  for (let i = 0; i < 200; i += 1) skin.step(1 / 60, 1 + i / 60);
  assert.equal(skin.data[at], glyphCode(markAt(20, 0)));
});

test("an empty name still leaves something to read", () => {
  const skin = createSkin(110, 15);
  skin.setMessage("");
  assert.match(rowText(skin, 0, 45, 8), /SAM /);
});
