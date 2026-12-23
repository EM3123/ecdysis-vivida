// A game of Snake, played by bots, drawn in text.
//
// Pure logic with no DOM, so it can be tested in Node and rendered by any
// surface. Everything random comes from a seeded generator, so a given seed
// replays the same game, which is what makes the tests meaningful.
//
// The board has walls, as Snake does. A snake dies by running into a wall, into
// a body (its own or another snake's), or head-on into another head.
//
// The bots play like careful players at first. They route toward the nearest
// apple, refuse dead ends, and keep away from other heads. Then, as the game
// goes on, each bot gets a growing chance per step to stop checking other
// snakes at all. That is what makes them run into each other after a while,
// instead of all surviving forever or all dying at once.
//
// Drawing. Each playable cell is two characters wide, so a snake is a chunky
// block and reads from across a room. The layers are returned separately so a
// renderer can colour each snake like one of the bands, with the heads and
// apples in the gold accent.
//
// Performance. A full-board search per bot cost ~8ms a tick, and a page can
// hold a dozen of these. The bots only need the distance from each candidate
// step to its nearest apple, so each search stops as soon as it finds one.
// Scratch buffers are reused with a generation counter instead of reallocated.

const DX = [0, 1, 0, -1]; // up, right, down, left
const DY = [-1, 0, 1, 0];
const OPPOSITE = [2, 3, 0, 1];
const APPLE_SEARCH = 80; // give up looking for food beyond this many steps
const ROOM_CAP = 60; // how much open space is worth counting
const TURN_HOLD = 5; // steps a snake keeps its new heading after it is turned round
const TURN_PULL = 60; // how strongly it does, against a nearby apple's pull
const POINTER_REACH = 4; // cells: nearer than this costs score, so snakes stay about 3 away
const POINTER_PUSH = 6; // score lost per cell inside that reach

// Head glyph per heading, two characters wide. The eyes face the direction.
const HEAD = ["^^", "@>", "vv", "<@"];
// Body segments alternate, so the body reads as ribbed scale.
const SCALE_A = "/\\";
const SCALE_B = "\\/";
const TAIL = "..";
const APPLE = "()";
const CRASH = "XX";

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

// A cell is in play when it is on the board and not under a rock. Rocks are the
// parts of the board that sit behind words and pictures, so the snakes go round
// the page's content the way they go round a wall.
const inside = (w, x, y) =>
  x >= 0 &&
  y >= 0 &&
  x < w.cols &&
  y < w.rows &&
  !(w.rocks && w.rocks[y * w.cols + x]);

/** Replace the rocks. `cells` is a Uint8Array of cols * rows, 1 where blocked. */
export function setRocks(world, cells) {
  world.rocks =
    cells && cells.length === world.cols * world.rows ? cells : null;
  if (!world.rocks) return;
  const clear = (p) => !world.rocks[p.y * world.cols + p.x];
  world.sparkles = world.sparkles.filter(clear);
  world.lastDeaths = world.lastDeaths.filter(clear);
  for (const [k, a] of world.apples) {
    if (world.rocks[a.y * world.cols + a.x]) world.apples.delete(k);
  }
}

/** Drop an apple where the reader pointed. Returns true if one was placed. */
export function feed(world, x, y) {
  if (!inside(world, x, y)) return false;
  world.apples.set(y * world.cols + x, { x, y });
  return true;
}

/**
 * The living snake at or next to a cell, or -1. The cell itself wins over its
 * neighbours, because a fingertip covers more than one cell.
 */
export function snakeAt(world, x, y) {
  let near = -1;
  for (let i = 0; i < world.snakes.length; i += 1) {
    const s = world.snakes[i];
    if (!s.alive) continue;
    for (const p of s.body) {
      const d = Math.max(Math.abs(p.x - x), Math.abs(p.y - y));
      if (d === 0) return i;
      if (d === 1 && near === -1) near = i;
    }
  }
  return near;
}

/**
 * Turn a snake round: its tail becomes its head, and it leaves the way it came.
 * No cell changes hands, so a turn can never cause a crash by itself. Returns
 * true if the snake turned.
 */
export function reverseSnake(world, index) {
  const s = world.snakes[index];
  if (!s || !s.alive || s.body.length === 0) return false;
  s.body = s.body.slice().reverse();
  if (s.body.length === 1) {
    s.dir = OPPOSITE[s.dir];
  } else {
    // The new heading points from the second segment to the new head.
    const [head, neck] = s.body;
    s.dir = DX.findIndex(
      (dx, d) => dx === head.x - neck.x && DY[d] === head.y - neck.y,
    );
  }
  s.hold = TURN_HOLD;
  return true;
}

