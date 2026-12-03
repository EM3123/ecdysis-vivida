import { test } from "node:test";
import assert from "node:assert/strict";
import {
  cardText,
  CARD_FIELDS,
  CARD_LIMITS,
  emptyCard,
  finderView,
  normalizeCard,
  validateCard,
} from "../src/lib/card.js";

const complete = {
  name: "Ada Lovelace",
  dob: "2015-03-02",
  conditions: "Autism",
  allergies: "Peanuts",
  medications: "",
  contact: "Grace, grandmother",
  phone: "+1 (412) 555-0100",
  notes: "Likes trains. Covers ears near loud noise.",
};

test("every field has a limit and a unique key", () => {
  const keys = CARD_FIELDS.map((f) => f.key);
  assert.equal(new Set(keys).size, keys.length);
  for (const f of CARD_FIELDS) assert.ok(f.max > 0, `${f.key} has a limit`);
  assert.equal(CARD_LIMITS.name, 40);
});

test("normalizing trims, collapses spaces, and clamps every field to its limit", () => {
  const out = normalizeCard({
    name: "   Ada    Lovelace  ",
    notes: "x".repeat(500),
  });
  assert.equal(out.name, "Ada Lovelace");
  assert.equal(out.notes.length, CARD_LIMITS.notes);
  assert.equal(
    normalizeCard({}).phone,
    "",
    "missing fields become empty strings",
  );
});

test("a complete card validates with no blockers", () => {
  const v = validateCard(complete);
  assert.equal(v.ok, true);
  assert.deepEqual(v.blockers, []);
});

test("the required fields block a card that is missing them", () => {
  const v = validateCard({ ...emptyCard(), notes: "hello" });
  assert.equal(v.ok, false);
  const keys = v.blockers.map((b) => b.key);
  assert.ok(keys.includes("name"));
  assert.ok(keys.includes("contact"));
  assert.ok(keys.includes("phone"));
  assert.ok(!keys.includes("notes"), "optional fields never block");
});

test("a malformed phone and date are blockers, with a clear message", () => {
  const v = validateCard({ ...complete, phone: "call me", dob: "March 2015" });
  const messages = v.blockers.map((b) => b.message).join(" ");
  assert.match(messages, /Phone should be/);
  assert.match(messages, /YYYY-MM-DD/);
});

test("a card with no medical detail gets a warning, not a blocker", () => {
  const v = validateCard({
    ...complete,
    conditions: "",
    allergies: "",
    medications: "",
  });
  assert.equal(v.ok, true);
  assert.ok(v.warnings.some((w) => w.key === "medical"));
});

test("the tag text drops empty fields and keeps the version line", () => {
  const text = cardText({ ...complete, medications: "" });
  assert.ok(text.startsWith("VIVIDA 1\n"));
  assert.match(text, /^NAME: Ada Lovelace$/m);
  assert.doesNotMatch(text, /MEDICATIONS/);
});

test("the finder view groups fields and hides empty groups", () => {
  const view = finderView({
    ...complete,
    conditions: "",
    allergies: "",
    medications: "",
  });
  const titles = view.map((g) => g.title);
  assert.ok(titles.includes("Who this is"));
  assert.ok(titles.includes("Call"));
  assert.ok(!titles.includes("Medical"), "a group with no rows is dropped");
  for (const g of view) assert.ok(g.rows.length > 0);
});

test("an empty card shows nothing to the finder", () => {
  assert.deepEqual(finderView(emptyCard()), []);
});
