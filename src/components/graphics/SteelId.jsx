// An engraved ID on a woven strap, with the four things that can bother the
// skin pointed out. Drawn, not photographed, so it is nobody's real product.

const LABELS = [
  { text: "Rough strap", x: 60, y: 34, line: "M110 46 L128 130" },
  { text: "Hard edge", x: 480, y: 34, line: "M480 46 L428 116" },
  { text: "Seam", x: 90, y: 294, line: "M118 270 L196 186" },
  { text: "Heavy plate", x: 370, y: 294, line: "M400 270 L352 190" },
];

export default function SteelId() {
  return (
    <figure className="space-y-3">
      <svg
        viewBox="0 0 640 310"
        role="img"
        aria-label="A drawing of an engraved steel ID on a woven strap. Four parts are pointed out: the rough strap, the seam where the strap is sewn, the heavy plate and its hard edge."
        className="block h-auto w-full max-w-xl font-print"
      >
        <image
          href="/images/cutouts/steel-id.webp"
          x={0}
          y={15}
          width={640}
          height={280}
        />
        {LABELS.map((l) => (
          <g key={l.text}>
            <path d={l.line} stroke="#fcf9f1" strokeWidth="8" />
            <path d={l.line} stroke="#14122c" strokeWidth="3" />
            <text x={l.x} y={l.y} fontSize="27" fontWeight="700" fill="#14122c">
              {l.text}
            </text>
          </g>
        ))}
      </svg>
      <figcaption className="text-sm leading-relaxed text-muted">
        A drawing of a typical engraved ID, not a real product.
      </figcaption>
    </figure>
  );
}
