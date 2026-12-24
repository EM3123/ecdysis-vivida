// An engraved ID on a woven strap, with the four things that can bother the
// skin pointed out. Drawn, not photographed, so it is nobody's real product.

const LABELS = [
  { text: "Rough strap", x: 60, y: 34, line: "M110 46 L128 122" },
  { text: "Hard edge", x: 480, y: 34, line: "M480 46 L441 112" },
  { text: "Seam", x: 90, y: 294, line: "M118 270 L192 190" },
  { text: "Heavy plate", x: 370, y: 294, line: "M400 270 L352 196" },
];

export default function SteelId() {
  return (
    <figure className="space-y-3">
      <svg
        viewBox="0 0 640 310"
        role="img"
        aria-label="A drawing of an engraved steel ID on a woven strap. Four parts are pointed out: the rough strap, the seam where the strap is sewn, the heavy plate and its hard edge."
        className="block h-auto w-full max-w-xl font-sans"
      >
        <defs>
          <pattern
            id="weave"
            width="12"
            height="12"
            patternUnits="userSpaceOnUse"
          >
            <rect width="12" height="12" fill="#3a3566" />
            <path
              d="M0 3 h6 M6 9 h6"
              stroke="#6f6a93"
              strokeWidth="3"
              fill="none"
            />
          </pattern>
        </defs>
        <rect x="0" y="120" width="640" height="72" fill="url(#weave)" />
        {[186, 454].map((x) => (
          <g key={x}>
            <rect x={x - 12} y="116" width="24" height="80" fill="#2a2652" />
            <path
              d={`M${x - 5} 120 V192 M${x + 5} 120 V192`}
              stroke="#fed468"
              strokeWidth="2.5"
              strokeDasharray="6 5"
            />
          </g>
        ))}
        <rect
          x="208"
          y="106"
          width="224"
          height="100"
          rx="8"
          fill="#c4c6cf"
          stroke="#6f6a93"
          strokeWidth="3"
        />
        <g fill="#2a2652" fontSize="21" fontWeight="500" textAnchor="middle">
          <text x="320" y="149">
            MEDICAL ID
          </text>
          <text x="320" y="178">
            CALL HOME
          </text>
        </g>
        {LABELS.map((l) => (
          <g key={l.text}>
            <path d={l.line} stroke="#fef7ee" strokeWidth="8" />
            <path d={l.line} stroke="#14122c" strokeWidth="3" />
            <text x={l.x} y={l.y} fontSize="25" fontWeight="500" fill="#14122c">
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
