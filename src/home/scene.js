// The opening scene: one enormous Vivida band lying across the page, and a
// phone you can hold to it.
//
// World units are CSS pixels, with the origin at the centre of the section, so
// the band can be laid out against the words. The band has the real one's
// features (scales, the line, the circle, the pin hole) at a silly length.

import {
  AmbientLight,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  CatmullRomCurve3,
  DataTexture,
  DirectionalLight,
  Group,
  LinearFilter,
  LinearMipmapLinearFilter,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  NearestFilter,
  PCFShadowMap,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  RepeatWrapping,
  Scene,
  ShadowMaterial,
  SRGBColorSpace,
  Vector2,
  Vector3,
  WebGLRenderer,
} from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { createPhoneScreen } from "./phoneScreen.js";
import { DESIGNS } from "./designs.js";
import { createSkin, GLYPHS } from "./skin.js";

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const smooth = (a, b, x) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const lerp = (a, b, t) => a + (b - a) * t;

// Band proportions, in band units. The strap is 10.8 units wide.
const STRAP = 10.8;
const HEAD = 14.6;
const CIRCLE_AT = 20;
const HOLE_AT = 5.4;
const SCALE_LONG = 2.35;
const SCALE_WIDE = 2.16;

const STATIONS = 300;
const RING = 66;

// The strap's cross-section: a soft slab, as [across, up] from -1 to 1. Points
// are spread evenly over the top, which is the side people see.
const SECTION = Array.from({ length: RING }, (_, j) => {
  const over = 52;
  const top = j <= over;
  const f = top ? j / over : (j - over) / (RING - over);
  const x = Math.sin((0.5 - f) * Math.PI) * (top ? 1 : -1);
  const y = (1 - Math.abs(x) ** 3.2) ** 0.44;
  return [x, top ? y : -y];
});

/* ---------- textures ---------------------------------------------------- */

// One repeat of the overlapping scales: slope in rg, height in b, tone in a.
// The second texture says which scale owns each point, so it gets one letter.
function bakeScales() {
  const n = 256;
  const h = new Float32Array(n * n);
  const owner = new Uint8Array(n * n * 4);
  const relief = new Uint8Array(n * n * 4);
  for (let y = 0; y < n; y += 1)
    for (let x = 0; x < n; x += 1) {
      const p = (x + 0.5) / n;
      const q = (y + 0.5) / n;
      let best = -0.35;
      let bi = 0;
      let bj = 0;
      for (let i = -1; i <= 2; i += 1)
        for (let j = -1; j <= 2; j += 1)
          for (const o of [0, 0.5]) {
            const ci = i + o;
            const cj = j + o;
            const dx = p - ci;
            const dy = q - cj;
            const e = Math.abs(dx) * 1.94;
            const f = Math.abs(dy) * 1.94;
            const d = (e ** 1.4 + f ** 1.4) ** (1 / 1.4);
            if (d >= 1) continue;
            const z = smooth(0, 0.2, 1 - d) * (0.5 + dx * 0.66 - 0.2 * (dy * 2) ** 2);
            if (z > best) {
              best = z;
              bi = ci;
              bj = cj;
            }
          }
      const k = y * n + x;
      h[k] = best;
      owner[k * 4] = Math.round((bi + 2) * 2 * 20);
      owner[k * 4 + 1] = Math.round((bj + 2) * 2 * 20);
      owner[k * 4 + 3] = 255;
    }
  for (let y = 0; y < n; y += 1)
    for (let x = 0; x < n; x += 1) {
      const at = (a, b) => h[((b + n) % n) * n + ((a + n) % n)];
      const k = y * n + x;
      const sx = ((at(x + 1, y) - at(x - 1, y)) * n) / 2 / SCALE_LONG;
      const sy = ((at(x, y + 1) - at(x, y - 1)) * n) / 2 / SCALE_WIDE;
      relief[k * 4] = clamp(sx / 6 + 0.5) * 255;
      relief[k * 4 + 1] = clamp(sy / 6 + 0.5) * 255;
      relief[k * 4 + 2] = clamp(h[k] * 0.8 + 0.3) * 255;
      relief[k * 4 + 3] = 255;
    }
  const make = (data, filter, mip) => {
    const t = new DataTexture(data, n, n);
    t.wrapS = RepeatWrapping;
    t.wrapT = RepeatWrapping;
    t.magFilter = filter;
    t.minFilter = mip ? LinearMipmapLinearFilter : filter;
    t.generateMipmaps = mip;
    t.needsUpdate = true;
    return t;
  };
  const r = make(relief, LinearFilter, true);
  r.anisotropy = 8;
  return { relief: r, owner: make(owner, NearestFilter, false) };
}

const ATLAS = 12;
function bakeLetters() {
  const cell = 96;
  const c = document.createElement("canvas");
  c.width = ATLAS * cell;
  c.height = ATLAS * cell;
  const g = c.getContext("2d");
  g.fillStyle = "#000";
  g.fillRect(0, 0, c.width, c.height);
  g.fillStyle = "#fff";
  g.font = `800 70px "Martian Mono", monospace`;
  g.textAlign = "center";
  g.textBaseline = "alphabetic";
  [...GLYPHS].forEach((ch, i) =>
    g.fillText(ch, ((i % ATLAS) + 0.5) * cell, (Math.floor(i / ATLAS) + 0.77) * cell),
  );
  const t = new CanvasTexture(c);
  t.flipY = false;
  t.minFilter = LinearMipmapLinearFilter;
  t.anisotropy = 8;
  return t;
}

