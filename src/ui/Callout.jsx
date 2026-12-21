import { AlertTriangle, CheckCircle2, Info } from "lucide-react";
import { cx } from "./logic.js";

// A notice that must not be missed: a limit, a warning, a caveat, a confirmation.
// The icon and the title carry the meaning in words, so a reader who cannot see
// the colour still knows whether this is good news or a problem. Callouts are
// for information that changes what the reader does. Decoration is not a callout.

const TONES = {
  info: {
    box: "border-rule-strong",
    icon: Info,
    iconClass: "text-body",
    title: "Note",
  },
  alert: {
    box: "border-alert",
    icon: AlertTriangle,
    iconClass: "text-alert",
    title: "Check this",
  },
  ok: {
    box: "border-ok",
    icon: CheckCircle2,
    iconClass: "text-ok",
    title: "Good",
  },
  onNight: {
    box: "border-mark-on-night",
    icon: CheckCircle2,
    iconClass: "text-mark-on-night",
    title: "Done",
    text: "text-on-night",
  },
  mark: {
    box: "border-mark",
    icon: Info,
    iconClass: "text-mark",
    title: "Not confirmed yet",
  },
};

export default function Callout({
  tone = "info",
  title,
  children,
  className = "",
}) {
  const t = TONES[tone] ?? TONES.info;
  const Icon = t.icon;
  return (
    <aside
      role={tone === "alert" ? "note" : undefined}
      aria-label={title ?? t.title}
      className={cx("flex gap-3 border-l-2 py-1 pl-4", t.box, className)}
    >
      <Icon
        size={16}
        aria-hidden="true"
        className={cx("mt-0.5 shrink-0", t.iconClass)}
      />
      <div className="min-w-0 space-y-2">
        <p className={cx("text-sm font-medium", t.text ?? "text-strong")}>
          {title ?? t.title}
        </p>
        <div className={cx("text-sm leading-relaxed", t.text ?? "text-body")}>
          {children}
        </div>
      </div>
    </aside>
  );
}
