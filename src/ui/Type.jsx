import { cx } from "./logic.js";

// The typographic vocabulary. Every piece of text on the site is one of these
// five things, so the hierarchy is decided here and not re-argued per page.
//
//   Display   Schibsted Grotesk. Headlines and the one big number on a page.
//   Lead      Inter at reading size. The sentence under a headline.
//   Body      Inter. Everything else you read.
//   Label     JetBrains Mono, small caps. Names a section, a field or a unit.
//   Figure    JetBrains Mono. Numbers, codes and anything a reader compares.

const DISPLAY = {
  xl: "text-display-xl",
  l: "text-display-l",
  m: "text-display-m",
  s: "text-display-s",
};

const TONE = {
  strong: "text-strong",
  body: "text-body",
  muted: "text-muted",
  accent: "text-accent",
  mark: "text-mark",
  onNight: "text-on-night",
  onNightMuted: "text-on-night-muted",
};

/** A headline. The level sets the element; the size sets how big it looks. */
export function Display({
  as: Tag = "h2",
  size = "l",
  tone = "strong",
  className = "",
  children,
}) {
  return (
    <Tag
      className={cx(
        "font-display font-medium tracking-[-0.012em]",
        DISPLAY[size],
        TONE[tone],
        className,
      )}
    >
      {children}
    </Tag>
  );
}

/** The sentence under a headline. Reads at a comfortable size, never shouted. */
export function Lead({
  as: Tag = "p",
  tone = "muted",
  className = "",
  children,
}) {
  return (
    <Tag
      className={cx(
        "max-w-prose text-lg leading-relaxed",
        TONE[tone],
        className,
      )}
    >
      {children}
    </Tag>
  );
}

/** Running text. A reading measure is set by the parent, not forced here. */
export function Body({
  as: Tag = "p",
  tone = "body",
  size = "base",
  className = "",
  children,
}) {
  const sizes = {
    sm: "text-sm leading-relaxed",
    base: "text-base leading-relaxed",
  };
  return (
    <Tag className={cx(sizes[size], TONE[tone], className)}>{children}</Tag>
  );
}

/** The small mono caps that name things. Use it above a heading, never as a sentence. */
export function Label({
  as: Tag = "p",
  tone = "muted",
  className = "",
  children,
}) {
  return (
    <Tag
      className={cx(
        "font-mono text-label uppercase tracking-label",
        TONE[tone],
        className,
      )}
    >
      {children}
    </Tag>
  );
}

/** A number or code a reader compares. Tabular figures keep columns aligned. */
export function Figure({
  as: Tag = "span",
  tone = "strong",
  className = "",
  children,
}) {
  return (
    <Tag className={cx("font-mono tabular-nums", TONE[tone], className)}>
      {children}
    </Tag>
  );
}