/* ---------- the band's surface ------------------------------------------ */

const PARS = /* glsl */ `
varying vec2 vBand;
uniform sampler2D uRelief, uOwner, uSkin, uAtlas;
uniform vec2 uGrid;
uniform float uTurn, uCircle;
uniform vec3 uInk, uLit, uLine, uMark;
uniform float uDarkLit, uTwoTone, uShed;
float discRelief(vec2 p){
  float d = length(p - vec2(${CIRCLE_AT.toFixed(1)}, 0.));
  float h = -.62 * (1. - smoothstep(4.5, 4.95, d)) + .34 * exp(-pow((d - 5.3) / .32, 2.));
  float e = length(p - vec2(${HOLE_AT.toFixed(1)}, 0.));
  h += -1.6 * (1. - smoothstep(.85, 1.05, e)) + .2 * exp(-pow((e - 1.35) / .22, 2.));
  float l = smoothstep(31., 32.4, p.x) * (1. - smoothstep(.55, .85, abs(p.y)));
  return h - .3 * l;
}
`;

const SURFACE = /* glsl */ `
  vec2 bp = vBand;
  float halfW = mix(${(STRAP / 2).toFixed(2)}, ${(HEAD / 2).toFixed(2)}, 1. - smoothstep(26., 44., bp.x));
  float dCircle = length(bp - vec2(${CIRCLE_AT.toFixed(1)}, 0.));
  float lineOn = smoothstep(31.6, 32.4, bp.x) * (1. - smoothstep(.5, .62, abs(bp.y)));
  float lineNear = smoothstep(30.8, 32., bp.x) * (1. - smoothstep(.62, 1., abs(bp.y)));
  float scaly = smoothstep(10.5, 13., bp.x) * smoothstep(5.8, 7., dCircle)
              * (1. - smoothstep(halfW - 1.2, halfW - .3, abs(bp.y))) * (1. - lineNear);
  vec2 lat = bp / vec2(${SCALE_LONG.toFixed(2)}, ${SCALE_WIDE.toFixed(2)});
  vec4 relief = texture2D(uRelief, lat);
  vec2 own = floor(texture2D(uOwner, lat).rg * 255. / 20. + .5) * .5 - 2.;
  vec2 centre = floor(lat) + own;
  vec2 cellId = vec2(floor(centre.x + .01), floor(centre.y * 2. + .5) + (uGrid.y - 1.) * .5);
  vec4 cell = texture2D(uSkin, (cellId + .5) / uGrid);
  float wake = cell.g * scaly;
  vec2 gl = (lat - centre) * vec2(${SCALE_LONG.toFixed(2)}, ${SCALE_WIDE.toFixed(2)}) / 1.62;
  gl.x -= .06;
  gl = step(uTurn, centre.x) > .5 ? gl : -gl;
  float code = floor(cell.r * 255. + .5);
  vec2 guv = (vec2(mod(code, ${ATLAS}.), floor(code / ${ATLAS}.)) + clamp(gl + .5, .02, .98)) / ${ATLAS}.;
  float inkOn = textureGrad(uAtlas, guv, dFdx(lat) / ${ATLAS}. , dFdy(lat) / ${ATLAS}.).r;
  inkOn *= step(abs(gl.x), .48) * step(abs(gl.y), .48) * scaly;
  float gap = smoothstep(.34, .06, relief.b) * scaly;
  // The old skin: dull paper from uShed back to the tail, rolled up at its edge.
  float old = smoothstep(uShed - .12, uShed + .12, bp.x + .5 * sin(bp.y * 1.7) + .25 * sin(bp.y * 4.1));
  float roll = old * (1. - smoothstep(uShed + 2.6, uShed + 3.8, bp.x));
  float crease = .5 + .5 * sin((bp.x - uShed) * 5.2 + sin(bp.y * 1.3) * 1.4);
`;

