// A small game of Snake, played by bots, drawn in text.
//
// Pure logic with no DOM, so it can be tested in Node and rendered by any
// surface. Everything random comes from a seeded generator, so a given seed
// replays the same game, which is what makes the tests meaningful.
//
// The rules are the classic ones with one change: the board wraps, so there
// are no walls to die against. A snake dies only by running into a body (its
// own, or another snake's) or by head-on contact.
//
// The bots play like careful players at first. They route toward the nearest
// apple, refuse dead ends, and keep away from other heads. Then, as the game
// goes on, each bot gets a growing chance per step to stop checking other
// snakes at all. That is what makes them run into each other after a while,
// instead of all surviving forever or all dying at once.
//
// Performance. A full-board search per bot cost ~8ms a tick, and a page can
// hold eight of these. The bots only need the distance from each candidate
// step to its nearest apple, so each search stops as soon as it finds one,
// which is usually within a few cells. Scratch buffers are reused with a
// generation counter instead of being reallocated, so a tick allocates almost
// nothing.

const DX = [0, 1, 0, -1]; // up, right, down, left
const DY = [-1, 0, 1, 0];
const OPPOSITE = [2, 3, 0, 1];
const APPLE_SEARCH = 80; // give up looking for food beyond this many steps
const ROOM_CAP = 60; // how much open space is worth counting

/** Seeded PRNG (mulberry32). Same seed, same game. */
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const wrap = (v, n) => ((v % n) + n) % n;

export function createWorld({
  cols,
  rows,
  snakes = 3,
  seed = 1,
  stepsPerSecond = 7,
  // When bots start ignoring each other, and how fast that ramps up (seconds).
  grace = 8,
  ramp = 40,
  maxReckless = 0.45,
  startLength = 4,
  respawnSteps = 14,
} = {}) {
  const n = cols * rows;
  const rng = mulberry32(seed);
  const world = {
    cols,
    rows,
    rng,
    stepsPerSecond,
    grace,
    ramp,
    maxReckless,
    startLength,
    respawnSteps,
    t: 0,
    step: 0,
    snakes: [],
    apples: new Map(), // key -> {x, y}
    sparkles: [],
    stats: { eaten: 0, deaths: 0, byOther: 0, headOn: 0, self: 0 },
    lastDeaths: [],
    // Reused across every search. `stamp` marks visited cells with the current
    // generation, so nothing needs clearing between searches.
    scratch: {
      stamp: new Uint32Array(n),
      dist: new Int32Array(n),
      queue: new Int32Array(n),
      gen: 0,
    },
  };

  for (let i = 0; i < snakes; i += 1) {
    world.snakes.push({
      id: i,
      body: [],
      dir: 0,
      alive: false,
      respawnIn: 0,
      eatenBy: 0,
    });
    spawnSnake(world, world.snakes[i]);
  }
  replenishApples(world);
  return world;
}

export const key = (world, x, y) => y * world.cols + x;

/** Every cell held by a living snake, as Map key -> snake id. Off the hot path. */
function occupancy(world) {
  const occ = new Map();
  for (const s of world.snakes) {
    if (!s.alive) continue;
    for (const p of s.body) occ.set(key(world, p.x, p.y), s.id);
  }
  return occ;
}

/** The same information as a typed array: -1 is empty, otherwise the owner's id. */
function buildOwner(world) {
  const owner = new Int16Array(world.cols * world.rows).fill(-1);
  for (const s of world.snakes) {
    if (!s.alive) continue;
    for (const p of s.body) owner[p.y * world.cols + p.x] = s.id;
  }
  return owner;
}

function buildAppleMask(world) {
  const mask = new Uint8Array(world.cols * world.rows);
  for (const a of world.apples.values()) mask[a.y * world.cols + a.x] = 1;
  return mask;
}

