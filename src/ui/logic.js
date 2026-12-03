// Pure helpers for the UI library. Nothing here touches the DOM, so the
// behaviour that is easy to get wrong (keyboard maths, status mapping, the rule
// that a missing number is never shown as zero) is tested directly in tests/.

/** Join class names, dropping anything falsy. */
export function cx(...parts) {
  return parts.filter(Boolean).join(" ");
}

/**
 * The index a roving-tabindex widget moves to for a key press. Returns the
 * current index for keys it does not handle, so the caller can tell nothing
 * changed. Wraps at both ends, which is how tab lists behave.
 */
export function nextIndex(current, key, count) {
  if (count <= 0) return -1;
  const last = count - 1;
  switch (key) {
    case "ArrowRight":
    case "ArrowDown":
      return current >= last ? 0 : current + 1;
    case "ArrowLeft":
    case "ArrowUp":
      return current <= 0 ? last : current - 1;
    case "Home":
      return 0;
    case "End":
      return last;
    default:
      return current;
  }
}

/** Whether a key is one the roving-tabindex maths handles. */
export const NAV_KEYS = [
  "ArrowRight",
  "ArrowDown",
  "ArrowLeft",
  "ArrowUp",
  "Home",
  "End",
];

/** Roadmap status to the badge tone that shows it. */
export function statusTone(status) {
  switch (status) {
    case "done":
      return "ok";
    case "progress":
      return "mark";
    case "next":
      return "muted";
    default:
      return "muted";
  }
}

/**
 * What a figure reads as on screen. A missing number is shown as the label
 * "not yet supplied", never as zero. Returns null when there is a value to show.
 */
export function pendingLabel(value, what = "not yet supplied") {
  return typeof value === "number" && Number.isFinite(value) ? null : what;
}

/** Stable ids for a tab and its panel, so aria-controls and aria-labelledby match. */
export function tabIds(prefix, id) {
  return { tab: `${prefix}-tab-${id}`, panel: `${prefix}-panel-${id}` };
}

/** Clamp a number into a range, for sliders and counters. */
export function clamp(n, min, max) {
  return Math.min(max, Math.max(min, n));
}

/** A percentage of a total, rounded to a whole number, and safe for zero totals. */
export function percentOf(part, total) {
  if (!total) return 0;
  return Math.round((part / total) * 100);
}

/**
 * The accessibility attributes a control needs, derived from its hint and error.
 * An error takes precedence over a hint, and marks the control invalid, so a
 * screen reader announces the problem when it lands on the field.
 */
export function describedBy(id, { hint, error } = {}) {
  if (error)
    return { "aria-invalid": "true", "aria-describedby": `${id}-error` };
  if (hint) return { "aria-describedby": `${id}-hint` };
  return {};
}