function patch(material, uniforms) {
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nattribute vec2 band;\nvarying vec2 vBand;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvBand = band;");
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", `#include <common>\n${PARS}`)
      .replace(
        "#include <color_fragment>",
        /* glsl */ `${SURFACE}
        diffuseColor.rgb *= 1. + scaly * (cell.b - .5) * .16;
        diffuseColor.rgb = mix(diffuseColor.rgb, uInk, gap * .62);
        diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * .5, wake * .6 * (1. - uDarkLit));
        diffuseColor.rgb = mix(diffuseColor.rgb, uMark, inkOn * (1. - wake) * .92);
        diffuseColor.rgb = mix(diffuseColor.rgb, uInk, inkOn * wake * uDarkLit);
        diffuseColor.rgb = mix(diffuseColor.rgb, uLine, lineOn);
        diffuseColor.rgb = mix(diffuseColor.rgb, uInk, 1. - smoothstep(.8, 1., length(bp - vec2(${HOLE_AT.toFixed(1)}, 0.))));
        vec3 paper = vec3(.74, .58, .38) * (1. - gap * .55) * (1. + scaly * (cell.b - .5) * .2);
        paper = mix(paper, vec3(.2, .08, .05), inkOn * wake * .82 * (1. - roll));
        paper = mix(paper, vec3(.86, .74, .54) * (.62 + .45 * crease), roll);
        diffuseColor.rgb = mix(diffuseColor.rgb, paper, old);
        diffuseColor.rgb *= 1. - .45 * (1. - old) * smoothstep(uShed - 2.4, uShed, bp.x);
        float ringLight = uCircle * exp(-pow((dCircle - 5.) / .34, 2.));`,
      )
      .replace(
        "#include <normal_fragment_maps>",
        /* glsl */ `
        {
          vec3 q0 = dFdx(-vViewPosition), q1 = dFdy(-vViewPosition);
          vec2 s0 = dFdx(bp), s1 = dFdy(bp);
          vec3 c1 = cross(q1, normal), c0 = cross(normal, q0);
          vec3 T = c1 * s0.x + c0 * s1.x, B = c1 * s0.y + c0 * s1.y;
          float det = max(dot(T, T), dot(B, B));
          float sc = det == 0. ? 0. : inversesqrt(det);
          vec2 g = (relief.rg - .5) * 6. * scaly * .72;
          float h0 = discRelief(bp);
          g += vec2(discRelief(bp + vec2(.05, 0.)) - h0, discRelief(bp + vec2(0., .05)) - h0) / .05 * .8;
          normal = normalize(normal - (T * g.x + B * g.y) * sc);
        }`,
      )
      .replace(
        "#include <emissivemap_fragment>",
        /* glsl */ `#include <emissivemap_fragment>
        float side = step(.5, fract(centre.y));
        vec3 lit = mix(uLit, uLit * vec3(1., .5, .4), side * uTwoTone);
        totalEmissiveRadiance += lit * inkOn * wake * (1. - uDarkLit) * (1. - old) + uLit * ringLight;`,
      );
  };
}

/* ---------- layout ------------------------------------------------------- */

// Where the band lies for a section w by h, in page pixels from the top left.
// Phones and upright tablets stack the words above the band. home.css has the same rule.
const TALL = "(max-width: 759px), (max-aspect-ratio: 1/1)";
function layoutFor(w, h, tall, wordsEnd = 0) {
  if (tall) {
    // Words, then the band, then the rest, so everything is set by width.
    const top = wordsEnd + w * 0.31;
    const low = top + w * 0.62;
    return {
      band: w * 0.235,
      path: [
        [w * 3, low - 60], [w * 1.5, low - 24], [w * 0.98, low], [w * 0.62, low + 12],
        [w * 0.3, low + 2], [w * 0.115, (top + low) / 2], [w * 0.3, top + 4],
        [w * 0.6, top + 8], [w * 0.84, top - 4],
      ],
      phone: w * 0.35,
      home: [w * 0.84, top + w * 0.44, 0.16],
    };
  }
  const band = clamp(Math.min(w * 0.105, h * 0.17), 100, 200);
  return {
    band,
    path: [
      [w * 0.62, h + 1500], [w * 0.52, h + 420], [w * 0.41, h * 1.1], [w * 0.29, h * 0.985],
      [w * 0.17, h * 0.95], [w * 0.076, h * 0.775], [w * 0.17, h * 0.606],
      [w * 0.31, h * 0.592], [w * 0.44, h * 0.602], [w * 0.565, h * 0.585],
    ],
    phone: clamp(h * 0.222, 150, 250),
    home: [w * 0.5, h * 1.06, 0.2],
  };
}

// A band on its own, in a box w by h, with its head toward the right.
function strapLayoutFor(w, h, straight) {
  if (w < 760 && !straight) {
    const band = Math.min(w * 0.215, h * 0.3);
    const top = h * 0.3;
    const low = h * 0.74;
    return {
      band,
      path: [
        [w * 3, low - 30], [w * 1.5, low - 14], [w * 0.98, low], [w * 0.62, low + 8],
        [w * 0.3, low + 2], [w * 0.13, (top + low) / 2], [w * 0.3, top + 4],
        [w * 0.6, top + 8], [w * 0.86, top - 4],
      ],
    };
  }
  return {
    band: Math.min(h * 0.44, w * (w < 760 ? 0.22 : 0.12), 190),
    path: [
      [-w * 0.9, h * 0.6], [-w * 0.2, h * 0.66], [w * 0.12, h * 0.42], [w * 0.38, h * 0.52],
      [w * 0.64, h * 0.56], [w * 0.92, h * 0.44],
    ],
  };
}

/* ---------- scene -------------------------------------------------------- */