function freeCell(world, occ) {
  for (let tries = 0; tries < 500; tries += 1) {
    const x = Math.floor(world.rng() * world.cols);
    const y = Math.floor(world.rng() * world.rows);
    const k = key(world, x, y);
    if (!occ.has(k) && !world.apples.has(k)) return { x, y };
  }
  return null;
}

function spawnSnake(world, s) {
  const occ = occupancy(world);
  const p = freeCell(world, occ);
  if (!p) return false;
  s.dir = Math.floor(world.rng() * 4);
  s.body = [];
  // Lay the body out behind the head so it starts connected.
  for (let i = 0; i < world.startLength; i += 1) {
    s.body.push({
      x: wrap(p.x - DX[s.dir] * i, world.cols),
      y: wrap(p.y - DY[s.dir] * i, world.rows),
    });
  }
  s.alive = true;
  return true;
}

function replenishApples(world) {
  const alive = world.snakes.filter((s) => s.alive).length;
  const target = Math.max(6, alive * 3);
  if (world.apples.size >= target) return;
  const occ = occupancy(world);
  let guard = 0;
  while (world.apples.size < target && guard < 400) {
    guard += 1;
    const p = freeCell(world, occ);
    if (!p) break;
    world.apples.set(key(world, p.x, p.y), p);
  }
}

/** Reckless probability for this moment in the game, 0 to maxReckless. */
export function recklessness(world) {
  const p = (world.t - world.grace) / world.ramp;
  return Math.max(0, Math.min(world.maxReckless, p * world.maxReckless));
}

/** Can this bot move into cell k? Own body always blocks; others only when careful. */
function blocked(owner, self, reckless, k) {
  const o = owner[k];
  return o !== -1 && (o === self.id || !reckless);
}

/**
 * Steps from `startK` to the nearest apple, searching only as far as needed.
 * Returns APPLE_SEARCH + 1 if no apple is within reach.
 */
function stepsToApple(world, owner, appleMask, self, reckless, startK) {
  if (appleMask[startK]) return 0;
  const { stamp, dist, queue } = world.scratch;
  world.scratch.gen += 1;
  const gen = world.scratch.gen;
  const cols = world.cols;
  const rows = world.rows;

  let head = 0;
  let tail = 0;
  stamp[startK] = gen;
  dist[startK] = 0;
  queue[tail] = startK;
  tail += 1;

  while (head < tail) {
    const k = queue[head];
    head += 1;
    const dk = dist[k];
    if (dk >= APPLE_SEARCH) break;
    const x = k % cols;
    const y = (k - x) / cols;
    for (let d = 0; d < 4; d += 1) {
      let nx = x + DX[d];
      if (nx < 0) nx += cols;
      else if (nx >= cols) nx -= cols;
      let ny = y + DY[d];
      if (ny < 0) ny += rows;
      else if (ny >= rows) ny -= rows;
      const nk = ny * cols + nx;
      if (stamp[nk] === gen) continue;
      stamp[nk] = gen;
      if (blocked(owner, self, reckless, nk)) continue;
      if (appleMask[nk]) return dk + 1;
      dist[nk] = dk + 1;
      queue[tail] = nk;
      tail += 1;
    }
  }
  return APPLE_SEARCH + 1;
}

/** How much room is open from a cell, counted up to ROOM_CAP. */
function roomFrom(world, owner, self, reckless, startK) {
  const { stamp, queue } = world.scratch;
  world.scratch.gen += 1;
  const gen = world.scratch.gen;
  const cols = world.cols;
  const rows = world.rows;

  let head = 0;
  let tail = 0;
  stamp[startK] = gen;
  queue[tail] = startK;
  tail += 1;

  while (head < tail && tail < ROOM_CAP) {
    const k = queue[head];
    head += 1;
    const x = k % cols;
    const y = (k - x) / cols;
    for (let d = 0; d < 4; d += 1) {
      let nx = x + DX[d];
      if (nx < 0) nx += cols;
      else if (nx >= cols) nx -= cols;
      let ny = y + DY[d];
      if (ny < 0) ny += rows;
      else if (ny >= rows) ny -= rows;
      const nk = ny * cols + nx;
      if (stamp[nk] === gen) continue;
      stamp[nk] = gen;
      if (blocked(owner, self, reckless, nk)) continue;
      queue[tail] = nk;
      tail += 1;
      if (tail >= ROOM_CAP) break;
    }
  }
  return tail;
}

