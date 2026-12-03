import { cx } from "./logic.js";

// A table that is honest on a phone. Numbers are right-aligned and set in the mono
// face so columns line up. On a narrow screen the table scrolls inside its own
// region, and that region is focusable and labelled, so a keyboard user can reach
// the columns that do not fit. A table with no rows says so, rather than
// rendering an empty box.

const ALIGN = {
  left: "text-left",
  right: "text-right",
  center: "text-center",
};

export default function DataTable({
  caption,
  columns,
  rows,
  rowKey,
  empty = "Nothing to show yet.",
  className = "",
}) {
  return (
    <div
      role="region"
      aria-label={caption}
      tabIndex={0}
      className={cx(
        "-mx-2 overflow-x-auto rounded-chip px-2 focus-visible:outline-2 focus-visible:outline-offset-3",
        className,
      )}
    >
      <table className="w-full min-w-[28rem] border-collapse text-sm">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className="border-b border-rule-strong">
            {columns.map((c) => (
              <th
                key={c.key}
                scope="col"
                className={cx(
                  "py-3 pr-4 font-mono text-label font-normal uppercase tracking-label text-muted last:pr-0",
                  ALIGN[c.align ?? "left"],
                )}
              >
                {c.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 && (
            <tr>
              <td colSpan={columns.length} className="py-6 text-muted">
                {empty}
              </td>
            </tr>
          )}
          {rows.map((row, i) => (
            <tr
              key={rowKey ? rowKey(row, i) : i}
              className="border-b border-rule align-top"
            >
              {columns.map((c) => (
                <td
                  key={c.key}
                  className={cx(
                    "py-3.5 pr-4 text-body last:pr-0",
                    ALIGN[c.align ?? "left"],
                    c.numeric && "font-mono tabular-nums",
                  )}
                >
                  {c.render ? c.render(row) : row[c.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
