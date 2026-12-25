import { useRef } from "react";
import { useEntrance } from "../motion.js";
import { renderAlt } from "../species.js";
import PartLabels from "./PartLabels.jsx";

// The render of the picked design with its parts named. The lines end on the
// same points in every colour, because all five renders share one camera. The
// type is sized in the drawing's own units, so it is set larger on a phone,
// where the whole drawing is smaller.

const PARTS = [
  {
    text: "Soft silicone",
    x: 60,
    y: 60,
    line: "M270 84 L330 238",
    dot: [330, 242],
  },
  {
    text: "Size holes",
    x: 1520,
    y: 60,
    anchor: "end",
    line: "M1460 84 L1460 456",
    dot: [1460, 462],
  },
  {
    text: "Hold a phone here",
    x: 640,
    y: 990,
    anchor: "middle",
    line: "M760 930 L868 690",
    dot: [870, 684],
  },
  {
    text: "A pin opens it",
    x: 1520,
    y: 990,
    anchor: "end",
    line: "M1370 930 L1334 590",
    dot: [1333, 584],
  },
];

export default function BandParts({ species }) {
  const ref = useRef(null);
  useEntrance(ref);
  return (
    <svg
      ref={ref}
      viewBox="0 0 1580 1020"
      role="img"
      aria-label={`${renderAlt(species)} Four parts are named: the soft silicone strap, the row of size holes on the tail, the circle where a helper holds a phone, and the small hole where a caregiver's pin opens the band.`}
      className="band-parts block h-auto w-full"
    >
      <image href={species.image} x={0} y={130} width={1580} height={780} />
      <PartLabels parts={PARTS} />
    </svg>
  );
}
