// One hundred children, with some of them filled in. They fill from the top
// row, ten to a row, so the count can be read off without a legend.

const COLS = 10;
const CELL = 24;

export default function PeopleCount({ count, title, children }) {
  return (
    <figure className="space-y-4">
      <p className="text-lg leading-snug sm:min-h-[2.75em] font-medium text-balance text-strong">
        {title}
      </p>
      <svg
        viewBox={`0 0 ${COLS * CELL} ${10 * (CELL + 4)}`}
        role="img"
        aria-label={`One hundred small figures of children. ${count} are filled in.`}
        className="block h-auto w-full max-w-[17rem]"
      >
        {Array.from({ length: 100 }, (_, i) => (
          <g
            key={i}
            transform={`translate(${(i % COLS) * CELL + 12} ${Math.floor(i / COLS) * (CELL + 4)})`}
            fill={i < count ? "#c23a22" : "#e3d8ca"}
          >
            <circle cy={6} r={4.6} />
            <path d="M-7 24 v-5 a7 7 0 0 1 14 0 v5z" />
          </g>
        ))}
      </svg>
      <figcaption className="max-w-xs text-sm leading-relaxed text-muted">
        {children}
      </figcaption>
    </figure>
  );
}
