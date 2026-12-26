import Bracelet from "./Bracelet.jsx";
import { Display } from "../ui/Type.jsx";

// One place for each of 100 families. The 24 who have tried an ID come first and
// the rest are gaps, so the sentences above and below are the only key. The study
// asked whether a family had ever used one, not whether the child wears it now.

const TRIED = 24;

export default function HundredFamilies() {
  return (
    <figure className="space-y-5">
      <Display as="h3" size="s">
        Out of 100 families who deal with wandering, {TRIED} have tried an ID
        bracelet or shoe tag.
      </Display>
      <div
        role="img"
        aria-label={`One hundred places in a grid. The first ${TRIED} hold a bracelet. The other ${100 - TRIED} are empty dashed outlines.`}
        className="grid grid-cols-10 gap-x-1.5 gap-y-2.5 text-strong sm:gap-x-2.5 sm:gap-y-3"
      >
        {Array.from({ length: 100 }, (_, i) => (
          <Bracelet key={i} missing={i >= TRIED} />
        ))}
      </div>
      <Display as="p" size="s">
        The other {100 - TRIED} never have.
      </Display>
    </figure>
  );
}
