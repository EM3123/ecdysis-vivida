// One hundred cutouts of a child, some on coral paper. They fill from the top
// row, ten to a row, so the count can be read off without a legend. Each count
// is its own picture, so a new number needs a new count-N.webp.

export default function PeopleCount({ count, title, children }) {
  return (
    <figure className="space-y-4">
      <p className="text-lg leading-snug sm:min-h-[2.75em] font-medium text-balance text-strong">
        {title}
      </p>
      <img
        src={`/images/cutouts/count-${count}.webp`}
        alt={`One hundred small cutouts of a child, ten to a row. ${count} are on coral paper and the rest are faded.`}
        width={900}
        height={1000}
        loading="lazy"
        decoding="async"
        className="block h-auto w-full max-w-[19rem]"
      />
      <figcaption className="max-w-xs text-sm leading-relaxed text-muted">
        {children}
      </figcaption>
    </figure>
  );
}
