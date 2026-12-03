import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  COLOR_TOKENS,
  SCALE_TOKENS,
  SEMANTIC_TOKENS,
} from "../src/data/tokens.js";
import { contrastRatio } from "../src/lib/contrast.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const css = readFileSync(join(root, "src/index.css"), "utf8");

const palette = Object.fromEntries(
  COLOR_TOKENS.map((t) => [t.name, t.value.toLowerCase()]),
);
const roleByName = Object.fromEntries(SEMANTIC_TOKENS.map((t) => [t.name, t]));
const resolve = (role) => palette[roleByName[role]?.ref ?? role];

test("every semantic role is declared in the stylesheet and points at the palette it claims", () => {
  for (const role of SEMANTIC_TOKENS) {
    const re = new RegExp(
      `--color-${role.name}:\\s*var\\(--color-${role.ref}\\);`,
    );
    assert.match(
      css,
      re,
      `--color-${role.name} must reference --color-${role.ref}`,
    );
  }
});

test("every semantic role refers to a palette token that exists", () => {
  for (const role of SEMANTIC_TOKENS) {
    assert.ok(
      palette[role.ref],
      `${role.name} points at a missing palette token (${role.ref})`,
    );
  }
});

test("every role's background is itself a role, so the pair can be checked", () => {
  for (const role of SEMANTIC_TOKENS) {
    if (role.bg) {
      assert.ok(
        roleByName[role.bg],
        `${role.name} is set on ${role.bg}, which is not a role`,
      );
    }
  }
});

test("text roles clear 4.5:1 on the surface they are set on", () => {
  const failing = [];
  for (const role of SEMANTIC_TOKENS) {
    if (role.kind !== "text") continue;
    const ratio = contrastRatio(resolve(role.name), resolve(role.bg));
    if (ratio < 4.5)
      failing.push(`${role.name} ${ratio.toFixed(2)}:1 on ${role.bg}`);
  }
  assert.deepEqual(failing, []);
});

test("control borders and focus rings clear 3:1 on the canvas (WCAG 1.4.11)", () => {
  for (const name of ["rule-strong", "focus"]) {
    const role = roleByName[name];
    const ratio = contrastRatio(resolve(name), resolve(role.bg));
    assert.ok(ratio >= 3, `${name} is ${ratio.toFixed(2)}:1 on ${role.bg}`);
  }
});

test("every scale token the system names is declared in the stylesheet", () => {
  for (const names of Object.values(SCALE_TOKENS)) {
    for (const n of names) {
      const base = n.replace(
        /^(text|radius|shadow|ease|container|tracking)-/,
        "",
      );
      const prefix = n.split("-")[0];
      const declared = new RegExp(`--${prefix}-${base.replace(/-/g, "-")}\\b`);
      assert.match(
        css,
        declared,
        `${n} is named in tokens.js but not declared in index.css`,
      );
    }
  }
});

test("display sizes grow with the viewport: each one is a clamp() between a phone and a desktop size", () => {
  for (const size of ["xl", "l", "m", "s"]) {
    const line = new RegExp(
      `--text-display-${size}:\\s*clamp\\(([^)]+)\\)`,
    ).exec(css);
    assert.ok(line, `text-display-${size} must be fluid`);
    const parts = line[1].split(",").map((p) => p.trim());
    assert.equal(
      parts.length,
      3,
      `text-display-${size} has a min, a preferred size and a max`,
    );
    assert.match(parts[0], /rem$/);
  }
});

test("the display scale steps down: xl is the largest, s the smallest", () => {
  const minOf = (size) => {
    const m = new RegExp(
      `--text-display-${size}:\\s*clamp\\(([\\d.]+)rem`,
    ).exec(css);
    return Number(m[1]);
  };
  assert.ok(minOf("xl") > minOf("l"));
  assert.ok(minOf("l") > minOf("m"));
  assert.ok(minOf("m") > minOf("s"));
});
