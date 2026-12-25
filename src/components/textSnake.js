// One big snake drawn in text. This file is the snake: where its body is, where
// it is going, and which character sits in which cell. TextSnake.jsx measures,
// draws and times it.
//
// The head leaves a trail and the body is the last stretch of that trail, so the
// body goes exactly where the head went. The head can only turn so fast, which is
// what makes it curve toward a pointer the way an animal does.

const STEP = 4; // px between two points of the trail
const TAU = Math.PI * 2;

/** What each cell can hold. The scales are a lattice fixed to the page. */
export const GLYPHS = ["/", "\\", ":", ".", "#", "@", "~", "(", ")"];

const wrap = (a) => a - TAU * Math.round(a / TAU);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

export function createSnake(w, h) {
  const r = Math.min(w, h * 1.3) * 0.062;
  const margin = r * 1.9;
  const rx = w / 2 - margin;
  const ry = h / 2 - margin;
  const around =
    Math.PI * (3 * (rx + ry) - Math.sqrt((3 * rx + ry) * (rx + 3 * ry)));
  const s = {
    w,
    h,
    r,
    rx,
    ry,
    length: around * 0.8,
    x: w / 2 + rx,
    y: h / 2,
    angle: Math.PI / 2,
    speed: 0,
    trail: [],
    carry: 0,
    apple: null,
    meals: 0,
    gulp: 9, // seconds since it last ate; the lump travels down the body
    time: 0,
  };
  // Start curled up, with the whole body on the page.
  const n = Math.ceil(s.length / STEP);
  for (let i = 0; i <= n; i++) {
    const a = 0.1 - ((n - i) * STEP * TAU) / around;
    s.trail.push([w / 2 + rx * Math.cos(a), h / 2 + ry * Math.sin(a)]);
  }
  [s.x, s.y] = s.trail[n];
  return s;
}

/** Move the snake on by `dt` seconds. `pointer` is a place to go, or null. */
export function moveSnake(s, dt, pointer) {
  s.time += dt;
  s.gulp += dt;
  let goal = s.apple ?? pointer;
  if (!goal) {
    // With nothing to follow it goes round the edge, clockwise.
    const a = Math.atan2((s.y - s.h / 2) / s.ry, (s.x - s.w / 2) / s.rx) + 0.45;
    goal = [s.w / 2 + s.rx * Math.cos(a), s.h / 2 + s.ry * Math.sin(a)];
  }
  const m = s.r * 2;
  const gx = clamp(goal[0], m, s.w - m) - s.x;
  const gy = clamp(goal[1], m, s.h - m) - s.y;
  const far = Math.hypot(gx, gy);

  if (s.apple && far < s.r * 1.1) {
    s.apple = null;
    s.meals += 1;
    s.gulp = 0;
  }

  const quick = s.apple ? 4.6 : pointer ? 3.8 : 1.5;
  // Next to a still pointer it slows down and looks, and doesn't spin round it.
  const near =
    pointer && !s.apple ? clamp((far - s.r * 1.4) / (s.r * 3), 0, 1) : 1;
  s.speed += (s.r * quick * near - s.speed) * Math.min(1, dt * 5);
  const go = s.speed * dt;
  const turn = wrap(Math.atan2(gy, gx) - s.angle);
  const most = go / (s.r * 1.7);
  s.angle += clamp(turn, -most, most);

  let left = go + s.carry;
  while (left >= STEP) {
    s.x += Math.cos(s.angle) * STEP;
    s.y += Math.sin(s.angle) * STEP;
    s.trail.push([s.x, s.y]);
    left -= STEP;
  }
  s.carry = left;
  const keep = Math.ceil(s.length / STEP) + 1;
  if (s.trail.length > keep) s.trail.splice(0, s.trail.length - keep);
}

