import { cx } from "./logic.js";

// A notice that must not be missed: a limit, a warning, a caveat, a confirmation.
// It is a bold line and a paragraph, with no box and no icon, so the title has to
// say in words whether this is good news or a problem. Only an alert changes the
// title's colour.

const TONES = {
  info: { title: "Note", titleClass: "text-strong" },
  alert: { title: "Check this", titleClass: "text-alert" },
  ok: { title: "Good", titleClass: "text-strong" },
  onNight: {
    title: "Done",
    titleClass: "text-on-night",
    text: "text-on-night",
  },
  mark: { title: "Not confirmed yet", titleClass: "text-strong" },
};

export default function Callout({
  tone = "info",
  title,
  children,
  className = "",
}) {
  const t = TONES[tone] ?? TONES.info;
  return (
    <aside
      role={tone === "alert" ? "note" : undefined}
      aria-label={title ?? t.title}
      className={cx("max-w-prose space-y-1", className)}
    >
      <p className={cx("font-medium", t.titleClass)}>{title ?? t.title}</p>
      <div className={cx("leading-relaxed", t.text ?? "text-body")}>
        {children}
      </div>
    </aside>
  );
}
