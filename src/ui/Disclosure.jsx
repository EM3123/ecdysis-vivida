import { ChevronDown } from "lucide-react";
import { cx } from "./logic.js";

// A native <details> element, styled. The browser provides the keyboard handling,
// the state and the announcement, so there is nothing here to get wrong. The only
// job is the look: a rule above and below, a chevron that turns, and a generous
// hit area so the whole row opens the answer.

export default function Disclosure({
  summary,
  defaultOpen = false,
  children,
  className = "",
}) {
  return (
    <details
      open={defaultOpen || undefined}
      className={cx("group border-b-2 border-strong", className)}
    >
      <summary className="flex min-h-12 cursor-pointer list-none items-start justify-between gap-6 py-4 text-left text-lg font-semibold text-strong focus-visible:outline-2 focus-visible:outline-offset-4">
        <span>{summary}</span>
        <ChevronDown
          size={18}
          aria-hidden="true"
          className="mt-1 shrink-0 text-muted transition-transform duration-200 ease-standard group-open:rotate-180"
        />
      </summary>
      <div className="max-w-reading pb-6 text-base leading-relaxed text-body">
        {children}
      </div>
    </details>
  );
}
