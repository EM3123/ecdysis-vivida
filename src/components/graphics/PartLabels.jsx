// Names on a drawing, each with a line to the part it names. On arrival the
// line is drawn from the name to the part, one name after another.

export default function PartLabels({ parts }) {
  return parts.map((p, i) => (
    <g key={p.text} style={{ "--wait": `${500 + i * 260}ms` }}>
      <path
        d={p.line}
        stroke="#fff8ea"
        strokeWidth={9}
        fill="none"
        pathLength={1}
        data-move="draw"
      />
      <path
        d={p.line}
        stroke="#14122c"
        strokeWidth={3.5}
        fill="none"
        pathLength={1}
        data-move="draw"
      />
      <circle
        cx={p.dot[0]}
        cy={p.dot[1]}
        r={8}
        fill="#14122c"
        stroke="#fff8ea"
        strokeWidth={4}
        data-move="pop"
      />
      <text
        x={p.x}
        y={p.y}
        textAnchor={p.anchor ?? "start"}
        fontWeight={600}
        fill="#14122c"
        data-move="fade"
      >
        {p.text}
      </text>
    </g>
  ));
}
