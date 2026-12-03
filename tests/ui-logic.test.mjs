import { test } from "node:test";
import assert from "node:assert/strict";
import {
  clamp,
  cx,
  describedBy,
  NAV_KEYS,
  nextIndex,
  pendingLabel,
  percentOf,
  statusTone,
  tabIds,
} from "../src/ui/logic.js";

test("cx joins class names and drops anything falsy", () => {
  assert.equal(cx("a", false, null, undefined, "", "b"), "a b");
  assert.equal(cx(), "");
});

test("arrow keys wrap at both ends, which is how tab lists behave", () => {
  assert.equal(nextIndex(0, "ArrowRight", 3), 1);
  assert.equal(nextIndex(2, "ArrowRight", 3), 0);
  assert.equal(nextIndex(0, "ArrowLeft", 3), 2);
  assert.equal(nextIndex(1, "ArrowDown", 3), 2);
  assert.equal(nextIndex(1, "ArrowUp", 3), 0);
});

test("Home and End jump to the ends of the list", () => {
  assert.equal(nextIndex(2, "Home", 5), 0);
  assert.equal(nextIndex(1, "End", 5), 4);
});

test("keys the widget does not handle leave the index where it is", () => {
  assert.equal(nextIndex(2, "a", 5), 2);
  assert.equal(nextIndex(2, "Enter", 5), 2);
  assert.ok(NAV_KEYS.every((k) => nextIndex(1, k, 5) !== undefined));
});

test("an empty list has no valid index", () => {
  assert.equal(nextIndex(0, "ArrowRight", 0), -1);
});

test("roadmap statuses map to the badge tone that shows them", () => {
  assert.equal(statusTone("done"), "ok");
  assert.equal(statusTone("progress"), "mark");
  assert.equal(statusTone("next"), "muted");
  assert.equal(
    statusTone("unknown"),
    "muted",
    "an unknown status is quiet, not alarming",
  );
});

test("a missing number is labelled, never shown as zero", () => {
  assert.equal(pendingLabel(null), "not yet supplied");
  assert.equal(pendingLabel(undefined, "date"), "date");
  assert.equal(pendingLabel(Number.NaN), "not yet supplied");
  assert.equal(pendingLabel(0), null, "a real zero is a real value");
  assert.equal(pendingLabel(12.5), null);
});

test("tab and panel ids pair up from one prefix and one id", () => {
  assert.deepEqual(tabIds("mech", "sensory"), {
    tab: "mech-tab-sensory",
    panel: "mech-panel-sensory",
  });
});

test("clamp keeps a number inside its range", () => {
  assert.equal(clamp(5, 0, 10), 5);
  assert.equal(clamp(-3, 0, 10), 0);
  assert.equal(clamp(42, 0, 10), 10);
});

test("percent is safe when the total is zero", () => {
  assert.equal(percentOf(3, 4), 75);
  assert.equal(percentOf(1, 3), 33);
  assert.equal(percentOf(5, 0), 0);
});

test("an error takes precedence over a hint, and marks the control invalid", () => {
  assert.deepEqual(describedBy("x", { hint: "h", error: "e" }), {
    "aria-invalid": "true",
    "aria-describedby": "x-error",
  });
  assert.deepEqual(describedBy("x", { hint: "h" }), {
    "aria-describedby": "x-hint",
  });
  assert.deepEqual(describedBy("x", {}), {});
});