/** Where the reader's pointer is, in cells, or null when it is away. */
export function setPointer(world, point) {
  world.pointer = point;
}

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
    stats: {
      eaten: 0,
      deaths: 0,
      byOther: 0,
      headOn: 0,
      self: 0,
      wall: 0,
    },
    lastDeaths: [],
    pointer: null,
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
      hold: 0,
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
    if (!inside(world, x, y)) continue;
    if (!occ.has(k) && !world.apples.has(k)) return { x, y };
  }
  return null;
}

function spawnSnake(world, s) {
  const occ = occupancy(world);
  for (let attempt = 0; attempt < 400; attempt += 1) {
    const p = freeCell(world, occ);
    if (!p) return false;
    const dir = Math.floor(world.rng() * 4);
    const body = [];
    let ok = true;
    // Lay the body out behind the head, and only accept a spawn that fits
    // inside the walls and touches nothing.
    for (let i = 0; i < world.startLength; i += 1) {
      const x = p.x - DX[dir] * i;
      const y = p.y - DY[dir] * i;
      if (!inside(world, x, y) || occ.has(key(world, x, y))) {
        ok = false;
        break;
      }
      body.push({ x, y });
    }
    if (ok) {
      s.dir = dir;
      s.body = body;
      s.alive = true;
      s.hold = 0;
      return true;
    }
  }
  return false;
}

