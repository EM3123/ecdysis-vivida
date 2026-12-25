// The band as particles. A picture is sampled into a cloud of coloured points
// that have a place, a speed and a home. They gather into the picture, and when
// the picture changes a wave runs along the band and each point lifts off,
// changes colour and settles again, the way a snake sheds from one end.
//
// The points live on the graphics chip (WebGL2 transform feedback), so the
// physics costs the page almost nothing. At rest the points sit exactly where
// the picture's pixels are, so the caller can swap in the real image and stop.

const FLOATS = 6; // place and speed, three numbers each
export const BLEED = 0.3; // how far the canvas reaches past the picture, per side
const SETTLE = 2.6; // seconds after a change until every point is home

const HEAD = `#version 300 es
precision highp float;
`;

// When the wave reaches a point. The same sum is done in JS, in waveAt().
const WAVE = `float wave(vec3 home, float r) { return .05 + (home.x + 1.) * .3 + r * .22; }
`;

const SIM = `${HEAD}${WAVE}
in vec3 aPlace, aSpeed, aHome, aRand;
out vec3 oPlace, oSpeed;
uniform float uTime, uSince, uStep, uKick;
uniform vec4 uPointer;
vec3 flow(vec3 p, float t) {
  return vec3(
    sin(p.y * 2.3 + t) + cos(p.z * 1.9 - t * .7),
    sin(p.x * 2.7 - t * .8) + cos(p.y * 1.7 + t),
    sin(p.x * 1.9 + p.y * 2.1 + t));
}
void main() {
  vec3 p = aPlace, v = aSpeed;
  float w = wave(aHome, aRand.x);
  float go = smoothstep(w, w + .55, uSince);
  float lift = uKick * exp(-pow((uSince - w) / .1, 2.));
  vec3 push = (flow(p * 1.6, uTime) * .8 + vec3(aRand.yz - .5, aRand.z) * 2.2 + vec3(0., .5, 0.)) * lift * 15.;
  vec2 away = p.xy - uPointer.xy;
  float d = length(away);
  push.xy += away / max(d, .02) * uPointer.w * 34. * exp(-d * d / .035) * (.5 + aRand.y);
  push.z += uPointer.w * 12. * exp(-d * d / .035) * aRand.z;
  float pull = mix(uKick > .5 ? 30. : .7, 30., go);
  float drag = 1.75 * sqrt(max(pull, 1.));
  v = (v + ((aHome - p) * pull + push) * uStep) / (1. + drag * uStep);
  p += v * uStep;
  if (!(dot(p, p) + dot(v, v) < 1e4)) { p = aHome; v = vec3(0.); }
  oPlace = p; oSpeed = v;
  gl_Position = vec4(0.);
}`;

const NOTHING = `${HEAD}out vec4 o; void main() { o = vec4(0.); }`;

const DRAW = `${HEAD}${WAVE}
in vec3 aPlace, aHome, aRand, aFrom, aTo;
out vec3 vColor;
uniform float uSince, uSize;
uniform vec2 uScale;
void main() {
  float w = wave(aHome, aRand.x);
  vColor = mix(aFrom, aTo, smoothstep(w, w + .3, uSince));
  float near = 1. / max(.35, 1. - aPlace.z * .5);
  gl_Position = vec4(aPlace.xy * uScale * near, 0., 1.);
  gl_PointSize = uSize * near;
  // Thin the cloud out towards the edge of the canvas, so it never looks cut off.
  vec2 edge = abs(gl_Position.xy);
  if (max(edge.x, edge.y) > .7 + aRand.y * .3) gl_Position = vec4(9., 9., 0., 1.);
}`;

const DOT = `${HEAD}in vec3 vColor; out vec4 o;
void main() {
  vec2 d = gl_PointCoord - .5;
  if (dot(d, d) > .25) discard;
  o = vec4(vColor, 1.);
}`;

const waveAt = (x, r) => 0.05 + (x + 1) * 0.3 + r * 0.22;
const smooth = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

// A small seeded generator, so two pictures with the same outline give the same
// points in the same order, and a change of colour moves nothing sideways.
function seeded(seed) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
}

