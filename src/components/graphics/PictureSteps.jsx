import { cx } from "../../ui/logic.js";
import { Body } from "../../ui/Type.jsx";

// A row of pictures, each with one sentence under it. Three stack on a phone.
// Four go two by two there, so the order still reads left to right.

const COLS = {
  2: "grid-cols-2",
  3: "sm:grid-cols-3",
  4: "grid-cols-2 lg:grid-cols-4",
};

export default function PictureSteps({ steps, ordered = true, className }) {
  const Tag = ordered ? "ol" : "ul";
  return (
    <Tag
      className={cx(
        "grid list-none gap-x-5 gap-y-10 sm:gap-x-8",
        COLS[steps.length],
        className,
      )}
      data-ascii-avoid
    >
      {steps.map(({ picture, text, detail }) => (
        <li key={text} className="space-y-3">
          <img
            src={picture.src}
            alt={picture.alt}
            width={900}
            height={900}
            loading="lazy"
            decoding="async"
            className="block h-auto w-full"
          />
          <p className="leading-snug font-medium text-strong">{text}</p>
          {detail && (
            <Body size="sm" tone="muted">
              {detail}
            </Body>
          )}
        </li>
      ))}
    </Tag>
  );
}
