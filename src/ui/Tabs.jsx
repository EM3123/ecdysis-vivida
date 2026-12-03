import { useRef } from "react";
import { cx, NAV_KEYS, nextIndex, tabIds } from "./logic.js";

// A tab list done the way the WAI-ARIA pattern asks for. Only the selected tab is
// in the tab order; the arrow keys move between tabs and select them as they go;
// Home and End jump to the ends. The panel is labelled by its tab, and the tab
// controls its panel, so assistive technology can move between them.

export function Tabs({
  label,
  idPrefix,
  items,
  value,
  onChange,
  className = "",
}) {
  const refs = useRef([]);
  const index = Math.max(
    0,
    items.findIndex((i) => i.id === value),
  );

  const onKeyDown = (event) => {
    if (!NAV_KEYS.includes(event.key)) return;
    event.preventDefault();
    const next = nextIndex(index, event.key, items.length);
    onChange(items[next].id);
    refs.current[next]?.focus();
  };

  return (
    <div
      role="tablist"
      aria-label={label}
      onKeyDown={onKeyDown}
      className={cx(
        "-mx-1 flex flex-wrap gap-1 overflow-x-auto border-b border-rule",
        className,
      )}
    >
      {items.map((item, i) => {
        const selected = i === index;
        const ids = tabIds(idPrefix, item.id);
        const Icon = item.icon;
        return (
          <button
            key={item.id}
            ref={(el) => {
              refs.current[i] = el;
            }}
            id={ids.tab}
            role="tab"
            type="button"
            aria-selected={selected}
            aria-controls={ids.panel}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(item.id)}
            className={cx(
              "relative -mb-px inline-flex min-h-11 shrink-0 items-center gap-2 px-4 text-sm transition-colors duration-200",
              selected
                ? "font-medium text-strong"
                : "text-muted hover:text-strong",
            )}
          >
            {Icon && <Icon size={15} aria-hidden="true" />}
            {item.label}
            {selected && (
              <span
                aria-hidden="true"
                className="absolute inset-x-3 -bottom-px h-0.5 rounded-full bg-accent-fill"
              />
            )}
          </button>
        );
      })}
    </div>
  );
}

/** The panel for one tab. Hidden panels stay in the DOM so their ids always resolve. */
export function TabPanel({ idPrefix, id, active, className = "", children }) {
  const ids = tabIds(idPrefix, id);
  return (
    <div
      id={ids.panel}
      role="tabpanel"
      aria-labelledby={ids.tab}
      tabIndex={0}
      hidden={!active}
      className={cx("outline-none", className)}
    >
      {children}
    </div>
  );
}
