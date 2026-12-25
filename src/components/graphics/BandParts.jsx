import { renderAlt } from "../species.js";

// The render of the picked design with its parts named. The lines end on the
// same points in every colour, because all five renders share one camera. The
// type is sized in the drawing's own units, so it is set larger on a phone,
// where the whole drawing is smaller.

const PARTS = [
  {
    text: "Soft silicone",
    x: 40,
    y: 60,
    line: "M150 78 L215 222",
    dot: [215, 222],
  },
  {
    text: "Size holes",
    x: 920,
    y: 60,
    anchor: "end",
    line: "M838 78 L838 420",
    dot: [838, 424],
  },
  {
    text: "Hold a phone here",
    x: 330,
    y: 790,
    anchor: "middle",
    line: "M400 748 L462 676",
    dot: [465, 672],
  },
  {
    text: "A pin opens it",
    x: 920,
    y: 790,
    anchor: "end",
    line: "M800 748 L753 598",
    dot: [751, 592],
  },
];

export default function BandParts({ species }) {
  return (
    <svg
      viewBox="0 0 960 820"
      role="img"
      aria-label={`${renderAlt(species)} Four parts are named: the soft silicone strap, the row of size holes on the tail, the circle where a helper holds a phone, and the small hole where a caregiver's pin opens the band.`}
      className="band-parts block h-auto w-full font-display"
      data-ascii-avoid
    >
      {/* A flat disc behind the band. No design is pink, so all five stand out. */}
      <circle cx={480} cy={420} r={330} fill="#f7bccb" />
      <image href={species.image} x={0} y={140} width={960} height={600} />
      {PARTS.map((p) => (
        <g key={p.text}>
          <path d={p.line} stroke="#fff8ea" strokeWidth={9} fill="none" />
          <path d={p.line} stroke="#14122c" strokeWidth={3.5} fill="none" />
          <circle
            cx={p.dot[0]}
            cy={p.dot[1]}
            r={8}
            fill="#14122c"
            stroke="#fff8ea"
            strokeWidth={4}
          />
          <text
            x={p.x}
            y={p.y}
            textAnchor={p.anchor ?? "start"}
            fontWeight={600}
            fill="#14122c"
          >
            {p.text}
          </text>
        </g>
      ))}
    </svg>
  );
}
