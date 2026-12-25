// An engraved ID on a woven strap, with the four things that can bother the
// skin pointed out. It is modelled for this page, so it is nobody's real product.

const LABELS = [
  {
    text: "Rough strap",
    x: 30,
    y: 70,
    line: "M112 92 L112 372",
    dot: [112, 378],
  },
  {
    text: "Hard edge",
    x: 930,
    y: 70,
    anchor: "end",
    line: "M850 92 L736 346",
    dot: [733, 352],
  },
  { text: "Seam", x: 30, y: 730, line: "M88 690 L178 526", dot: [182, 519] },
  {
    text: "Heavy plate",
    x: 640,
    y: 730,
    line: "M700 690 L535 566",
    dot: [530, 561],
  },
];

export default function SteelId() {
  return (
    <figure className="space-y-3">
      <svg
        viewBox="0 0 960 760"
        role="img"
        aria-label="An engraved steel ID on a woven strap. Four parts are pointed out: the rough strap, the seam where the strap is sewn, the heavy plate and its hard edge."
        className="band-parts block h-auto w-full max-w-xl bg-pop-butter font-display"
      >
        <image
          href="/images/covers/steel-id.webp"
          x={0}
          y={60}
          width={960}
          height={640}
        />
        {LABELS.map((l) => (
          <g key={l.text}>
            <path d={l.line} stroke="#fff8ea" strokeWidth={9} fill="none" />
            <path d={l.line} stroke="#14122c" strokeWidth={3.5} fill="none" />
            <circle
              cx={l.dot[0]}
              cy={l.dot[1]}
              r={8}
              fill="#14122c"
              stroke="#fff8ea"
              strokeWidth={4}
            />
            <text
              x={l.x}
              y={l.y}
              textAnchor={l.anchor ?? "start"}
              fontWeight={600}
              fill="#14122c"
            >
              {l.text}
            </text>
          </g>
        ))}
      </svg>
      <figcaption className="text-sm leading-relaxed text-muted">
        A picture of a typical engraved ID, not a real product.
      </figcaption>
    </figure>
  );
}
