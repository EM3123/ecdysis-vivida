// The band's skin as a grid of characters.
//
// At rest each scale carries a mark from a repeating snake pattern. Under the
// marks sits a message. A scale shows its letter when something wakes it: the
// pointer passing over, or a phone held to the circle. No DOM and no WebGL in
// here, so it can be tested in Node.

export const GLYPHS =
  " .:-=+*#%@/\\<>(){}[]|~^&$?!ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'_ÀÁÂÃÄÅÆÇÈÉÊËÌÍÎÏÑÒÓÔÕÖØÙÚÛÜÝŁŚŠŻŽ";
const CODE = new Map([...GLYPHS].map((ch, i) => [ch, i]));
export const glyphCode = (ch) => CODE.get(ch) ?? CODE.get(ch.toUpperCase()) ?? 0;

const NOISE = "/\\<>(){}[]|=+*#%@&$?!";
const MARKS = "@%#*+=-:";

const mod = (n, m) => ((n % m) + m) % m;
const hash = (a, b) => {
  const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return v - Math.floor(v);
};

// Diamonds along the back, the way a snake's markings run.
export function markAt(c, r) {
  const d = Math.abs(mod(c, 10) - 5) * 1.5 + Math.abs(r) * 0.8;
  return MARKS[Math.min(MARKS.length - 1, Math.floor(d))];
}

// Every other row is just the name, so it can be read at a glance. The rows
// between carry the rest of what a helper needs.
export const DETAILS = "SIX YEARS OLD  HEARS YOU  LIKES TRAINS  CALL MOM  ";
export const messageFor = (name) => `${name || "SAM"} `.toUpperCase();

export function createSkin(cols, rows) {
  const n = cols * rows;
  const half = (rows - 1) / 2;
  const wake = new Float32Array(n);
  const hold = new Float32Array(n);
  const data = new Uint8Array(n * 4);
  let message = "";
  let turn = cols; // columns past this one run the other way across the page

  let oldMessage = "";
  let oldFrom = cols; // columns from here on still wear the old skin
  let alone = false; // every row carries the message, with no details between

  // Scales are wide apart, so words on their own need bigger gaps to read.
  const spaced = (words) => `${words.toUpperCase().replaceAll(" ", "  ")}   `;
  const setMessage = (name, only = false) => {
    message = only ? spaced(name) : messageFor(name);
    alone = only;
  };
  setMessage("Sam");

  const letterAt = (c, r) => {
    const flipped = c >= turn;
    const along = flipped ? c - turn : turn - c;
    const row = flipped ? -r : r;
    const line = c >= oldFrom ? oldMessage : row % 2 && !alone ? DETAILS : message;
    return line[mod(along + row * 7, line.length)];
  };

  const excite = (c, r, seconds) => {
    const i = (r + half) * cols + c;
    if (c >= 0 && c < cols && r >= -half && r <= half)
      hold[i] = Math.max(hold[i], seconds);
  };

  // Let a scale that was held awake go back to sleep.
  const release = (c, r) => {
    hold[(r + half) * cols + c] = 0;
  };

  const step = (dt, time) => {
    for (let r = -half; r <= half; r += 1)
      for (let c = 0; c < cols; c += 1) {
        const i = (r + half) * cols + c;
        hold[i] = Math.max(0, hold[i] - dt);
        const target = hold[i] > 0 ? 1 : 0;
        wake[i] += Math.sign(target - wake[i]) * Math.min(Math.abs(target - wake[i]), dt * (target ? 4.5 : 1.6));
        const w = wake[i];
        const scrambling = w > 0.04 && w < 0.86;
        const ch = scrambling
          ? NOISE[Math.floor(hash(c + Math.floor(time * 16), r) * NOISE.length)]
          : w >= 0.86
            ? letterAt(c, r)
            : markAt(c, r);
        data[i * 4] = glyphCode(ch);
        data[i * 4 + 1] = Math.round(w * 255);
        data[i * 4 + 2] = Math.round(hash(c, r + 40) * 255);
        data[i * 4 + 3] = 255;
      }
  };
  step(0, 0);

  return {
    cols,
    rows,
    half,
    data,
    excite,
    release,
    step,
    setMessage,
    // What the skin that hasn't been shed yet says, and the column it starts at.
    setOld: (words, from) => {
      oldMessage = spaced(words);
      oldFrom = from;
    },
    setTurn: (c) => {
      turn = c;
    },
    letterAt,
  };
}
