// The parts every drawn scene is built from: a standing person, a phone, a
// speech bubble and a forearm. Flat shapes in the palette's colours, so the
// scenes read as one set. People have no faces.

import { CORAL, INK, MUTED, PAPER, SAM } from "./cast.js";

const at = (p) => p.join(",");

/** A short piece of band across a drawn wrist. */
function WristBand({ from, to, width }) {
  const angle = (Math.atan2(to[1] - from[1], to[0] - from[0]) * 180) / Math.PI;
  const x = from[0] + (to[0] - from[0]) * 0.6;
  const y = from[1] + (to[1] - from[1]) * 0.6;
  return (
    <rect
      x={-5}
      y={-width / 2}
      width={10}
      height={width}
      rx={2.5}
      fill={CORAL}
      transform={`translate(${x} ${y}) rotate(${angle})`}
    />
  );
}

function Arm({ who, joints, band }) {
  const [shoulder, elbow, hand] = joints;
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path
        d={`M${at(elbow)} L${at(hand)}`}
        stroke={who.skin}
        strokeWidth={11}
      />
      <circle cx={hand[0]} cy={hand[1]} r={7.5} fill={who.skin} />
      <path
        d={`M${at(shoulder)} L${at(elbow)}`}
        stroke={who.shirt}
        strokeWidth={15}
      />
      {band && <WristBand from={elbow} to={hand} width={16} />}
    </g>
  );
}

/**
 * A person standing with their feet at (x, y). Drawn 200 units tall, then
 * scaled. Arms are [elbow, hand] in the person's own units, up being negative.
 * `head` makes a child's head larger for their height.
 */
export function Person({
  who,
  x,
  y,
  scale = 1,
  head = 1,
  left = [
    [-28, -118],
    [-26, -84],
  ],
  right = [
    [28, -118],
    [26, -84],
  ],
  band,
  children,
}) {
  const r = 19 * head;
  const cy = -158 - r;
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      {who.long && (
        <path
          d={`M${-r - 3} ${cy} a${r + 3} ${r + 3} 0 0 1 ${2 * r + 6} 0 v30 q0 8 -8 8 h${-2 * r + 10} q-8 0 -8 -8z`}
          fill={who.hair}
        />
      )}
      <path
        d="M-10 -90 L-11 -8 M10 -90 L11 -8"
        stroke={who.trousers}
        strokeWidth={18}
        fill="none"
      />
      <path
        d="M-22 0 q0 -10 10 -10 h9 v10z M22 0 q0 -10 -10 -10 h-9 v10z"
        fill={INK}
      />
      <rect x={-6} y={-168} width={12} height={24} fill={who.skin} />
      <path
        d="M-12 -152 h24 q12 0 12 13 l-3 55 h-42 l-3 -55 q0 -13 12 -13z"
        fill={who.shirt}
      />
      <circle cx={0} cy={cy} r={r} fill={who.skin} />
      <path
        d={`M${-r - 1} ${cy + 2} a${r + 1} ${r + 1} 0 0 1 ${2 * r + 2} 0 q${-r * 0.5} ${-r * 0.62} ${-r - 1} ${-r * 0.55} t${-r - 1} ${r * 0.55}z`}
        fill={who.hair}
      />
      <Arm who={who} joints={[[-18, -142], ...left]} band={band === "left"} />
      <Arm who={who} joints={[[18, -142], ...right]} band={band === "right"} />
      {children}
    </g>
  );
}

/** A speech bubble. `tail` is the point it speaks from. */
export function Bubble({ x, y, w, h = 42, tail, children }) {
  const base = Math.min(Math.max(tail[0], x + 28), x + w - 28);
  const top = tail[1] > y;
  const edge = top ? y + h - 1 : y + 1;
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={h / 2} fill={INK} />
      <path
        d={`M${base - 9} ${edge} L${at(tail)} L${base + 9} ${edge}z`}
        fill={INK}
      />
      <text
        x={x + w / 2}
        y={y + h / 2 + 7}
        textAnchor="middle"
        fontSize={20}
        fontWeight={500}
        fill={PAPER}
      >
        {children}
      </text>
    </g>
  );
}

/** A phone, front on. Children are drawn on its screen from (0, 0). */
export function Phone({ x, y, w, h, children, dashed }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect
        width={w}
        height={h}
        rx={w * 0.13}
        fill={dashed ? "none" : INK}
        stroke={dashed ? MUTED : "none"}
        strokeWidth={dashed ? 3 : 0}
        strokeDasharray={dashed ? "9 7" : undefined}
      />
      <rect
        x={8}
        y={8}
        width={w - 16}
        height={h - 16}
        rx={w * 0.13 - 8}
        fill={PAPER}
      />
      {children}
    </g>
  );
}

/** A child's forearm lying level, hand to the right, with the band on it. */
export function Forearm({ y }) {
  return (
    <g transform={`translate(0 ${y})`}>
      <path
        d="M-10 -31 L150 -23 Q172 -34 196 -32 L250 -29 Q262 -28 262 -20 Q262 -13 252 -12 L268 -11 Q279 -9 279 -1 Q279 7 268 8 L266 8 Q275 10 274 17 Q273 24 262 24 L250 24 Q256 27 254 32 Q252 37 243 37 L196 35 Q170 34 150 25 L-10 33z"
        fill={SAM.skin}
      />
      <path
        d="M-10 -40 L42 -37 Q48 -36 48 -30 L48 32 Q48 39 42 39 L-10 43z"
        fill={SAM.shirt}
      />
      <path
        d="M112 -29 Q126 -33 142 -29 Q149 0 142 31 Q126 35 112 31 Q119 0 112 -29z"
        fill={CORAL}
      />
    </g>
  );
}
