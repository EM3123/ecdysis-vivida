import Bracelet from "./Bracelet.jsx";
import { Body, Display } from "../ui/Type.jsx";

// Why an uncomfortable ID isn't on when it's needed, told as four weeks on a
// calendar. The discomfort is there every day. The day the ID matters is one day
// that nobody can see coming. It is an example, not data, and the caption says so.

const OFF = 6;
const WANDERS = 24;

// Each week's days, and the words under them: [first column, columns, words].
const WEEKS = [
  [[1, 5, "It scratches, every day"], [6, 2, "It comes off"]],
  [[1, 7, "It stays in a drawer"]],
  [],
  [[3, 5, "They wander, with no ID on"]],
];

// Marks around the bracelet for how much it bothers them. More and longer each day.
const soreness = (day) => {
  const marks = 4 + day * 2;
  return Array.from({ length: marks }, (_, i) => {
    const angle = ((i + 0.5) / marks) * 2 * Math.PI;
    const at = (reach) =>
      `${(24 + Math.cos(angle) * (23 + reach)).toFixed(1)} ${(24 + Math.sin(angle) * (15 + reach)).toFixed(1)}`;
    return `M${at(1)}L${at(2 + day * 1.6)}`;
  }).join("");
};

function Day({ n }) {
  const wanders = n === WANDERS;
  return (
    <div
      className={`relative aspect-square border-2 border-night ${
        wanders ? "bg-night text-on-night" : "text-strong"
      }`}
    >
      <span className="absolute left-1 top-0.5 text-xs font-bold tabular-nums sm:left-2 sm:top-1 sm:text-sm">
        {n}
      </span>
      <div className="absolute inset-x-0 bottom-[6%] mx-auto w-[60%]">
        {n < OFF && (
          <div className="relative py-[12.5%]">
            <Bracelet />
            <svg
              viewBox="0 0 48 48"
              className="absolute inset-0 h-full w-full overflow-visible text-accent"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d={soreness(n)} />
            </svg>
          </div>
        )}
        {n === OFF && <Bracelet className="mb-[12.5%] rotate-[24deg]" />}
        {wanders && <Bracelet missing className="mb-[12.5%]" />}
      </div>
    </div>
  );
}

export default function ScratchyMonth() {
  return (
    <figure className="space-y-5">
      <Display as="h4" size="s">
        How an ID ends up at home on the day it&rsquo;s needed
      </Display>
      <div
        role="img"
        aria-label={`A calendar of four weeks. On days 1 to 5 the child wears the ID and it scratches more each day. On day ${OFF} it comes off. It stays in a drawer after that. On day ${WANDERS} the child wanders, with no ID on.`}
        className="space-y-3"
      >
        {WEEKS.map((notes, week) => (
          <div key={week} className="grid grid-cols-7 gap-x-1 gap-y-1 sm:gap-x-1.5">
            {Array.from({ length: 7 }, (_, d) => (
              <Day key={d} n={week * 7 + d + 1} />
            ))}
            {notes.map(([from, columns, words]) => (
              <p
                key={words}
                style={{ gridColumn: `${from} / span ${columns}` }}
                className="text-sm font-bold leading-tight text-strong sm:text-base"
              >
                {words}
              </p>
            ))}
          </div>
        ))}
      </div>
      <Body as="figcaption" size="sm" tone="muted" className="max-w-prose">
        This is a made-up month that shows what we think happens. The scratching
        is there every day. The danger comes on one day that nobody can predict,
        so it&rsquo;s easy to leave the ID off.
      </Body>
    </figure>
  );
}