/** Pick a direction for one bot. Reads the world, never writes it. */
function decide(world, s, owner, appleMask, reckless) {
  const cols = world.cols;
  const rows = world.rows;
  const head = s.body[0];

  let best = s.dir;
  let bestScore = -Infinity;

  for (let d = 0; d < 4; d += 1) {
    if (s.body.length > 1 && d === OPPOSITE[s.dir]) continue;
    const nx = (head.x + DX[d] + cols) % cols;
    const ny = (head.y + DY[d] + rows) % rows;
    const nk = ny * cols + nx;
    if (blocked(owner, s, reckless, nk)) continue;

    const toApple = stepsToApple(world, owner, appleMask, s, reckless, nk);
    const room = roomFrom(world, owner, s, reckless, nk);

    // Penalise stepping next to another snake's head. Head-on crashes are the
    // most common way careful bots die, and the least interesting to watch.
    let headNear = 0;
    if (!reckless) {
      for (const other of world.snakes) {
        if (!other.alive || other.id === s.id) continue;
        const oh = other.body[0];
        const ddx = Math.min(Math.abs(oh.x - nx), cols - Math.abs(oh.x - nx));
        const ddy = Math.min(Math.abs(oh.y - ny), rows - Math.abs(oh.y - ny));
        if (ddx + ddy <= 1) headNear += 6;
      }
    }

    // Close to food, lots of room, clear of rival heads, plus a little noise so
    // the field never looks like a sorting algorithm.
    const score =
      -toApple +
      Math.min(room, ROOM_CAP) * 0.25 -
      headNear +
      world.rng() * 0.8 +
      (d === s.dir ? 0.3 : 0);

    if (score > bestScore) {
      bestScore = score;
      best = d;
    }
  }

  // If nothing was safe, `best` stays as the current heading and the bot
  // crashes into whatever is there.
  return best;
}

/**
 * Advance the world one step. Deaths, eating, growth and respawns all resolve
 * here, in one place, so the rules cannot drift apart.
 */
