import { Children } from "react";
import { cx } from "./logic.js";

// One button for the whole site. Variants describe what the button does, not how
// it looks: primary is the main action on a surface, accent is the single action
// a section is built to lead to, secondary is an alternative, and ghost is a
// low-emphasis control. Every variant has a visible focus ring, a 44px minimum
// target on touch, and a disabled state that is announced, not just greyed out.

const VARIANTS = {
  primary:
    "bg-night text-on-night hover:bg-night-deep focus-visible:outline-focus",
  accent:
    "bg-accent-fill text-night-deep hover:brightness-95 focus-visible:outline-focus",
  secondary: "border border-rule-strong bg-canvas text-strong hover:bg-panel",
  ghost: "text-strong hover:bg-well",
  onNight:
    "bg-mark-on-night text-night-deep hover:brightness-95 focus-visible:outline-mark-on-night",
};

// Size is the text size. The padding follows from it (see .btn in index.css).
const SIZES = {
  sm: "text-[0.8125rem]",
  md: "text-sm",
  lg: "text-base [--h:3rem]",
};

// Text goes in a span, because CSS cannot see a bare text node: without it, an
// icon passed after the text would count as the first child. Neighbouring pieces
// of text ("Reserve ", name) share one span so no gap opens between them.
function wrapText(children) {
  const out = [];
  let text = "";
  const flush = () => {
    if (text) out.push(<span key={`text-${out.length}`}>{text}</span>);
    text = "";
  };
  Children.toArray(children).forEach((child) => {
    if (typeof child === "string" || typeof child === "number") {
      text += child;
    } else {
      flush();
      out.push(child);
    }
  });
  flush();
  return out;
}

export default function Button({
  as: Tag = "button",
  variant = "primary",
  size = "md",
  icon: Icon,
  loading = false,
  disabled = false,
  className = "",
  children,
  ...rest
}) {
  const isNative = Tag === "button";
  const isDisabled = disabled || loading;
  return (
    <Tag
      {...rest}
      {...(isNative
        ? { type: rest.type ?? "button", disabled: isDisabled }
        : {})}
      aria-disabled={!isNative && isDisabled ? "true" : undefined}
      aria-busy={loading || undefined}
      className={cx(
        "btn inline-flex items-center justify-center rounded-control font-medium no-underline focus-visible:outline-2 focus-visible:outline-offset-3",
        VARIANTS[variant],
        SIZES[size],
        isDisabled && "cursor-not-allowed opacity-45",
        className,
      )}
    >
      {Icon && <Icon size={size === "lg" ? 18 : 15} aria-hidden="true" />}
      {loading ? <span>Working…</span> : wrapText(children)}
    </Tag>
  );
}
