// WCAG 2.2 contrast, computed from hex. Pure, so the design-system page and the
// tests share one implementation of the numbers they show.
//
// Relative luminance and the (L1 + 0.05) / (L2 + 0.05) ratio are from WCAG 2.2,
// section 1.4.3. Thresholds: 4.5:1 for body text, 3:1 for large text (24px, or
// 18.66px bold) and for non-text UI such as borders and focus rings.

const HEX = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i;

/** "#fbf8f1" or "#fff" to { r, g, b } in 0-255. Throws on anything else. */
export function hexToRgb(hex) {
  const m = HEX.exec(String(hex).trim());
  if (!m) throw new RangeError(`not a hex colour: ${hex}`);
  let body = m[1];
  if (body.length === 3) body = [...body].map((c) => c + c).join("");
  const n = parseInt(body, 16);
  return { r: (n >> 16) & 0xff, g: (n >> 8) & 0xff, b: n & 0xff };
}

/** The sRGB channel linearised, per WCAG. */
function channel(v) {
  const c = v / 255;
  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

/** Relative luminance, 0 (black) to 1 (white). */
export function luminance(hex) {
  const { r, g, b } = hexToRgb(hex);
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

/** Contrast ratio between two colours, always 1 or greater. */
export function contrastRatio(a, b) {
  const la = luminance(a);
  const lb = luminance(b);
  const hi = Math.max(la, lb);
  const lo = Math.min(la, lb);
  return (hi + 0.05) / (lo + 0.05);
}

/**
 * What a ratio is good for. `text` is body text at normal size, `large` is
 * large text, and `ui` is non-text contrast for borders, icons and focus.
 */
export function grade(ratio) {
  return {
    ratio: Math.round(ratio * 100) / 100,
    text: ratio >= 4.5,
    large: ratio >= 3,
    ui: ratio >= 3,
  };
}

/** The best text colour from a list, for a background. Returns the highest-contrast one. */
export function bestOn(background, candidates) {
  return candidates.reduce(
    (best, c) =>
      contrastRatio(c, background) > contrastRatio(best, background) ? c : best,
    candidates[0],
  );
}