function replenishApples(world) {
  const alive = world.snakes.filter((s) => s.alive).length;
  // A few apples at a time. More than that reads as litter on a page of text.
  const target = Math.max(3, alive + 1);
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
      const nx = x + DX[d];
      const ny = y + DY[d];
      if (!inside(world, nx, ny)) continue;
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
      const nx = x + DX[d];
      const ny = y + DY[d];
      if (!inside(world, nx, ny)) continue;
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
  const head = s.body[0];

  let best = s.dir;
  let bestScore = -Infinity;

  for (let d = 0; d < 4; d += 1) {
    if (s.body.length > 1 && d === OPPOSITE[s.dir]) continue;
    const nx = head.x + DX[d];
    const ny = head.y + DY[d];
    if (!inside(world, nx, ny)) continue; // a wall is never a candidate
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
        if (Math.abs(oh.x - nx) + Math.abs(oh.y - ny) <= 1) headNear += 6;
      }
    }

    // Shy of the pointer: the closer a step lands to it, the worse it scores.
    // It only tips the choice, so a snake with one way out still takes it.
    let shy = 0;
    if (world.pointer) {
      const away = Math.hypot(nx - world.pointer.x, ny - world.pointer.y);
      shy = Math.max(0, POINTER_REACH - away) * POINTER_PUSH;
    }

    // A snake that was just turned round keeps going that way for a few steps,
    // unless it leads somewhere too small to fit in.
    const held = s.hold > 0 && d === s.dir && room > s.body.length;

    // Close to food, lots of room, clear of rival heads, plus a little noise so
    // the field never looks like a sorting algorithm.
    const score =
      -toApple +
      Math.min(room, ROOM_CAP) * 0.25 -
      headNear -
      shy +
      (held ? TURN_PULL : 0) +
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
    if (s.hold > 0) s.hold -= 1;
    const head = s.body[0];
    const nh = { x: head.x + DX[d], y: head.y + DY[d] };
    const wall = !inside(world, nh.x, nh.y);
    const eats = !wall && appleMask[nh.y * world.cols + nh.x] === 1;
    planned.push({ s, nh, eats, wall, next: [] });
  }

  // 2. The body each snake will have after moving. Tails only vacate when the
  //    snake did not eat. A snake that hits a wall has no body to claim.
  for (const p of planned) {
    if (p.wall) continue;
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
    if (p.wall) {
      dead.push({ p, cause: "wall" });
      continue;
    }
    const hk = key(world, p.nh.x, p.nh.y);
    if ((claims.get(hk) || 0) <= 1) continue;
    let cause = "self";
    for (const q of planned) {
      if (q === p || q.wall) continue;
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

  // 6. The dead leave food where they were, and go away for a while. They are
  //    still in their old body here, so the food comes from that.
  for (const { p, cause } of dead) {
    world.stats.deaths += 1;
    if (cause === "other") world.stats.byOther += 1;
    else if (cause === "headOn") world.stats.headOn += 1;
    else if (cause === "wall") world.stats.wall += 1;
    else world.stats.self += 1;

    const at = p.s.body[0];
    world.lastDeaths.push({
      id: p.s.id,
      cause,
      step: world.step,
      x: at.x,
      y: at.y,
    });
    p.s.body.forEach((c, i) => {
      if (i % 2 === 0 && inside(world, c.x, c.y))
        world.apples.set(key(world, c.x, c.y), { x: c.x, y: c.y });
    });
    p.s.alive = false;
    p.s.respawnIn = world.respawnSteps;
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
  const want = Math.round((world.cols * world.rows) / 300);
  // A crowded board may have few open cells, so the search is bounded.
  let guard = 0;
  while (world.sparkles.length < want && guard < 400) {
    guard += 1;
    const x = Math.floor(world.rng() * world.cols);
    const y = Math.floor(world.rng() * world.rows);
    if (!inside(world, x, y)) continue;
    world.sparkles.push({
      x,
      y,
      life: 6 + Math.floor(world.rng() * 18),
      ch: world.rng() < 0.6 ? "+" : world.rng() < 0.5 ? "*" : ".",
    });
  }
}

// ---- drawing ---------------------------------------------------------------

function emptyGrid(w, h) {
  return Array.from({ length: h }, () => new Array(w).fill(null));
}

/**
 * The board as separate layers of two-character cells. Grid coordinates are
 * offset by one for the border, so playable (x, y) sits at grid (x + 1, y + 1).
 */
function gridsFor(world) {
  const W = world.cols + 2;
  const H = world.rows + 2;
  const frame = emptyGrid(W, H);
  const accent = emptyGrid(W, H);
  const bodies = world.snakes.map(() => emptyGrid(W, H));

  // The border. Corners and edges are drawn in the frame layer.
  for (let x = 0; x < W; x += 1) {
    const corner = x === 0 || x === W - 1;
    frame[0][x] = corner ? "++" : "--";
    frame[H - 1][x] = corner ? "++" : "--";
  }
  for (let y = 1; y < H - 1; y += 1) {
    frame[y][0] = "| ";
    frame[y][W - 1] = " |";
  }

  for (const a of world.apples.values()) accent[a.y + 1][a.x + 1] = APPLE;

  for (const s of world.snakes) {
    if (!s.alive) continue;
    const g = bodies[s.id];
    s.body.forEach((c, i) => {
      const x = c.x + 1;
      const y = c.y + 1;
      if (i === 0) accent[y][x] = HEAD[s.dir];
      else if (i === s.body.length - 1) g[y][x] = TAIL;
      else g[y][x] = i % 2 === 1 ? SCALE_A : SCALE_B;
    });
  }

  // A sparkle gives way to anything else in its cell, so none sits on a snake.
  for (const sp of world.sparkles) {
    const x = sp.x + 1;
    const y = sp.y + 1;
    if (accent[y][x] || bodies.some((g) => g[y][x])) continue;
    accent[y][x] = ` ${sp.ch}`;
  }

  for (const d of world.lastDeaths) accent[d.y + 1][d.x + 1] = CRASH;

  return { frame, accent, bodies };
}

const rowsOf = (grid) => grid.map((r) => r.map((c) => c ?? "  ").join(""));

/** Write text into the top border, starting after the corner. */
function label(row, text) {
  const room = row.length - 4;
  const t = text.slice(0, room);
  return row.slice(0, 2) + t + row.slice(2 + t.length);
}

/**
 * Each layer as rows of text, ready to drop into its own <pre>. The border
 * carries the score, so it is obvious a game is being played.
 */
export function renderLayers(world) {
  const g = gridsFor(world);
  const frameRows = rowsOf(g.frame);
  const score = String(world.stats.eaten).padStart(4, "0");
  frameRows[0] = label(frameRows[0], ` SNAKE ${score} `);
  return {
    frame: frameRows,
    accent: rowsOf(g.accent),
    bodies: g.bodies.map(rowsOf),
  };
}

/** All layers merged into one text grid, for tests and quick inspection. */
export function render(world) {
  const g = gridsFor(world);
  const W = world.cols + 2;
  const H = world.rows + 2;
  const out = [];
  for (let y = 0; y < H; y += 1) {
    let line = "";
    for (let x = 0; x < W; x += 1) {
      const layers = [g.accent, ...g.bodies, g.frame];
      let cell = "  ";
      for (const layer of layers) {
        if (layer[y][x] !== null) {
          cell = layer[y][x];
          break;
        }
      }
      line += cell;
    }
    out.push(line);
  }
  return out;
}
