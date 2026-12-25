// One hundred children as ten rows of ten dots, with some filled in. They fill
// from the top row, so the count can be read off without a legend.

export default function PeopleCount({ count, title, children }) {
  return (
    <figure className="space-y-4">
      <p className="text-lg leading-snug sm:min-h-[2.75em] font-medium text-balance text-strong">
        {title}
      </p>
      <svg
        viewBox="0 0 200 200"
        role="img"
        aria-label={`One hundred dots in ten rows of ten. ${count} are filled in.`}
        className="block h-auto w-full max-w-[15rem]"
      >
        {Array.from({ length: 100 }, (_, i) => (
          <circle
            key={i}
            cx={(i % 10) * 20 + 10}
            cy={Math.floor(i / 10) * 20 + 10}
            r={7}
            fill={i < count ? "#ff6a4d" : "#e6dacb"}
          />
        ))}
      </svg>
      <figcaption className="max-w-xs text-sm leading-relaxed text-muted">
        {children}
      </figcaption>
    </figure>
  );
}
