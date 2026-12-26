// The whispers as a grid of letters: how the lines sit on the scales, and which
// ones a thumb is asking for. Pure, so it is tested in Node.
//
// A whisper is two rows. Only one is ever open at a time.

export const COLS = 20;
export const ROW_LETTERS = 18; // one scale of margin on each side
export const TIPS = 6;
export const ROWS = TIPS * 2 + 2; // a row of plain scales above and below

/** Twelve rows of letters, from opened text or from the locked text itself. */
export function rowsFrom(text, opened) {
  const lines = opened
    ? text.split("\n")
    : Array.from({ length: TIPS * 2 }, (_, i) => text.slice(i * ROW_LETTERS, (i + 1) * ROW_LETTERS));
  return Array.from({ length: TIPS * 2 }, (_, i) => (lines[i] ?? "").padEnd(ROW_LETTERS));
}

export const letterAt = (rows, c, r) => rows[r - 1]?.[c - 1] ?? " ";

/** The whisper at a height on the scales, from 0 at the top to 1 at the bottom. */
export const tipAt = (y) =>
  Math.min(TIPS - 1, Math.max(0, Math.floor((y * ROWS - 1) / 2)));

export const tipOfRow = (r) => (r < 1 || r > TIPS * 2 ? -1 : (r - 1) >> 1);

/** A whisper as a sentence, for a screen reader. */
export const sentence = (rows, tip) =>
  `${rows[tip * 2]} ${rows[tip * 2 + 1]}`.replace(/\s+/g, " ").trim();
