import { Body, Display } from "../../ui/Type.jsx";

// What happens after a family buys an ID, as two calendar months. Coral paper on
// a day means the ID is on the wrist. The only question the picture asks is
// whether the day the child wanders has coral on it. The months are made up,
// and say so.

const DAYS = 28;
const WANDERS = 26;
const CELL = 50;

// The calendar page, cut out by hand, its printed lines, and the bits of coral
// paper stuck on it.
const PAGE =
  "M6 9 L120 5 L262 8 L384 4 L386 120 L383 214 L387 290 L250 294 L130 291 L5 295 L8 180 L4 90 Z";
const GRID =
  "M0 0H350V200H0Z M0 50H350 M0 100H350 M0 150H350 M50 0V200 M100 0V200 M150 0V200 M200 0V200 M250 0V200 M300 0V200";
const SNIPS = [
  "M-19 -18 L17 -20 L20 17 L-17 19 Z",
  "M-18 -20 L19 -17 L17 19 L-20 17 Z",
  "M-20 -17 L18 -19 L19 18 L-18 20 Z",
];

function Month({ title, wornDays, result }) {
  const worn = WANDERS <= wornDays;
  const col = (WANDERS - 1) % 7;
  const row = Math.floor((WANDERS - 1) / 7);
  const cx = col * CELL + CELL / 2;
  const cy = row * CELL + CELL / 2;
  return (
    <figure className="space-y-4">
      <Display as="h3" size="s">
        {title}
      </Display>
      <svg
        viewBox="0 0 390 300"
        role="img"
        aria-label={`A month of ${DAYS} days. The ID is worn on ${wornDays === DAYS ? "every day" : `the first ${wornDays} days and then not again`}. The child wanders on day ${WANDERS}, when the ID is ${worn ? "on" : "off"}.`}
        className="block h-auto w-full max-w-md font-print"
      >
        <path d={PAGE} fill="#000" opacity={0.16} transform="translate(3 5)" />
        <path d={PAGE} fill="#f7f1e4" />
        <g transform="translate(20 22)">
          <path d={GRID} fill="none" stroke="#1d1a22" strokeWidth={1} />
          {Array.from({ length: DAYS }, (_, i) => {
            const on = i < wornDays;
            const x = (i % 7) * CELL + CELL / 2;
            const y = Math.floor(i / 7) * CELL + CELL / 2;
            return (
              <g key={i} transform={`translate(${x} ${y})`}>
                {on && (
                  <path
                    d={SNIPS[i % SNIPS.length]}
                    fill="#ff6a4d"
                    transform={`rotate(${((i * 37) % 13) - 6})`}
                  />
                )}
                <text
                  y={7}
                  textAnchor="middle"
                  fontSize={21}
                  fontWeight={on ? 700 : 400}
                  fill="#1d1a22"
                >
                  {i + 1}
                </text>
              </g>
            );
          })}
          {/* A pen ring around the day, with a short tail down to the words. */}
          <g
            transform={`translate(${cx} ${cy})`}
            fill="none"
            stroke="#1d1a22"
            strokeWidth={3.5}
            strokeLinecap="round"
          >
            <path d="M18 -19 C-4 -34 -30 -14 -27 6 C-24 30 22 32 28 4 C32 -20 4 -32 -16 -22" />
            <path d="M2 28 Q6 34 2 41" />
          </g>
          <text
            x={cx}
            y={cy + 66}
            textAnchor="middle"
            fontSize={23}
            fontWeight={700}
            fill="#1d1a22"
          >
            The child wanders
          </text>
        </g>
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
          <span aria-hidden="true" className="size-4 -rotate-3 bg-coral" />
          Wearing the ID that day
        </li>
        <li className="flex items-center gap-2">
          <span
            aria-hidden="true"
            className="size-4 border border-rule-strong"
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
