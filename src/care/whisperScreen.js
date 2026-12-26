// The phone's screen in the whisper demo, drawn on a canvas. The top is the card
// anyone gets. The bottom is snakeskin, and pressing it wakes one whisper in the
// scales. Both phones draw exactly the same thing until someone presses.

import { markAt } from "../home/skin.js";
import { COLS, letterAt, ROWS, tipOfRow } from "./whispers.js";

export const W = 402;
export const H = 860;
export const SKIN_TOP = 456;
const CELL_W = W / COLS;
const CELL_H = (H - SKIN_TOP) / ROWS;

const INK = "#2a0a12";
const PAPER = "#fff4e4";
const CORAL = "#f0452f";
const LEMON = "#ffd23f";
const GAP = "#6a0f1c";
const OPEN = "#ff866b";
const NOISE = "/\\<>(){}[]|=+*#%@&$?!";

const heavy = (size) => `400 ${size}px "Dela Gothic One", sans-serif`;
const plain = (size) => `600 ${size}px "Familjen Grotesk Variable", sans-serif`;
// Resting scales carry marks as big and dark as the letters, so from across a
// room an open line looks like more snakeskin.
const MARKS = "@&%#$*?=";
const restAt = (c, r) => MARKS["@%#*+=-:".indexOf(markAt(c, r - 7))];

const mono = (size) => `800 ${size}px "Martian Mono", monospace`;
const ease = (t) => 1 - (1 - Math.min(1, Math.max(0, t))) ** 3;
const shift = (r) => (r % 2 ? CELL_W / 2 : 0);

function scalePath(g, x, y) {
  const w = CELL_W * 0.54;
  g.beginPath();
  g.moveTo(x, y - CELL_H * 0.78);
  g.quadraticCurveTo(x + w * 0.95, y - CELL_H * 0.62, x + w, y - CELL_H * 0.08);
  g.quadraticCurveTo(x + w * 0.72, y + CELL_H * 0.55, x, y + CELL_H * 0.86);
  g.quadraticCurveTo(x - w * 0.72, y + CELL_H * 0.55, x - w, y - CELL_H * 0.08);
  g.quadraticCurveTo(x - w * 0.95, y - CELL_H * 0.62, x, y - CELL_H * 0.78);
  g.closePath();
}

// The scales never change, so they are drawn once: each row laps over the next.
function bakeSkin(density) {
  const c = document.createElement("canvas");
  c.width = Math.round(W * density);
  c.height = Math.round((H - SKIN_TOP) * density);
  const g = c.getContext("2d");
  g.scale(density, density);
  g.fillStyle = GAP;
  g.fillRect(0, 0, W, H);
  for (let r = ROWS; r >= -1; r -= 1)
    for (let k = -1; k <= COLS; k += 1) {
      const x = (k + 0.5) * CELL_W + shift(r);
      const y = (r + 0.5) * CELL_H;
      const inDiamond = "@%#".includes(markAt(k, ((r + 14) % 14) - 7));
      const tone = g.createLinearGradient(x - 4, y - CELL_H * 0.7, x + 3, y + CELL_H * 0.86);
      tone.addColorStop(0, inDiamond ? "#b92620" : "#d93a28");
      tone.addColorStop(0.62, inDiamond ? "#d8372a" : "#f4553f");
      tone.addColorStop(1, inDiamond ? "#f0604c" : "#ff8a70");
      scalePath(g, x, y);
      g.fillStyle = tone;
      g.fill();
      g.lineWidth = 1.5;
      g.strokeStyle = GAP;
      g.stroke();
    }
  return c;
}

