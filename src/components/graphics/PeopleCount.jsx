import Cover from "./Cover.jsx";

// One hundred children, some of them cut out and the rest only shapes. They fill
// from the top row, ten to a row, so the count can be read off without a legend.
// Each count is its own picture, so a new number needs a new count-N.webp.

export default function PeopleCount({ count, color, title, children }) {
  return (
    <Cover as="figure" color={color} title={title} detail={children}>
      <img
        src={`/images/covers/count-${count}.webp`}
        alt={`One hundred small figures of a child, ten to a row. ${count} are drawn in full and the rest are plain shapes.`}
        width={900}
        height={1000}
        loading="lazy"
        decoding="async"
        className="mx-auto block h-auto w-full max-w-lg p-4 sm:p-6"
      />
    </Cover>
  );
}
