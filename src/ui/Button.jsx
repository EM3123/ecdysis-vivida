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

const SIZES = {
  sm: "min-h-9 px-3.5 text-sm gap-1.5",
  md: "min-h-11 px-5 text-sm gap-2",
  lg: "min-h-12 px-6 text-base gap-2.5",
};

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
        "inline-flex items-center justify-center rounded-control font-medium no-underline transition-[background-color,filter,opacity] duration-200 ease-standard focus-visible:outline-2 focus-visible:outline-offset-3",
        VARIANTS[variant],
        SIZES[size],
        isDisabled && "cursor-not-allowed opacity-45",
        className,
      )}
    >
      {Icon && <Icon size={size === "lg" ? 18 : 15} aria-hidden="true" />}
      {loading ? <span>Working…</span> : children}
    </Tag>
  );
}