export function createWhisperScreen(canvas, density) {
  canvas.width = Math.round(W * density);
  canvas.height = Math.round(H * density);
  const g = canvas.getContext("2d");
  const skin = bakeSkin(density);
  const wake = new Float32Array(COLS * ROWS);

  // Letters come up outward from the thumb and drop the moment it lifts.
  // Scales past the end of a line stay as they were.
  const step = (dt, { tip, col, held }, rows) => {
    let moving = false;
    for (let r = 0; r < ROWS; r += 1)
      for (let c = 0; c < COLS; c += 1) {
        const i = r * COLS + c;
        const want = tip >= 0 && tipOfRow(r) === tip && c > 0 && c <= rows[r - 1].trimEnd().length && Math.abs(c - col) < held * 70 ? 1 : 0;
        const to = want ? Math.min(1, wake[i] + dt * 7) : Math.max(0, wake[i] - dt * 12);
        if (to !== wake[i] || (want && to < 1)) moving = true;
        wake[i] = to;
      }
    return moving;
  };

  const drawSkin = (rows, time) => {
    g.drawImage(skin, 0, SKIN_TOP, W, H - SKIN_TOP);
    g.textAlign = "center";
    g.textBaseline = "alphabetic";
    g.font = mono(20);
    for (let r = 0; r < ROWS; r += 1)
      for (let c = 0; c < COLS; c += 1) {
        const w = wake[r * COLS + c];
        const x = (c + 0.5) * CELL_W + shift(r);
        const y = SKIN_TOP + (r + 0.5) * CELL_H;
        if (w > 0) {
          g.globalAlpha = w;
          scalePath(g, x, y);
          g.fillStyle = OPEN;
          g.fill();
          g.lineWidth = 1.5;
          g.strokeStyle = GAP;
          g.stroke();
          g.globalAlpha = 1;
        }
        const busy = w > 0.04 && w < 0.86;
        const ch = busy
          ? NOISE[(c * 7 + r * 13 + Math.floor(time * 24)) % NOISE.length]
          : w >= 0.86
            ? letterAt(rows, c, r)
            : restAt(c, r);
        g.fillStyle = w > 0.04 ? INK : GAP;
        g.fillText(ch, x, y + 7.5);
      }
  };

  const drawCard = (calling) => {
    g.fillStyle = PAPER;
    g.fillRect(0, 0, W, SKIN_TOP);
    g.textAlign = "left";
    g.fillStyle = INK;
    g.font = plain(28);
    g.fillText("This is", 30, 108);
    g.font = heavy(108);
    g.fillText("Sam", 26, 206);
    g.font = plain(28);
    g.fillText("Six years old. Hears you,", 30, 252);
    g.fillText("won’t answer. No penicillin.", 30, 286);
    g.fillStyle = calling ? INK : LEMON;
    g.beginPath();
    g.roundRect(22, 318, W - 44, 108, 54);
    g.fill();
    g.fillStyle = calling ? LEMON : INK;
    g.textAlign = "center";
    g.font = heavy(34);
    g.fillText(calling ? "Calling Mom" : "Call Mom", W / 2, 370);
    g.font = plain(22);
    g.fillText(calling ? "not really, this is a demo" : "(412) 555-0142", W / 2, 401);
  };

  const draw = ({ mode, t, time, rows, calling }) => {
    g.setTransform(density, 0, 0, density, 0, 0);
    if (mode === "wait") {
      g.fillStyle = INK;
      g.fillRect(0, 0, W, H);
      g.textAlign = "center";
      g.fillStyle = PAPER;
      g.font = heavy(92);
      g.fillText("4:12", W / 2, 214);
      g.font = plain(24);
      g.fillText("Saturday", W / 2, 256);
    } else if (mode === "read") {
      g.fillStyle = CORAL;
      g.fillRect(0, 0, W, H);
      g.strokeStyle = PAPER;
      for (let i = 0; i < 5; i += 1) {
        const k = (t * 0.9 + i / 5) % 1;
        g.globalAlpha = 1 - k;
        g.lineWidth = 14 * (1 - k) + 2;
        g.beginPath();
        g.arc(W / 2, 110, 40 + k * 620, 0, Math.PI * 2);
        g.stroke();
      }
      g.globalAlpha = 1;
    } else {
      g.fillStyle = CORAL;
      g.fillRect(0, 0, W, H);
      g.save();
      g.translate(0, (1 - ease(t / 0.45)) * 220);
      drawCard(calling);
      drawSkin(rows, time);
      g.restore();
    }
    g.fillStyle = "#000";
    g.beginPath();
    g.roundRect(W / 2 - 58, 18, 116, 33, 17);
    g.fill();
  };

  return { step, draw };
}