// Without a handle there is no phone: just the band, which can be given words
// and a colour.
export function createScene({ canvas, section, handle = null, onState, design = "coral", straight = false }) {
  const alone = !handle;
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  renderer.setClearColor(0, 0);

  const scene = new Scene();
  const pmrem = new PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  scene.environment = pmrem.fromScene(room, 0.03).texture;
  scene.environmentIntensity = 0.3;
  pmrem.dispose();

  const camera = new PerspectiveCamera(30, 1, 100, 20000);
  scene.add(new AmbientLight("#ffd9d9", 0.3));
  const key = new DirectionalLight("#fff3e2", 2.15);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.radius = 7;
  key.shadow.bias = -0.0006;
  key.shadow.normalBias = 6;
  scene.add(key, key.target);

  const ground = new Mesh(new PlaneGeometry(1, 1), new ShadowMaterial({ color: "#a3123f", opacity: 0.34 }));
  ground.receiveShadow = true;
  scene.add(ground);

  /* band */
  const rowsN = 15;
  const skin = createSkin(110, rowsN);
  const skinTex = new DataTexture(skin.data, skin.cols, skin.rows);
  skinTex.needsUpdate = true;
  const scales = bakeScales();
  const rgb = (hex) => {
    const v = [1, 3, 5].map((i) => (parseInt(hex.slice(i, i + 2), 16) / 255) ** 2.2);
    return new Vector3(...v);
  };
  const uniforms = {
    uRelief: { value: scales.relief },
    uOwner: { value: scales.owner },
    uSkin: { value: skinTex },
    uAtlas: { value: bakeLetters() },
    uGrid: { value: new Vector2(skin.cols, skin.rows) },
    uTurn: { value: 1000 },
    uMark: { value: rgb("#6a0f1c") },
    uDarkLit: { value: 0 },
    uTwoTone: { value: alone ? 0 : 1 },
    uCircle: { value: 0 },
    uShed: { value: 1e6 },
    uInk: { value: rgb("#6a0f1c") },
    uLit: { value: rgb("#fff1d8") },
    uLine: { value: rgb("#ffcf33") },
  };
  const rubber = new MeshPhysicalMaterial({
    color: "#f0452f",
    roughness: 0.52,
    clearcoat: 0.2,
    clearcoatRoughness: 0.5,
  });
  patch(rubber, uniforms);
  const setDesign = (key) => {
    const d = DESIGNS[key];
    rubber.color.set(d.body);
    uniforms.uInk.value = rgb(d.ink);
    uniforms.uMark.value = rgb(d.mark ?? d.ink);
    uniforms.uLine.value = rgb(d.line);
    uniforms.uDarkLit.value = d.darkLetters ? 1 : 0;
    ground.material.color.set(d.shadow);
  };
  setDesign(design);

  const N = STATIONS + 1;
  const positions = new Float32Array(N * RING * 3);
  const bandUv = new Float32Array(N * RING * 2);
  const index = [];
  for (let i = 0; i < STATIONS; i += 1)
    for (let j = 0; j < RING; j += 1) {
      const a = i * RING + j;
      const b = i * RING + ((j + 1) % RING);
      index.push(a, b, a + RING, b, b + RING, a + RING);
    }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(positions, 3));
  geometry.setAttribute("band", new BufferAttribute(bandUv, 2));
  geometry.setIndex(index);
  const strap = new Mesh(geometry, rubber);
  strap.castShadow = true;
  strap.receiveShadow = true;
  strap.frustumCulled = false;
  scene.add(strap);

  /* phone */
  const screen = createPhoneScreen();
  const screenTex = new CanvasTexture(screen.canvas);
  screenTex.colorSpace = SRGBColorSpace;
  screenTex.minFilter = LinearMipmapLinearFilter;
  screenTex.anisotropy = 8;
  const phone = new Group();
  scene.add(phone);
  // The screen picture has its own rounded corners, so a plain sheet will do.
  const glass = new Mesh(
    new PlaneGeometry(0.0668, 0.1452),
    new MeshBasicMaterial({ map: screenTex, transparent: true, toneMapped: false }),
  );
  glass.position.z = 0.0072;
  let phoneReady = false;
  phone.visible = !alone;
  if (!alone) new GLTFLoader().load("/models/phone.glb", ({ scene: model }) => {
    if (dead) return;
    model.traverse((o) => {
      if (!o.isMesh) return;
      o.castShadow = true;
      if (/apple-logo/.test(o.name) || /apple-logo/.test(o.material.name)) o.visible = false;
      if (/anodised|antenna/.test(o.material.name)) {
        o.material.color.set("#1c1214");
        o.material.map = null;
        o.material.roughness = 0.34;
      }
    });
    model.position.y = -0.07503;
    phone.add(model, glass);
    phoneReady = true;
    paint();
  });

  /* state */
  let W = 1;
  let H = 1;
  let L = layoutFor(1280, 800);
  let q = 1;
  let curve = null;
  let curveLength = 1;
  let bodyLength = 1;
  let time = 0;
  let entered = 0; // 0 outside the page, 1 in place
  let name = "Sam";
  let still = false;
  let dead = false;
  const table = { pos: [], ang: [] };
  const pointer = { x: 0, y: 0, on: false, moved: 0 };
  const look = { a: 0, v: 0, lift: 1 };
  const ph = { x: 0, y: 0, z: 0, r: 0, vx: 0, vy: 0, placed: false, drag: false, dx: 0, dy: 0 };
  const read = { mode: "wait", t: 0, front: -1, held: false, auto: 0, demoed: false };
  const shed = { on: false, f: 0, at: 1e6, words: "" };
  const speech = { on: false, front: 0 };
  const circle = new Vector3();
  let circleAngle = 0;
  const spine = new Float32Array(N * 3);

  const toWorld = (x, y) => [x - W / 2, H / 2 - y];

  const title = section.querySelector("h1");
  const titleEnd = () => (title ? title.offsetTop + title.offsetHeight : 0);
  const resize = () => {
    const box = section.getBoundingClientRect();
    W = box.width;
    H = box.height;
    L = alone
      ? strapLayoutFor(W, H, straight)
      : layoutFor(W, H, window.matchMedia(TALL).matches, titleEnd());
    q = L.band / STRAP;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, W < 760 ? 2.5 : 2));
    renderer.setSize(W, H, false);
    const D = Math.max(W, H) * 1.9;
    camera.fov = (2 * Math.atan(H / 2 / D) * 180) / Math.PI;
    camera.aspect = W / H;
    camera.far = D * 2;
    camera.position.set(0, 0, D);
    camera.updateProjectionMatrix();
    const reach = Math.max(W, H) * 0.62;
    key.position.set(-W * 0.3, H * 0.62, 1150);
    Object.assign(key.shadow.camera, { left: -reach, right: reach, top: reach, bottom: -reach, near: 10, far: 3000 });
    key.shadow.camera.updateProjectionMatrix();
    ground.scale.set(W * 1.6, H * 1.6, 1);

    curve = new CatmullRomCurve3(
      L.path.map(([x, y]) => new Vector3(...toWorld(x, y), 0)),
      false,
      "centripetal",
    );
    curve.arcLengthDivisions = 600;
    curve.updateArcLengths();
    curveLength = curve.getLength();
    bodyLength = Math.min(curveLength, (skin.cols - 2) * SCALE_LONG * q);
    table.pos = [];
    table.ang = [];
    let last = 0;
    let turnAt = 0;
    for (let i = 0; i <= 500; i += 1) {
      table.pos.push(curve.getPointAt(i / 500));
      const t = curve.getTangentAt(i / 500);
      let a = Math.atan2(t.y, t.x);
      while (a - last > Math.PI) a -= Math.PI * 2;
      while (a - last < -Math.PI) a += Math.PI * 2;
      table.ang.push(a);
      if (Math.cos(a) < 0) turnAt = i;
      last = a;
    }
    const turnCol = turnAt === 0 ? skin.cols : Math.floor(((1 - turnAt / 500) * curveLength) / q / SCALE_LONG);
    uniforms.uTurn.value = turnCol;
    skin.setTurn(turnCol);
    ph.placed = false;
    if (shed.on) placeShed();
    if (still) settle();
    paint();
  };

  // Turn how far the skin is pulled, 0 to 1, into a place along the band. Where
  // the band lies straight, the edge sits over the slider's handle. Where it is
  // folded, the pull is measured along the part that is on the page.
  const placeShed = () => {
    if (!curve) return;
    const folded = W < 760 && !straight;
    const x = W * lerp(0.46, -0.46, shed.f);
    const i = table.pos.findIndex((p) => p.x > (folded ? -W / 2 : x) && p.x < W / 2);
    const back = ((1 - (i < 0 ? 500 : i) / 500) * curveLength) / q;
    shed.at = folded ? back * shed.f : shed.f === 1 ? 1e6 : back;
    if (shed.f === 1) shed.at = 1e6;
    uniforms.uShed.value = shed.at;
    skin.setOld(shed.words, Math.round(shed.at / SCALE_LONG));
  };

  const sample = (s) => {
    const f = clamp(s / curveLength) * 500;
    const i = Math.min(499, Math.floor(f));
    const k = f - i;
    const a = table.pos[i];
    const b = table.pos[i + 1];
    return [lerp(a.x, b.x, k), lerp(a.y, b.y, k), lerp(table.ang[i], table.ang[i + 1], k)];
  };

  /* the band's body, tail to head */
  const buildBand = () => {
    const headAt = curveLength * lerp(0.06, 1, entered);
    const reach = 46 * q; // the front part, which can lift and look round
    const len = bodyLength;
    // Stations crowd toward the head, where the shape changes fastest.
    const dist = (i) => {
      const f = 1 - i / STATIONS;
      return len * (0.35 * f + 0.65 * f * f);
    };
    let x = 0;
    let y = 0;
    let z = 0;
    let prev = 0;
    let begun = false;
    const breath = Math.sin(time * 1.5) * 0.05;
    for (let i = 0; i <= STATIONS; i += 1) {
      const u = dist(i);
      const [px, py, ang] = sample(headAt - u);
      const slither = still ? 0 : Math.sin(u * 0.0085 + time * 1.15) * L.band * 0.045 * smooth(0, 300, u);
      let heading = ang;
      let pitch = 0;
      if (u > reach) {
        x = px - Math.sin(ang) * slither;
        y = py + Math.cos(ang) * slither;
        z = 0;
      } else {
        const k = 1 - u / reach;
        if (!begun) begun = true;
        heading = ang + look.a * smooth(0, 0.85, k);
        pitch = (0.62 + breath) * look.lift * Math.sin(Math.min(1, k * 1.1) ** 0.8 * Math.PI) * 0.72;
        const ds = prev - u;
        x += Math.cos(heading) * Math.cos(pitch) * ds;
        y += Math.sin(heading) * Math.cos(pitch) * ds;
        z += Math.sin(pitch) * ds;
      }
      prev = u;
      spine[i * 3] = x;
      spine[i * 3 + 1] = y;
      spine[i * 3 + 2] = z;

      const ub = u / q;
      let w = lerp(HEAD, STRAP, smooth(26, 44, ub));
      let t = lerp(4.1, 4.6, smooth(26, 44, ub));
      if (shed.on) {
        // Old skin sits a little proud of the new, and bunches where it is pulled.
        const back = ub - shed.at;
        const puff = smooth(-0.3, 0.9, back) * (0.035 + 0.15 * (1 - smooth(1.6, 4.6, back)));
        w *= 1 + puff;
        t *= 1 + puff * 2;
      }
      const nose = clamp(ub / 4.6);
      w *= 0.62 + 0.38 * Math.sqrt(1 - (1 - nose) ** 2);
      const tip = clamp(ub / 1.5);
      const round = Math.sqrt(1 - (1 - tip) ** 2);
      w *= 0.86 + 0.14 * round;
      t *= 0.12 + 0.88 * round;
      if (i === STATIONS) {
        w *= 0.5;
        t *= 0.05;
      }
      const [ch, sh, cp, sp] = [Math.cos(heading), Math.sin(heading), Math.cos(pitch), Math.sin(pitch)];
      for (let j = 0; j < RING; j += 1) {
        const [ax, ay] = SECTION[j];
        const across = (ax * w) / 2;
        const up = (ay * t) / 2 + 2.2;
        const k = (i * RING + j) * 3;
        // side = (-sh, ch, 0), normal = (-sp ch, -sp sh, cp)
        positions[k] = x + (-sh * across - sp * ch * up) * q;
        positions[k + 1] = y + (ch * across - sp * sh * up) * q;
        positions[k + 2] = z + cp * up * q;
        const m = (i * RING + j) * 2;
        bandUv[m] = ay >= -0.2 ? ub : -100;
        bandUv[m + 1] = across;
      }
      if (i > 0 && prev <= CIRCLE_AT * q && dist(i - 1) > CIRCLE_AT * q) {
        circle.set(x, y, z + 4 * q);
        circleAngle = heading;
      }
    }
    geometry.attributes.position.needsUpdate = true;
    geometry.attributes.band.needsUpdate = true;
    geometry.computeVertexNormals();
  };

  /* waking the skin */
  const exciteNear = (wx, wy, radius, seconds) => {
    let best = Infinity;
    let at = 0;
    for (let i = 0; i <= STATIONS; i += 1) {
      const d = (spine[i * 3] - wx) ** 2 + (spine[i * 3 + 1] - wy) ** 2;
      if (d < best) {
        best = d;
        at = i;
      }
    }
    if (Math.sqrt(best) > L.band * 0.75) return;
    const f = 1 - at / STATIONS;
    const u = (bodyLength * (0.35 * f + 0.65 * f * f)) / q;
    const i2 = Math.min(at + 1, STATIONS);
    const i1 = i2 - 1;
    const tx = spine[i2 * 3] - spine[i1 * 3];
    const ty = spine[i2 * 3 + 1] - spine[i1 * 3 + 1];
    const m = Math.hypot(tx, ty) || 1;
    const v = ((-(ty / m) * (wx - spine[at * 3]) + (tx / m) * (wy - spine[at * 3 + 1]))) / q;
    for (let r = -skin.half; r <= skin.half; r += 1)
      for (let c = Math.floor((u - radius) / SCALE_LONG) - 1; c <= (u + radius) / SCALE_LONG + 1; c += 1) {
        const cu = (c + (Math.abs(r) % 2 ? 0.5 : 0)) * SCALE_LONG;
        const cv = (r / 2) * SCALE_WIDE;
        if (Math.hypot(cu - u, cv - v) < radius) skin.excite(c, r, seconds);
      }
  };

  const setMode = (mode) => {
    if (read.mode === mode) return;
    read.mode = mode;
    read.t = 0;
    onState?.(mode);
  };

  const wakeAll = (seconds) => {
    for (let r = -skin.half; r <= skin.half; r += 1)
      for (let c = 0; c < skin.cols; c += 1) skin.excite(c, r, seconds);
  };

  const settle = () => {
    entered = 1;
    look.a = 0;
    buildBand();
    if (alone) {
      wakeAll(1e9);
      skin.step(5, 0);
      return;
    }
    read.held = true;
    read.auto = 1e9;
    ph.placed = false;
    movePhone(0);
    setMode("card");
    read.t = 1.2;
    read.front = 1e4;
    wakeAll(1e9);
    skin.step(5, 0);
    uniforms.uCircle.value = 1;
  };

  /* the phone: rests at home, follows a drag, and can be sent to the circle */
  const phoneScale = () => L.phone / 0.0717;
  function phoneTarget() {
    const long = L.phone * 2.09;
    if (ph.drag) return { x: ph.dx, y: ph.dy, z: circle.z + L.band * 0.62, r: -0.05 };
    if (read.auto > 0) {
      // Top edge over the circle, coming in from below.
      const r = 0.1;
      return {
        x: circle.x + Math.sin(r) * long * 0.4,
        y: circle.y - Math.cos(r) * long * 0.4,
        z: circle.z + L.band * 0.42,
        r,
      };
    }
    const [hx, hy] = toWorld(L.home[0], L.home[1]);
    return { x: hx, y: hy, z: 62, r: L.home[2] };
  }
  function movePhone(dt) {
    const to = phoneTarget();
    if (!ph.placed) {
      Object.assign(ph, { x: to.x, y: to.y, z: to.z, r: to.r, vx: 0, vy: 0, placed: true });
      if (!still && entered < 1 && !read.demoed) ph.y -= H * 0.7;
    }
    const n = Math.max(1, Math.ceil(dt / 0.008));
    const h = dt / n;
    for (let i = 0; i < n; i += 1) {
      const stiff = ph.drag ? 260 : 62;
      const damp = ph.drag ? 30 : 13.5;
      ph.vx += ((to.x - ph.x) * stiff - ph.vx * damp) * h;
      ph.vy += ((to.y - ph.y) * stiff - ph.vy * damp) * h;
      ph.x += ph.vx * h;
      ph.y += ph.vy * h;
    }
    const k = 1 - Math.exp(-dt * 7);
    ph.z += (to.z - ph.z) * k;
    ph.r += (to.r - ph.r) * k;
    phone.position.set(ph.x, ph.y, ph.z);
    phone.scale.setScalar(phoneScale());
    phone.rotation.set(
      clamp(-ph.vy * 0.00035, -0.5, 0.5) - 0.1,
      clamp(ph.vx * 0.00035, -0.5, 0.5) + 0.1,
      ph.r - clamp(ph.vx * 0.00012, -0.2, 0.2),
    );
    // The invisible handle people grab sits exactly over the phone.
    const d = camera.position.z;
    const f = d / (d - ph.z);
    handle.style.width = `${L.phone * f}px`;
    handle.style.height = `${L.phone * 2.09 * f}px`;
    handle.style.transform = `translate(${W / 2 + ph.x * f}px, ${H / 2 - ph.y * f}px) translate(-50%, -50%) rotate(${-ph.r}rad)`;
  }

  const nearCircle = () => {
    const long = L.phone * 2.09;
    const topX = ph.x - Math.sin(ph.r) * long * 0.4;
    const topY = ph.y + Math.cos(ph.r) * long * 0.4;
    return Math.hypot(topX - circle.x, topY - circle.y) < L.band * (read.held ? 0.95 : 0.62);
  };

  /* one tick */
  const advance = (dt) => {
    time += dt;
    entered = Math.min(1, entered + dt / 2.6);
    const e = 1 - (1 - entered) ** 3;
    const raw = entered;
    entered = e;

    // The head turns toward the phone, or the pointer when it is close.
    const hx = circle.x;
    const hy = circle.y;
    const aim = ph.drag ? [ph.x, ph.y + L.phone] : pointer.on ? [pointer.x, pointer.y] : null;
    let want = 0;
    if (aim && !read.held) {
      const d = Math.hypot(aim[0] - hx, aim[1] - hy);
      let a = Math.atan2(aim[1] - hy, aim[0] - hx) - (circleAngle - look.a);
      a = Math.atan2(Math.sin(a), Math.cos(a));
      if (Math.abs(a) < 2.2) want = clamp(a, -0.42, 0.42) * (1 - smooth(300, 900, d)) * smooth(20, 120, d);
    } else if (!read.held) want = Math.sin(time * 0.55) * 0.07;
    look.v += ((want - look.a) * 38 - look.v * 8.5) * dt;
    look.a += look.v * dt;
    const down = read.held ? 0.72 : 1;
    look.lift += (down - look.lift) * (1 - Math.exp(-dt * 6));

    buildBand();
    entered = raw;

    if (alone) {
      // Words run back from the head and stay up as long as they are wanted.
      if (speech.on) {
        speech.front += dt * 90;
        for (let c = 0; c < skin.cols; c += 1)
          if (c * SCALE_LONG < speech.front)
            for (let r = -skin.half; r <= skin.half; r += 1) skin.excite(c, r, 0.5);
      }
      if (pointer.on && time - pointer.moved < 0.25) exciteNear(pointer.x, pointer.y, 5.4, 0.9);
      skin.step(dt, time);
      skinTex.needsUpdate = true;
      return;
    }

    if (read.auto > 0) read.auto -= dt;
    movePhone(dt);

    read.held = phoneReady && entered > 0.98 && nearCircle();
    read.t += dt;
    if (read.held && read.mode === "wait") {
      setMode("read");
      read.front = CIRCLE_AT;
    }
    if (read.mode === "read" && read.t > 0.75) setMode("card");
    if (read.mode === "card" && !read.held && read.t > 5.5) setMode("wait");
    if (read.front >= 0) {
      const before = read.front;
      read.front += dt * 118;
      for (let c = 0; c < skin.cols; c += 1) {
        const d = Math.abs((c + 0.5) * SCALE_LONG - CIRCLE_AT);
        const f0 = before - CIRCLE_AT;
        const f1 = read.front - CIRCLE_AT;
        if (d >= f0 - 3 && d < f1) for (let r = -skin.half; r <= skin.half; r += 1) skin.excite(c, r, 6.5);
      }
      if (read.front > skin.cols * SCALE_LONG) read.front = -1;
    }
    // While the phone stays on the circle the words stay up.
    if (read.held && read.mode === "card" && read.front < 0)
      for (let r = -skin.half; r <= skin.half; r += 1)
        for (let c = 0; c < skin.cols; c += 1) skin.excite(c, r, 1);
    uniforms.uCircle.value += ((read.mode === "wait" ? 0 : 1) - uniforms.uCircle.value) * (1 - Math.exp(-dt * 6));

    if (pointer.on && !ph.drag && time - pointer.moved < 0.25) exciteNear(pointer.x, pointer.y, 5.4, 0.9);
    skin.step(dt, time);
    skinTex.needsUpdate = true;

    if (!read.demoed && phoneReady && time > 4.1) {
      read.demoed = true;
      if (!ph.drag) read.auto = 7.2;
    }
  };

  let lastKey = "";
  function paint() {
    if (dead || !curve) return;
    if (still) buildBand();
    const animated = read.mode === "read" || (read.mode === "card" && read.t < 60);
    const k = `${read.mode}|${name}|${animated ? Math.floor(read.t * 30) : 0}`;
    if (!alone && k !== lastKey) {
      screen.draw({ mode: read.mode, t: read.t, name });
      screenTex.needsUpdate = true;
      lastKey = k;
    }
    skinTex.needsUpdate = true;
    // Held over the band, the screen is always the nearest thing.
    glass.material.depthTest = ph.z < circle.z;
    renderer.render(scene, camera);
  }

  /* running */
  let raf = 0;
  let last = 0;
  let visible = true;
  const loop = (now) => {
    raf = requestAnimationFrame(loop);
    const dt = Math.min(0.05, (now - (last || now)) / 1000);
    last = now;
    advance(dt);
    paint();
  };
  const run = () => {
    const go = !still && visible && !document.hidden && !dead && !manual;
    if (go && !raf) {
      last = 0;
      raf = requestAnimationFrame(loop);
    }
    if (!go && raf) {
      cancelAnimationFrame(raf);
      raf = 0;
    }
  };
  let manual = false;

  const at = (e) => {
    const box = section.getBoundingClientRect();
    return toWorld(e.clientX - box.left, e.clientY - box.top);
  };
  const onMove = (e) => {
    const [x, y] = at(e);
    pointer.x = x;
    pointer.y = y;
    pointer.on = true;
    pointer.moved = time;
    if (ph.drag) {
      ph.dx = x - ph.gx;
      ph.dy = y - ph.gy;
    }
  };
  const onLeave = () => {
    pointer.on = false;
  };
  const onGrab = (e) => {
    if (still) return;
    const [x, y] = at(e);
    handle.setPointerCapture(e.pointerId);
    Object.assign(ph, { drag: true, gx: x - ph.x, gy: y - ph.y, dx: ph.x, dy: ph.y, from: [x, y] });
    read.demoed = true;
  };
  const onDrop = (e) => {
    if (!ph.drag) return;
    const [x, y] = at(e);
    const tapped = Math.hypot(x - ph.from[0], y - ph.from[1]) < 6;
    ph.drag = false;
    // Dropped on the circle it stays a moment; a plain tap sends it there.
    if (read.held || tapped) read.auto = 6;
  };
  const onCancel = () => {
    ph.drag = false;
  };
  section.addEventListener("pointermove", onMove);
  section.addEventListener("pointerleave", onLeave);
  handle?.addEventListener("pointerdown", onGrab);
  handle?.addEventListener("pointerup", onDrop);
  handle?.addEventListener("pointercancel", onCancel);
  document.addEventListener("visibilitychange", run);
  const eye = new IntersectionObserver(([en]) => {
    visible = en.isIntersecting;
    run();
  });
  eye.observe(section);
  const size = new ResizeObserver(resize);
  size.observe(section);

  return {
    setDesign(key) {
      setDesign(key);
      paint();
    },
    // Write words in the scales. With `restart` they run back from the head.
    say(words, { on = true, restart = true } = {}) {
      skin.setMessage(words, true);
      if (restart) {
        speech.front = 0;
        for (let r = -skin.half; r <= skin.half; r += 1)
          for (let c = 0; c < skin.cols; c += 1) skin.release(c, r);
      }
      speech.on = on;
      skin.step(0, time);
      paint();
    },
    // Pull the old skin back: 0 is all of it on, 1 is all of it off.
    setShed(f, words) {
      Object.assign(shed, { on: true, f, words });
      placeShed();
      skin.step(0, time);
      paint();
    },
    hold() {
      read.demoed = true;
      if (still) return;
      if (read.mode === "card") setMode("wait");
      read.auto = 7.2;
    },
    setName(next) {
      name = next || "Sam";
      skin.setMessage(name);
      if (still) skin.step(0, 0);
      if (!still) skin.step(0, time);
      paint();
    },
    setStill(next) {
      if (still === next) return;
      still = next;
      if (still) {
        if (curve) settle();
      } else {
        read.auto = alone ? 0 : 2;
        read.demoed = true;
        for (let r = -skin.half; r <= skin.half; r += 1)
          for (let c = 0; c < skin.cols; c += 1) skin.release(c, r);
      }
      run();
      paint();
    },
    // Used by the filming script to step the scene by hand.
    step(dt) {
      manual = true;
      run();
      advance(dt);
    },
    paint,
    destroy() {
      dead = true;
      run();
      eye.disconnect();
      size.disconnect();
      document.removeEventListener("visibilitychange", run);
      section.removeEventListener("pointermove", onMove);
      section.removeEventListener("pointerleave", onLeave);
      handle?.removeEventListener("pointerdown", onGrab);
      handle?.removeEventListener("pointerup", onDrop);
      handle?.removeEventListener("pointercancel", onCancel);
      geometry.dispose();
      rubber.dispose();
      renderer.dispose();
    },
  };
}
