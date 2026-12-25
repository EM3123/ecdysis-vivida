// An engraved ID on a woven strap, with the four things that can bother the
// skin pointed out. It is modelled for this page, so it is nobody's real product.

const LABELS = [
  {
    text: "Rough strap",
    x: 20,
    y: 60,
    line: "M100 82 L100 330",
    dot: [100, 336],
  },
  {
    text: "Hard edge",
    x: 940,
    y: 60,
    anchor: "end",
    line: "M860 82 L696 322",
    dot: [692, 328],
  },
  { text: "Seam", x: 20, y: 700, line: "M80 660 L152 502", dot: [155, 496] },
  {
    text: "Heavy plate",
    x: 620,
    y: 700,
    line: "M690 660 L588 536",
    dot: [584, 531],
  },
];

export default function SteelId() {
  return (
    <figure className="space-y-3">
      <svg
        viewBox="0 0 960 720"
        role="img"
        aria-label="An engraved steel ID on a woven strap. Four parts are pointed out: the rough strap, the seam where the strap is sewn, the heavy plate and its hard edge."
        className="band-parts block h-auto w-full max-w-xl font-sans"
      >
        <image
          href="/images/scenes/steel-id.webp"
          x={0}
          y={90}
          width={960}
          height={540}
        />
        {LABELS.map((l) => (
          <g key={l.text}>
            <path d={l.line} stroke="#fffdf8" strokeWidth={9} fill="none" />
            <path d={l.line} stroke="#14122c" strokeWidth={3.5} fill="none" />
            <circle
              cx={l.dot[0]}
              cy={l.dot[1]}
              r={8}
              fill="#14122c"
              stroke="#fffdf8"
              strokeWidth={4}
            />
            <text
              x={l.x}
              y={l.y}
              textAnchor={l.anchor ?? "start"}
              fontWeight={500}
              fill="#14122c"
            >
              {l.text}
            </text>
          </g>
        ))}
      </svg>
      <figcaption className="text-sm leading-relaxed text-muted">
        A computer render of a typical engraved ID, not a real product.
      </figcaption>
    </figure>
  );
}