/** Half the body's width at a distance `d` from the nose. */
export function halfWidth(s, d) {
  const { r, length } = s;
  let w = r * clamp((length - d) / (length * 0.42), 0, 1) ** 0.75;
  if (d < r * 1.1) w = r * (0.55 + 0.8 * Math.sqrt(d / (r * 1.1)));
  else if (d < r * 2.4) w = r * 1.35;
  else if (d < r * 3.8) w = r * (1.35 - (0.35 * (d - r * 2.4)) / (r * 1.4));
  const lump = d - s.gulp * r * 7;
  if (s.gulp < 6) w *= 1 + 0.4 * Math.exp(-((lump / (r * 1.3)) ** 2));
  return w;
}

/**
 * Every filled cell, as four numbers: column, row, glyph and ink. Ink is the
 * colour (0 body, 1 stripe, 2 second stripe, 3 eyes, 4 tongue and apple) times
 * four, plus how strong it is from 0 to 3.
 */
export function drawCells(s, cw, ch, out = []) {
  out.length = 0;
  const cols = Math.ceil(s.w / cw);
  const rows = Math.ceil(s.h / ch);
  const best = (s.best ??= new Float32Array(0));
  const size = cols * rows;
  const edge = best.length === size ? best : (s.best = new Float32Array(size));
  const along =
    s.along?.length === size ? s.along : (s.along = new Float32Array(size));
  edge.fill(9);
  const n = s.trail.length - 1;
  for (let i = 0; i <= n; i++) {
    const [x, y] = s.trail[i];
    const a = s.trail[Math.max(0, i - 2)];
    const b = s.trail[Math.min(n, i + 2)];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const nx = -(b[1] - a[1]) / l;
    const ny = (b[0] - a[0]) / l;
    const d = (n - i) * STEP;
    const w = halfWidth(s, d);
    if (w < 1) continue;
    for (let k = -w; k <= w; k += 3.5) {
      const c = Math.round((x + nx * k) / cw);
      const q = Math.round((y + ny * k) / ch);
      if (c < 0 || q < 0 || c >= cols || q >= rows) continue;
      const e = Math.abs(k) / w;
      // Where the body crosses itself, the part nearer the head is on top.
      const at = q * cols + c;
      if (edge[at] === 9 || along[at] - d > s.r * 2 || e < edge[at]) {
        edge[at] = e;
        along[at] = d;
      }
    }
  }
  const band = s.r * 2.1;
  for (let at = 0; at < size; at++) {
    const e = edge[at];
    if (e === 9) continue;
    const c = at % cols;
    const q = (at / cols) | 0;
    const d = along[at];
    const head = d < s.r * 3.4;
    const p = (c + q) & 3;
    const z = (c - q) & 3;
    let g = p === 0 ? 0 : z === 1 ? 1 : e > 0.72 ? 3 : 2;
    if (head && e > 0.76) g = 4;
    const stripe = Math.floor(d / band) & 3;
    const color = head || !(stripe & 1) ? 0 : stripe === 1 ? 1 : 2;
    const strength = g === 2 || g === 3 ? 1 : e > 0.8 ? 2 : 3;
    out.push(c, q, g, color * 4 + strength);
  }
  // The eyes, the tongue and the apple go on last.
  const put = (x, y, g, color) =>
    out.push(Math.round(x / cw), Math.round(y / ch), g, color * 4 + 3);
  const cos = Math.cos(s.angle);
  const sin = Math.sin(s.angle);
  for (const side of [-1, 1]) {
    const k = side * s.r * 0.62;
    put(s.x - cos * s.r * 1.3 - sin * k, s.y - sin * s.r * 1.3 + cos * k, 5, 3);
  }
  if (s.time % 3.4 < 0.7)
    for (let i = 1; i < 4; i++)
      put(s.x + cos * (i * cw + 3), s.y + sin * (i * cw + 3), 6, 4);
  if (s.apple) {
    put(s.apple[0] - cw / 2, s.apple[1], 7, 4);
    put(s.apple[0] + cw / 2, s.apple[1], 8, 4);
  }
  return out;
}
