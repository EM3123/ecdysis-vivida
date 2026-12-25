import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  COLOR_TOKENS,
  MOTION_TOKENS,
  requiredRatio,
  TYPE_TOKENS,
} from "../src/data/tokens.js";
import { contrastRatio } from "../src/lib/contrast.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const css = readFileSync(join(root, "src/index.css"), "utf8");

// The @theme block is the source of truth. Parse it, so the design-system page
// cannot show a colour the stylesheet no longer uses, or hide one it does.
const themeBlock = /@theme\s*\{([\s\S]*?)\}/.exec(css)?.[1] ?? "";
const declared = new Map(
  [...themeBlock.matchAll(/--color-([a-z0-9-]+):\s*(#[0-9a-f]{6});/gi)].map(
    (m) => [m[1], m[2].toLowerCase()],
  ),
);

test("the @theme block declares colours in the expected form", () => {
  assert.ok(declared.size >= 20, `found ${declared.size} colour tokens`);
});

test("every colour the page lists exists in the stylesheet, with the same value", () => {
  for (const t of COLOR_TOKENS) {
    assert.ok(declared.has(t.name), `${t.name} is not declared in index.css`);
    assert.equal(
      t.value.toLowerCase(),
      declared.get(t.name),
      `${t.name} value differs from index.css`,
    );
  }
});

test("every colour in the stylesheet is listed on the page", () => {
  const listed = new Set(COLOR_TOKENS.map((t) => t.name));
  for (const name of declared.keys()) {
    assert.ok(
      listed.has(name),
      `${name} is in index.css but missing from src/data/tokens.js`,
    );
  }
});

test("the two font tokens match the stylesheet", () => {
  // Plain Zero draws one character and stands in front of both.
  const serif = /--font-serif:\s*(?:"Plain Zero",\s*)?"([^"]+)"/.exec(css)?.[1];
  const sans = /--font-sans:\s*(?:"Plain Zero",\s*)?"([^"]+)"/.exec(css)?.[1];
  assert.equal(TYPE_TOKENS.find((t) => t.name === "font-serif").value, serif);
  assert.equal(TYPE_TOKENS.find((t) => t.name === "font-sans").value, sans);
});

test("every token has a stated use", () => {
  for (const t of [...COLOR_TOKENS, ...TYPE_TOKENS, ...MOTION_TOKENS]) {
    assert.ok(t.use && t.use.length > 3, `${t.name} needs a use`);
  }
});

test("every text token clears the contrast its use requires, on its surface", () => {
  // Body text needs 4.5:1, display and large text 3:1. A failure here is a bug
  // in the palette, and the design-system page would show it in red.
  const failing = COLOR_TOKENS.filter((t) => {
    const need = requiredRatio(t);
    return need !== null && contrastRatio(t.value, t.on) < need;
  });
  assert.deepEqual(
    failing.map(
      (t) =>
        `${t.name} ${contrastRatio(t.value, t.on).toFixed(2)}:1 needs ${requiredRatio(t)}`,
    ),
    [],
  );
});

test("the requirement is derived from the use, never set by hand", () => {
  assert.equal(requiredRatio({ use: "Body copy" }), 4.5);
  assert.equal(requiredRatio({ use: "Display text only (3:1)" }), 3);
  assert.equal(requiredRatio({ use: "Snakes, markers, fills" }), null);
});
