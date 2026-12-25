import { useRef } from "react";
import { useEntrance } from "../motion.js";
import { Body, Display } from "../../ui/Type.jsx";

// What happens after a family buys an ID, as two calendar months. A filled day
// is a day it is on the wrist. The only question the picture asks is whether
// the day the child wanders is filled. The months are made up, and say so.

const DAYS = 28;
const WANDERS = 26;
const CELL = 50;

function Month({ title, wornDays, children }) {
  const ref = useRef(null);
  useEntrance(ref);
  const worn = WANDERS <= wornDays;
  const cx = ((WANDERS - 1) % 7) * CELL + CELL / 2;
  const cy = Math.floor((WANDERS - 1) / 7) * CELL + CELL / 2;
  return (
    <figure ref={ref} className="space-y-6">
      <figcaption className="space-y-2">
        <Display as="h3" size="m">
          {title}
        </Display>
        <Body className="max-w-prose">{children}</Body>
      </figcaption>
      <svg
        viewBox="0 0 350 256"
        role="img"
        aria-label={`A month of ${DAYS} days. The ID is worn on ${wornDays === DAYS ? "every day" : `the first ${wornDays} days and then not again`}. The child wanders on day ${WANDERS}, when the ID is ${worn ? "on" : "off"}.`}
        className="block h-auto w-full max-w-lg"
      >
        {Array.from({ length: DAYS }, (_, i) => {
          const on = i < wornDays;
          const x = (i % 7) * CELL + CELL / 2;
          const y = Math.floor(i / 7) * CELL + CELL / 2;
          return (
            <g key={i}>
              <circle cx={x} cy={y} r={18} className="fill-well" />
              {on && (
                <circle
                  cx={x}
                  cy={y}
                  r={18}
                  className="fill-mark"
                  data-move="pop"
                  style={{ "--wait": `${200 + i * 45}ms` }}
                />
              )}
              <text
                x={x}
                y={y + 5.5}
                textAnchor="middle"
                fontSize={16}
                fontWeight={600}
                className={on ? "fill-canvas" : "fill-muted"}
              >
                {i + 1}
              </text>
            </g>
          );
        })}
        <g data-move="fade" style={{ "--wait": "1600ms" }}>
          <circle
            cx={cx}
            cy={cy}
            r={22.5}
            fill="none"
            strokeWidth={3}
            className="stroke-strong"
          />
          <path
            d={`M${cx} ${cy + 22.5} V226`}
            strokeWidth={2.5}
            className="stroke-strong"
          />
          <text
            x={cx}
            y={246}
            textAnchor="middle"
            fontSize={18}
            fontWeight={600}
            className="fill-strong"
          >
            The child wanders
          </text>
        </g>
      </svg>
    </figure>
  );
}

export default function WornMonth() {
  return (
    <div className="space-y-10">
      <ul className="flex flex-wrap gap-x-8 gap-y-2 text-sm text-body">
        <li className="flex items-center gap-2">
          <span aria-hidden="true" className="size-4 rounded-full bg-mark" />
          The ID is on
        </li>
        <li className="flex items-center gap-2">
          <span aria-hidden="true" className="size-4 rounded-full bg-well" />
          The ID is off
        </li>
      </ul>
      <div className="grid gap-14 md:grid-cols-2">
        <Month title="An engraved steel ID" wornDays={5}>
          The seam itches, so it comes off after a few days. It&rsquo;s in a
          drawer when the child wanders.
        </Month>
        <Month title="A soft band they picked" wornDays={DAYS}>
          We hope it stays on. Nobody has worn one yet, so we don&rsquo;t know.
        </Month>
      </div>
      <Body size="sm" tone="muted">
        Both months are made up to explain our idea. They aren&rsquo;t data.
      </Body>
    </div>
  );
}