/** Read a loaded picture into `count` points: homes in -1..1 and colours in 0..1. */
export function samplePixels(data, w, h, count) {
  const solid = [];
  for (let i = 0; i < w * h; i++) if (data[i * 4 + 3] > 200) solid.push(i);
  if (!solid.length) return null;
  const rnd = seeded(7);
  for (let i = solid.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [solid[i], solid[j]] = [solid[j], solid[i]];
  }
  const home = new Float32Array(count * 3);
  const color = new Float32Array(count * 3);
  const tall = h / w;
  for (let i = 0; i < count; i++) {
    const p = solid[i % solid.length];
    home[i * 3] = (((p % w) + rnd()) / w) * 2 - 1;
    home[i * 3 + 1] = (1 - ((Math.floor(p / w) + rnd()) / h) * 2) * tall;
    for (let c = 0; c < 3; c++) color[i * 3 + c] = data[p * 4 + c] / 255;
  }
  return { home, color, tall, fill: solid.length / (w * h) };
}

function readImage(img) {
  const w = 480;
  const h = Math.round((w * img.naturalHeight) / img.naturalWidth);
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const x = c.getContext("2d", { willReadFrequently: true });
  x.drawImage(img, 0, 0, w, h);
  return [x.getImageData(0, 0, w, h).data, w, h];
}

function program(gl, vertex, fragment, attributes, feedback) {
  const p = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ]) {
    const s = gl.createShader(type);
    gl.shaderSource(s, source);
    gl.compileShader(s);
    gl.attachShader(p, s);
  }
  attributes.forEach((name, i) => gl.bindAttribLocation(p, i, name));
  if (feedback)
    gl.transformFeedbackVaryings(p, feedback, gl.INTERLEAVED_ATTRIBS);
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS))
    throw new Error(gl.getProgramInfoLog(p) || "The shader did not link");
  const found = {};
  return {
    p,
    at: (name) => (found[name] ??= gl.getUniformLocation(p, name)),
  };
}

/**
 * @param {HTMLCanvasElement} canvas reaches BLEED past the picture on every side
 * @param {{count?: number, onRest?: () => void}} options
 */
