import Cover from "./Cover.jsx";

// One hundred children as plain shapes, with some of them cut out and stuck on
// top one at a time, so the reader sees the count being made. They fill from the
// top row, ten to a row, and can be read off without a legend.

export default function PeopleCount({ count, color, title, children }) {
  return (
    <Cover as="figure" color={color} title={title} detail={children}>
      <svg
        viewBox="0 0 900 1000"
        role="img"
        aria-label={`One hundred small figures of a child, ten to a row. ${count} are drawn in full and the rest are plain shapes.`}
        className="mx-auto block h-auto w-full max-w-lg p-4 sm:p-6"
      >
        <image
          href={`/images/covers/children-${color}.webp`}
          width={900}
          height={1000}
        />
        {Array.from({ length: count }, (_, i) => {
          const x = (i % 10) * 90 + 45;
          const y = Math.floor(i / 10) * 100 + 50;
          // The same children face left as in the shapes underneath.
          const turned = (i * 7 + Math.floor(i / 10)) % 3 === 1;
          return (
            <g
              key={i}
              transform={`translate(${x} ${y})${turned ? " scale(-1 1)" : ""}`}
            >
              <image
                href="/images/covers/child.webp"
                x={-29}
                y={-49}
                width={59}
                height={98}
                data-move="pop"
                style={{ "--wait": `${300 + i * 26}ms` }}
              />
            </g>
          );
        })}
      </svg>
    </Cover>
  );
}
