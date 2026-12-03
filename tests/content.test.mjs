import { test } from "node:test";
import assert from "node:assert/strict";
import { FAQ } from "../src/data/faq.js";
import {
  ROADMAP,
  ROADMAP_STATUS,
  roadmapProgress,
} from "../src/data/roadmap.js";
import { NOTES } from "../src/components/notes.js";

// Content rules. These are the claims a medical-adjacent product must never
// make, checked on every answer, label and note the site publishes. A failure
// here means a sentence has drifted past what the evidence supports.

const FORBIDDEN = [
  "hipaa compliant",
  "fda approved",
  "fda cleared",
  "guarantee",
  "clinically proven",
  "saves lives",
  "medical grade",
];

const PUBLIC_COPY = [
  ...FAQ.flatMap((f) => [f.q, f.a]),
  ...ROADMAP.flatMap((s) => [
    s.title,
    s.summary,
    ...s.items.map((i) => i.label),
  ]),
  ...NOTES.map((n) => n.claim),
];

test("no published sentence makes a forbidden claim", () => {
  for (const text of PUBLIC_COPY) {
    const lower = text.toLowerCase();
    for (const bad of FORBIDDEN) {
      assert.ok(!lower.includes(bad), `"${bad}" appears in: ${text}`);
    }
  }
});

test("FAQ questions are unique and every answer is a full sentence", () => {
  const qs = FAQ.map((f) => f.q);
  assert.equal(new Set(qs).size, qs.length);
  for (const f of FAQ) {
    assert.match(f.q, /\?$/, `question must end with ?: ${f.q}`);
    assert.match(f.a, /[.!?]$/, `answer must end with punctuation: ${f.q}`);
  }
});

test("every FAQ answer that describes an unfinished thing says so", () => {
  // Words that describe something not yet built. An answer that uses one must
  // also say it is planned, still being tested, or still being designed.
  const unfinished =
    /\b(planned|still being|being tested|still to be|being designed|will not)\b/i;
  const claimsFinished = /\b(rewrite|subscription|wear test|alert)\b/i;
  for (const f of FAQ) {
    if (claimsFinished.test(f.a)) {
      assert.match(
        f.a,
        unfinished,
        `answer names an unfinished feature without saying so: ${f.q}`,
      );
    }
  }
});

test("roadmap statuses are one of the declared values", () => {
  for (const s of ROADMAP) {
    for (const i of s.items) {
      assert.ok(
        i.status in ROADMAP_STATUS,
        `${i.label} has status ${i.status}`,
      );
    }
  }
});

test("roadmap progress counts only the items marked done", () => {
  const p = roadmapProgress();
  const all = ROADMAP.flatMap((s) => s.items);
  assert.equal(p.total, all.length);
  assert.equal(p.done, all.filter((i) => i.status === "done").length);
  assert.equal(p.percent, Math.round((p.done / p.total) * 100));
});

test("every roadmap stage has at least one item and a summary", () => {
  for (const s of ROADMAP) {
    assert.ok(s.items.length > 0, `stage ${s.stage} has items`);
    assert.ok(s.summary.length > 20, `stage ${s.stage} has a summary`);
  }
});

test("notes are numbered from 1 with no gaps or duplicates", () => {
  const ids = NOTES.map((n) => n.id);
  assert.deepEqual(
    ids,
    ids.map((_, i) => i + 1),
  );
});

test("every note declares a known status", () => {
  for (const n of NOTES) {
    assert.ok(
      ["cited", "pending", "internal"].includes(n.status),
      `note ${n.id}`,
    );
  }
});