export function tick(world) {
  world.step += 1;
  world.t += 1 / world.stepsPerSecond;
  world.lastDeaths = [];

  const owner = buildOwner(world);
  const appleMask = buildAppleMask(world);
  const recklessP = recklessness(world);

  // 1. Every living bot picks a direction from the state as it stands.
  const planned = [];
  for (const s of world.snakes) {
    if (!s.alive) continue;
    const reckless = world.rng() < recklessP;
    const d = decide(world, s, owner, appleMask, reckless);
    s.dir = d;
    const head = s.body[0];
    const nh = {
      x: (head.x + DX[d] + world.cols) % world.cols,
      y: (head.y + DY[d] + world.rows) % world.rows,
    };
    const eats = appleMask[nh.y * world.cols + nh.x] === 1;
    planned.push({ s, nh, eats, next: null });
  }

  // 2. The body each snake will have after moving. Tails only vacate when the
  //    snake did not eat.
  for (const p of planned) {
    const next = [p.nh, ...p.s.body];
    if (!p.eats) next.pop();
    p.next = next;
  }

  // 3. Count how many times each cell is claimed by the NEW bodies. Any cell
  //    claimed more than once is a crash.
  const claims = new Map();
  for (const p of planned) {
    for (const c of p.next) {
      const k = key(world, c.x, c.y);
      claims.set(k, (claims.get(k) || 0) + 1);
    }
  }

  // 4. Work out who died, and why.
  const dead = [];
  for (const p of planned) {
    const hk = key(world, p.nh.x, p.nh.y);
    if ((claims.get(hk) || 0) <= 1) continue;
    let cause = "self";
    for (const q of planned) {
      if (q === p) continue;
      if (q.next.some((c) => c.x === p.nh.x && c.y === p.nh.y)) {
        cause = q.nh.x === p.nh.x && q.nh.y === p.nh.y ? "headOn" : "other";
        break;
      }
    }
    dead.push({ p, cause });
  }
  const deadIds = new Set(dead.map((d) => d.p.s.id));

  // 5. Apply the survivors. Eaten apples are removed, growth is kept.
  for (const p of planned) {
    if (deadIds.has(p.s.id)) continue;
    if (p.eats) {
      world.apples.delete(key(world, p.nh.x, p.nh.y));
      p.s.eatenBy += 1;
      world.stats.eaten += 1;
    }
    p.s.body = p.next;
  }

  // 6. The dead leave food behind, and go away for a while.
  for (const { p, cause } of dead) {
    world.stats.deaths += 1;
    if (cause === "other") world.stats.byOther += 1;
    else if (cause === "headOn") world.stats.headOn += 1;
    else world.stats.self += 1;
    world.lastDeaths.push({
      id: p.s.id,
      cause,
      step: world.step,
      x: p.nh.x,
      y: p.nh.y,
    });
    p.s.alive = false;
    p.s.respawnIn = world.respawnSteps;
    p.next.forEach((c, i) => {
      if (i % 2 === 0)
        world.apples.set(key(world, c.x, c.y), { x: c.x, y: c.y });
    });
    p.s.body = [];
  }

  // 7. Respawn anything whose timer is up. Never leave the board empty: if
  //    everything died in one step, the quickest one comes straight back.
  for (const s of world.snakes) {
    if (s.alive) continue;
    s.respawnIn -= 1;
    if (s.respawnIn <= 0) spawnSnake(world, s);
  }
  if (!world.snakes.some((s) => s.alive)) {
    const quickest = world.snakes.reduce((a, b) =>
      a.respawnIn <= b.respawnIn ? a : b,
    );
    spawnSnake(world, quickest);
  }
  replenishApples(world);

  // 8. Sparkles: the playful layer. They twinkle in and out, never move.
  updateSparkles(world);

  return world;
}

function updateSparkles(world) {
  for (const sp of world.sparkles) sp.life -= 1;
  world.sparkles = world.sparkles.filter((sp) => sp.life > 0);
  const want = Math.round((world.cols * world.rows) / 260);
  while (world.sparkles.length < want) {
    const x = Math.floor(world.rng() * world.cols);
    const y = Math.floor(world.rng() * world.rows);
    world.sparkles.push({
      x,
      y,
      life: 6 + Math.floor(world.rng() * 18),
      ch: world.rng() < 0.6 ? "+" : world.rng() < 0.5 ? "*" : ".",
    });
  }
}

/** The grid as rows of text. Priority: heads, bodies, apples, sparkles. */
export function render(world) {
  const grid = Array.from({ length: world.rows }, () =>
    new Array(world.cols).fill(" "),
  );
  for (const sp of world.sparkles) grid[sp.y][sp.x] = sp.ch;
  for (const a of world.apples.values()) grid[a.y][a.x] = "%";
  for (const s of world.snakes) {
    if (!s.alive) continue;
    s.body.forEach((c, i) => {
      if (i === 0) {
        grid[c.y][c.x] = ["^", ">", "v", "<"][s.dir];
      } else {
        grid[c.y][c.x] = i === s.body.length - 1 ? "." : "o";
      }
    });
  }
  // A crash shows as an X for one step, where the head went in.
  for (const d of world.lastDeaths) grid[d.y][d.x] = "X";
  return grid.map((line) => line.join(""));
}
