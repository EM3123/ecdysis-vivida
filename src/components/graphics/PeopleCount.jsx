import { useRef } from "react";
import { useEntrance } from "../motion.js";
import { Body, Display } from "../../ui/Type.jsx";

// One hundred dots for one hundred people, ten to a row. The counted ones fill
// in one at a time from the top, so the reader watches the count being made.

export default function PeopleCount({ count, title, children }) {
  const ref = useRef(null);
  useEntrance(ref);
  return (
    <figure ref={ref} className="space-y-6">
      <figcaption className="space-y-2">
        <Display as="h3" size="m">
          {title}
        </Display>
        <Body size="sm" tone="muted">
          {children}
        </Body>
      </figcaption>
      <svg
        viewBox="0 0 400 400"
        role="img"
        aria-label={`One hundred dots, ten to a row. ${count} are filled.`}
        className="block h-auto w-full max-w-sm"
      >
        {Array.from({ length: 100 }, (_, i) => {
          const at = {
            cx: (i % 10) * 40 + 20,
            cy: Math.floor(i / 10) * 40 + 20,
          };
          return (
            <g key={i}>
              <circle {...at} r={13} className="fill-well" />
              {i < count && (
                <circle
                  {...at}
                  r={13}
                  className="fill-mark"
                  data-move="pop"
                  style={{ "--wait": `${200 + i * 26}ms` }}
                />
              )}
            </g>
          );
        })}
      </svg>
    </figure>
  );
}
