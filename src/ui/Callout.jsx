import { AlertTriangle, CheckCircle2, Info } from "lucide-react";
import { cx } from "./logic.js";

// A notice that must not be missed: a limit, a warning, a caveat, a confirmation.
// The icon and the title carry the meaning in words, so a reader who cannot see
// the colour still knows whether this is good news or a problem. Callouts are
// for information that changes what the reader does. Decoration is not a callout.

const TONES = {
  info: {
    box: "border-rule-strong bg-panel",
    icon: Info,
    iconClass: "text-body",
    title: "Note",
  },
  alert: {
    box: "border-alert/40 bg-alert/5",
    icon: AlertTriangle,
    iconClass: "text-alert",
    title: "Check this",
  },
  ok: {
    box: "border-ok/40 bg-ok/5",
    icon: CheckCircle2,
    iconClass: "text-ok",
    title: "Good",
  },
  mark: {
    box: "border-mark/40 bg-highlight-fill/30",
    icon: Info,
    iconClass: "text-mark",
    title: "Honest about",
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
      className={cx("flex gap-4 rounded-card border p-6", t.box, className)}
    >
      <Icon
        size={20}
        aria-hidden="true"
        className={cx("mt-0.5 shrink-0", t.iconClass)}
      />
      <div className="min-w-0 space-y-2">
        <p className="text-sm font-medium text-strong">{title ?? t.title}</p>
        <div className="text-sm leading-relaxed text-body">{children}</div>
      </div>
    </aside>
  );
}
