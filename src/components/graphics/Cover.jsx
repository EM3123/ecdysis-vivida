import { useRef } from "react";
import { useEntrance } from "../motion.js";
import { cx } from "../../ui/logic.js";

// One block of flat colour with a picture on it, like the cover of a podcast.
// The blocks touch each other and run to the edges of the page, so they read as
// part of the page and not as stickers on top of it.

const INKS = {
  butter: "bg-pop-butter text-strong",
  pink: "bg-pop-pink text-strong",
  sky: "bg-pop-sky text-strong",
  mint: "bg-pop-mint text-strong",
  cobalt: "bg-pop-cobalt text-on-night",
};

export function CoverRow({ as: Tag = "div", cols, children }) {
  return (
    <Tag
      className={cx("cover-row grid list-none [&_a]:text-inherit", COLS[cols])}
      data-ascii-avoid
      data-still
    >
      {children}
    </Tag>
  );
}

const COLS = {
  2: "sm:grid-cols-2",
  3: "sm:grid-cols-3",
  4: "grid-cols-2 lg:grid-cols-4",
};

export default function Cover({
  as: Tag = "div",
  color,
  title,
  detail,
  className,
  children,
}) {
  const ref = useRef(null);
  useEntrance(ref);
  return (
    <Tag
      ref={ref}
      className={cx("cover flex flex-col", INKS[color], className)}
    >
      <div className="space-y-2 p-4 sm:p-6">
        <p className="font-display text-lg leading-tight font-semibold text-balance sm:text-2xl">
          {title}
        </p>
        {detail && (
          <p className="max-w-prose text-sm leading-relaxed">{detail}</p>
        )}
      </div>
      <div className="mt-auto">{children}</div>
    </Tag>
  );
}
