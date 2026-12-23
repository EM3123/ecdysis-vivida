import { Children } from "react";
import { cx } from "./logic.js";

// One button for the whole site. Variants describe what the button does, not how
// it looks: primary is the main action on a surface, accent is the single action
// a section is built to lead to, secondary is an alternative, and ghost is a
// low-emphasis control. Every variant has a visible focus ring, a 44px minimum
// target on touch, and a disabled state that is announced, not just greyed out.
// The size sets the height, and index.css works the rest out from it.

const VARIANTS = {
  primary: ["bg-night text-on-night", "hover:bg-ink-600"],
  accent: [
    "bg-accent-fill text-night-deep",
    "hover:bg-[color-mix(in_srgb,var(--color-accent-fill)_86%,var(--color-night-deep))]",
  ],
  secondary: ["border-rule-strong bg-canvas text-strong", "hover:bg-well"],
  ghost: ["text-strong", "hover:bg-well"],
  onNight: [
    "bg-mark-on-night text-night-deep focus-visible:outline-mark-on-night",
    "hover:bg-highlight-fill",
  ],
};

// A disabled button keeps its outline and its words at full contrast, and loses
// its fill and its hover.
const DISABLED = "border-rule-strong text-muted";
const DISABLED_ON_NIGHT = "border-on-night-muted/60 text-on-night-muted";

const SIZES = { sm: "btn-sm", md: "", lg: "btn-lg" };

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
        "btn focus-visible:outline-2 focus-visible:outline-offset-3",
        SIZES[size],
        isDisabled
          ? variant === "onNight"
            ? DISABLED_ON_NIGHT
            : DISABLED
          : VARIANTS[variant].join(" "),
        className,
      )}
    >
      {Icon && <Icon aria-hidden="true" />}
      {loading ? <span>Working…</span> : wrapText(children)}
    </Tag>
  );
}