export function createParticles(canvas, { count = 60000, onRest } = {}) {
  const gl = canvas.getContext("webgl2", { alpha: true, antialias: false });
  if (!gl) return null;

  const sim = program(
    gl,
    SIM,
    NOTHING,
    ["aPlace", "aSpeed", "aHome", "aRand"],
    ["oPlace", "oSpeed"],
  );
  const draw = program(gl, DRAW, DOT, [
    "aPlace",
    "aSpeed",
    "aHome",
    "aRand",
    "aFrom",
    "aTo",
  ]);

  const rand = new Float32Array(count * 3);
  const start = new Float32Array(count * FLOATS);
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2;
    const r = 0.5 + Math.random() * 0.9;
    start.set(
      [Math.cos(a) * r, Math.sin(a) * r * 0.7, (Math.random() - 0.5) * 1.2],
      i * FLOATS,
    );
    rand.set([Math.random(), Math.random(), Math.random()], i * 3);
  }

  const buffer = (data, use) => {
    const b = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, data, use);
    return b;
  };
  const state = [0, 1].map(() => buffer(start, gl.DYNAMIC_COPY));
  const blank = new Float32Array(count * 3);
  const homes = buffer(blank, gl.DYNAMIC_DRAW);
  const rands = buffer(rand, gl.STATIC_DRAW);
  const from = buffer(blank, gl.DYNAMIC_DRAW);
  const to = buffer(blank, gl.DYNAMIC_DRAW);
  const arrays = state.map((s) => {
    const v = gl.createVertexArray();
    gl.bindVertexArray(v);
    const attribute = (i, b, stride, offset) => {
      gl.bindBuffer(gl.ARRAY_BUFFER, b);
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, 3, gl.FLOAT, false, stride, offset);
    };
    attribute(0, s, FLOATS * 4, 0);
    attribute(1, s, FLOATS * 4, 12);
    [homes, rands, from, to].forEach((b, i) => attribute(i + 2, b, 0, 0));
    return v;
  });
  gl.bindVertexArray(null);
  // A buffer that is still bound here can't also receive transform feedback.
  gl.bindBuffer(gl.ARRAY_BUFFER, null);

  let flip = 0;
  let picture = null;
  let past = null; // the colours the points had when the last change began
  let since = 0;
  let time = 0;
  let kick = 0;
  let calm = 0; // seconds since anything last disturbed the points
  let last = 0;
  let frame = 0;
  let live = count; // how many points are drawn; falls on a slow machine
  const slow = [];
  const pointer = { x: 9, y: 9, force: 0 };

  const load = (b, data) => {
    gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, data);
    gl.bindBuffer(gl.ARRAY_BUFFER, null);
  };

  function step(dt) {
    time += dt;
    since += dt;
    pointer.force *= Math.exp(-dt * 5);
    gl.useProgram(sim.p);
    gl.uniform1f(sim.at("uTime"), time);
    gl.uniform1f(sim.at("uSince"), since);
    gl.uniform1f(sim.at("uStep"), dt);
    gl.uniform1f(sim.at("uKick"), kick);
    gl.uniform4f(sim.at("uPointer"), pointer.x, pointer.y, 0, pointer.force);
    gl.bindVertexArray(arrays[flip]);
    gl.enable(gl.RASTERIZER_DISCARD);
    gl.bindBufferBase(gl.TRANSFORM_FEEDBACK_BUFFER, 0, state[1 - flip]);
    gl.beginTransformFeedback(gl.POINTS);
    gl.drawArrays(gl.POINTS, 0, live);
    gl.endTransformFeedback();
    gl.bindBufferBase(gl.TRANSFORM_FEEDBACK_BUFFER, 0, null);
    gl.disable(gl.RASTERIZER_DISCARD);
    flip = 1 - flip;
  }

  function paint() {
    const reach = 1 + BLEED * 2;
    const w = canvas.width;
    gl.viewport(0, 0, w, canvas.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(draw.p);
    gl.uniform1f(draw.at("uSince"), since);
    gl.uniform2f(draw.at("uScale"), 1 / reach, 1 / (reach * picture.tall));
    // Points a little wider than the gap between them leave no holes at rest.
    const wide = w / reach;
    const gap = Math.sqrt((wide * wide * picture.tall * picture.fill) / live);
    gl.uniform1f(draw.at("uSize"), Math.max(1.5, gap * 2));
    gl.bindVertexArray(arrays[flip]);
    gl.drawArrays(gl.POINTS, 0, live);
    gl.bindVertexArray(null);
  }

  function tick(now) {
    frame = 0;
    const gone = last ? (now - last) / 1000 : 1 / 60;
    last = now;
    const dt = Math.min(gone, 1 / 20);
    // Draw fewer, larger points if the frames come slowly. It never goes back up.
    if (gone < 0.5) slow.push(gone);
    if (slow.length === 24) {
      const middle = slow.sort((a, b) => a - b)[12];
      if (middle > 0.03 && live > 12000) live = Math.round(live * 0.6);
      slow.length = 0;
    }
    step(dt / 2);
    step(dt / 2);
    paint();
    calm += dt;
    if (calm > SETTLE) {
      last = 0;
      onRest?.();
      return;
    }
    frame = requestAnimationFrame(tick);
  }

  const wake = () => {
    if (!frame && picture) {
      last = 0;
      frame = requestAnimationFrame(tick);
    }
  };

  return {
    /** Gather into a picture, or shed from the one on show into the next. */
    show(img) {
      const next = samplePixels(...readImage(img), count);
      if (!next) return;
      if (picture) {
        // A second change can come before the first is done, so start from the
        // colour each point has right now.
        const now = new Float32Array(count * 3);
        for (let i = 0; i < count; i++) {
          const w = waveAt(picture.home[i * 3], rand[i * 3]);
          const k = smooth(w, w + 0.3, since);
          for (let c = i * 3; c < i * 3 + 3; c++)
            now[c] = past[c] + (picture.color[c] - past[c]) * k;
        }
        past = now;
        kick = 1;
      } else {
        past = next.color;
      }
      picture = next;
      load(homes, next.home);
      load(from, past);
      load(to, next.color);
      since = 0;
      calm = 0;
      wake();
    },
    /** Push the points away from a spot, given in -1..1 across the picture. */
    push(x, y, force) {
      if (!picture) return;
      pointer.x = x;
      pointer.y = y * picture.tall;
      pointer.force = Math.min(1, pointer.force + force);
      calm = Math.max(0, Math.min(calm, SETTLE - 1.4));
      wake();
    },
    stop() {
      cancelAnimationFrame(frame);
      frame = 0;
      last = 0;
    },
    resume: () => calm <= SETTLE && wake(),
    destroy() {
      cancelAnimationFrame(frame);
      picture = null;
      for (const b of [...state, homes, rands, from, to]) gl.deleteBuffer(b);
      arrays.forEach((v) => gl.deleteVertexArray(v));
      gl.deleteProgram(sim.p);
      gl.deleteProgram(draw.p);
    },
  };
}
