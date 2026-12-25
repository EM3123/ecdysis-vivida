import { useRef } from "react";
import { useEntrance } from "../motion.js";
import PartLabels from "./PartLabels.jsx";

// An engraved ID on a woven strap, with the four things that can bother the
// skin pointed out. It is modelled for this page, so it is nobody's real product.

const LABELS = [
  {
    text: "Rough strap",
    x: 30,
    y: 70,
    line: "M112 92 L112 372",
    dot: [112, 378],
  },
  {
    text: "Hard edge",
    x: 930,
    y: 70,
    anchor: "end",
    line: "M850 92 L736 346",
    dot: [733, 352],
  },
  { text: "Seam", x: 30, y: 730, line: "M88 690 L178 526", dot: [182, 519] },
  {
    text: "Heavy plate",
    x: 640,
    y: 730,
    line: "M700 690 L535 566",
    dot: [530, 561],
  },
];

export default function SteelId() {
  const ref = useRef(null);
  useEntrance(ref);
  return (
    <figure className="space-y-3">
      <svg
        ref={ref}
        viewBox="0 0 960 760"
        role="img"
        aria-label="An engraved steel ID on a woven strap. Four parts are pointed out: the rough strap, the seam where the strap is sewn, the heavy plate and its hard edge."
        className="band-parts block h-auto w-full max-w-xl bg-pop-butter font-display"
      >
        {["turn", "side"].map((move, i) => (
          <image
            key={move}
            href={`/images/covers/steel-id-${i}.webp`}
            x={0}
            y={60}
            width={960}
            height={640}
            data-move={move}
          />
        ))}
        <PartLabels parts={LABELS} />
      </svg>
      <figcaption className="text-sm leading-relaxed text-muted">
        A picture of a typical engraved ID, not a real product.
      </figcaption>
    </figure>
  );
}
