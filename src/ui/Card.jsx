import { cx } from "./logic.js";

// A surface that groups related things. Cards are the only rounded container on
// the site, so a reader learns one shape means "this belongs together". The
// interactive form is a real link or button, never a div with a click handler,
// so it is reachable by keyboard and announced correctly.

const TONES = {
  canvas: "bg-canvas border border-rule",
  panel: "bg-panel border border-rule",
  night: "bg-night text-on-night border border-night",
  alert: "bg-canvas border border-alert/40",
  ok: "bg-canvas border border-ok/40",
};

const PADDING = {
  none: "",
  sm: "p-5",
  md: "p-6 md:p-8",
  lg: "p-7 md:p-10",
};

export default function Card({
  as: Tag = "div",
  tone = "canvas",
  padding = "md",
  interactive = false,
  className = "",
  children,
  ...rest
}) {
  return (
    <Tag
      {...rest}
      className={cx(
        "rounded-card transition-[box-shadow,transform,border-color] duration-300 ease-standard",
        TONES[tone],
        PADDING[padding],
        interactive &&
          "no-underline hover:-translate-y-0.5 hover:border-rule-strong hover:shadow-lift focus-visible:outline-2 focus-visible:outline-offset-4",
        className,
      )}
    >
      {children}
    </Tag>
  );
}
