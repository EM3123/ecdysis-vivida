import { motion } from "framer-motion";

// Every 100 autistic children. 24 wear an ID bracelet or shoe tag; the other 76
// wear nothing at all. The unit is a child, so the dots arrive one at a time.

const COLS = 10;
const ROWS = 10;
const GAP = 22;
const RADIUS = 7.5;
const PAD = 12;

const CELLS = Array.from({ length: COLS * ROWS }, (_, i) => ({
  i,
  x: PAD + (i % COLS) * GAP,
  y: PAD + Math.floor(i / COLS) * GAP,
  // The 24 who do wear one are seeded across the grid rather than blocked at the
  // end, so the eye reads a scatter of coverage instead of a bar on its side.
  wears: (i * 7) % 100 < 24,
}));

const dot = {
  hidden: { opacity: 0, scale: 0.4 },
  show: { opacity: 1, scale: 1, transition: { duration: 0.1 } },
};

export default function DotGrid() {
  const w = PAD * 2 + (COLS - 1) * GAP;
  const h = PAD * 2 + (ROWS - 1) * GAP;

  return (
    <figure className="space-y-5">
      <motion.svg
        viewBox={`0 0 ${w} ${h}`}
        className="w-full max-w-[280px]"
        role="img"
        aria-label="A grid of one hundred dots representing one hundred autistic children. Seventy-six are filled, representing those who don't wear an ID bracelet or shoe tag. Twenty-four are rings, representing those who wear an ID bracelet or shoe tag."
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: "-60px" }}
        variants={{
          show: { transition: { staggerChildren: 0.002 } },
        }}
      >
        {CELLS.map((c) => (
          <motion.circle
            key={c.i}
            cx={c.x}
            cy={c.y}
            r={RADIUS}
            variants={dot}
            fill={c.wears ? "none" : "#4a0716"}
            stroke={c.wears ? "#4a0716" : "none"}
            strokeWidth={c.wears ? 2 : 0}
          />
        ))}
      </motion.svg>

      <figcaption className="flex flex-wrap gap-x-6 gap-y-2 font-sans text-xs text-ash-600">
        <span className="flex items-center gap-2">
          <svg width="14" height="14" aria-hidden="true">
            <circle cx="7" cy="7" r="6" fill="#4a0716" />
          </svg>
          76 don&rsquo;t wear an ID bracelet or shoe tag
        </span>
        <span className="flex items-center gap-2">
          <svg width="14" height="14" aria-hidden="true">
            <circle
              cx="7"
              cy="7"
              r="5"
              fill="none"
              stroke="#4a0716"
              strokeWidth="2"
            />
          </svg>
          24 wear one
        </span>
      </figcaption>
    </figure>
  );
}
