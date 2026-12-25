// Names on a picture, each with a line to the part it names. On arrival the line
// is drawn from the name to the part, one name after another.

export default function PartLabels({ parts }) {
  return parts.map((p, i) => (
    <g key={p.text} style={{ "--wait": `${300 + i * 220}ms` }}>
      <path
        d={p.line}
        strokeWidth={3}
        fill="none"
        pathLength={1}
        className="stroke-strong"
        data-move="draw"
      />
      <circle
        cx={p.dot[0]}
        cy={p.dot[1]}
        r={9}
        strokeWidth={5}
        className="fill-strong stroke-canvas"
        data-move="pop"
      />
      <text
        x={p.x}
        y={p.y}
        textAnchor={p.anchor ?? "start"}
        fontWeight={600}
        className="fill-strong"
        data-move="fade"
      >
        {p.text}
      </text>
    </g>
  ));
}
