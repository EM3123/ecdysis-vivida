import { Body, Display } from "../../ui/Type.jsx";

// What happens after a family buys an ID, as two calendar months. A filled day
// is a day it is on the wrist. The only question the picture asks is whether
// the day the child wanders is filled. The months are made up, and say so.

const DAYS = 28;
const WANDERS = 26;
const CELL = 50;

function Month({ title, wornDays, result }) {
  const worn = WANDERS <= wornDays;
  const col = (WANDERS - 1) % 7;
  const row = Math.floor((WANDERS - 1) / 7);
  const cx = col * CELL + CELL / 2;
  return (
    <figure className="space-y-4">
      <Display as="h3" size="s">
        {title}
      </Display>
      <svg
        viewBox="0 0 350 256"
        role="img"
        aria-label={`A month of ${DAYS} days. The ID is worn on ${wornDays === DAYS ? "every day" : `the first ${wornDays} days and then not again`}. The child wanders on day ${WANDERS}, when the ID is ${worn ? "on" : "off"}.`}
        className="block h-auto w-full max-w-md font-sans"
      >
        {Array.from({ length: DAYS }, (_, i) => {
          const on = i < wornDays;
          const x = (i % 7) * CELL + CELL / 2;
          const y = Math.floor(i / 7) * CELL + CELL / 2;
          return (
            <g key={i}>
              <circle
                cx={x}
                cy={y}
                r={18}
                fill={on ? "#ff6a4d" : "none"}
                stroke={on ? "#ff6a4d" : "#6f6a93"}
                strokeWidth={1.5}
                strokeDasharray={on ? undefined : "3 4"}
              />
              <text
                x={x}
                y={y + 5.5}
                textAnchor="middle"
                fontSize={16}
                fill={on ? "#14122c" : "#57527a"}
              >
                {i + 1}
              </text>
            </g>
          );
        })}
        <circle
          cx={cx}
          cy={row * CELL + CELL / 2}
          r={23}
          fill="none"
          stroke="#14122c"
          strokeWidth={3.5}
        />
        <path
          d={`M${cx} ${row * CELL + CELL / 2 + 23} V226`}
          stroke="#fffdf8"
          strokeWidth={8}
        />
        <path
          d={`M${cx} ${row * CELL + CELL / 2 + 23} V226`}
          stroke="#14122c"
          strokeWidth={2.5}
        />
        <text
          x={cx}
          y={246}
          textAnchor="middle"
          fontSize={18}
          fontWeight={600}
          fill="#14122c"
        >
          The child wanders
        </text>
      </svg>
      <Body tone="strong" className="max-w-md">
        {result}
      </Body>
    </figure>
  );
}

export default function WornMonth() {
  return (
    <div className="space-y-8">
      <ul className="flex flex-wrap gap-x-8 gap-y-2 text-sm text-body">
        <li className="flex items-center gap-2">
          <span aria-hidden="true" className="size-4 rounded-full bg-coral" />
          Wearing the ID that day
        </li>
        <li className="flex items-center gap-2">
          <span
            aria-hidden="true"
            className="size-4 rounded-full border border-dashed border-rule-strong"
          />
          Not wearing it
        </li>
      </ul>
      <div className="grid gap-x-14 gap-y-12 md:grid-cols-2">
        <Month
          title="With an engraved steel ID"
          wornDays={5}
          result="The seam and the edge bother the child's skin, so the ID comes off and isn't put back on. When the child wanders, it's at home."
        />
        <Month
          title="With a soft band they choose"
          wornDays={DAYS}
          result="We hope they keep it on all day, so a helper can read it when it matters. We haven't tested the band on a wrist yet."
        />
      </div>
      <Body size="sm" tone="muted">
        Both months are made up to explain our idea. They aren&rsquo;t data.
      </Body>
    </div>
  );
}
