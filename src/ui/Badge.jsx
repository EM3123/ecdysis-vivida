import { cx } from "./logic.js";
import { Label } from "./Type.jsx";

// Small labels that carry a status. A badge always has words, so the meaning does
// not depend on colour. The "pending" badge is the one that matters most: any
// figure the team has not supplied shows it instead of a zero.

const TONES = {
  ok: "bg-ok/10 text-ok",
  alert: "bg-alert/10 text-alert",
  mark: "bg-highlight-fill/60 text-mark",
  muted: "bg-well text-muted",
  night: "bg-night text-on-night",
};

export function Badge({ tone = "muted", className = "", children }) {
  return (
    <span
      className={cx(
        "inline-flex items-center gap-1.5 rounded-chip px-2 py-1 font-mono text-[11px] uppercase tracking-label",
        TONES[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

/** Shown in place of any figure that has not been supplied. Never a zero. */
export function Pending({ what = "not yet supplied" }) {
  return <Badge tone="alert">{what}</Badge>;
}

/**
 * A figure with its label and an optional note. If the value is missing (null,
 * undefined, NaN), it shows the pending badge, so the honest state is the
 * default state rather than something a developer has to remember to add.
 */
export function Stat({
  label,
  value,
  note,
  what,
  tone = "strong",
  size = "lg",
}) {
  const hasValue =
    value !== null &&
    value !== undefined &&
    value !== "" &&
    !(typeof value === "number" && !Number.isFinite(value));
  return (
    <div className="space-y-3">
      <Label as="span" tone="muted" className="block">
        {label}
      </Label>
      <div
        className={cx(
          size === "lg" ? "text-4xl md:text-5xl" : "text-2xl",
          "font-display font-medium leading-none",
        )}
      >
        {hasValue ? (
          <span
            className={cx(
              "font-display tabular-nums",
              tone === "strong" ? "text-strong" : "text-body",
            )}
          >
            {value}
          </span>
        ) : (
          <Pending what={what} />
        )}
      </div>
      {note && <p className="text-xs leading-relaxed text-muted">{note}</p>}
    </div>
  );
}
