import { cx, describedBy } from "./logic.js";

// Form controls. A field is a label, its control, a hint that says what to type,
// and an error that is linked to the control, so a screen reader hears the
// problem when it lands on the input. Nothing here relies on colour alone: an
// error has words, and a required field says so in text.

const CONTROL =
  "w-full rounded-field border border-rule-strong bg-canvas px-3.5 py-2.5 text-body placeholder:text-muted/70 transition-[border-color,box-shadow] duration-200 focus:border-strong focus:outline-none focus:ring-3 focus:ring-focus/25 disabled:cursor-not-allowed disabled:opacity-50";

/** The shell around any control: label, hint, error, and an optional counter. */
export function Field({
  id,
  label,
  hint,
  error,
  required = false,
  counter,
  children,
  className = "",
}) {
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  return (
    <div className={cx("space-y-2", className)}>
      <div className="flex items-baseline justify-between gap-4">
        <label htmlFor={id} className="text-sm font-medium text-strong">
          {label}
          {required && (
            <span className="ml-1 text-accent" aria-hidden="true">
              *
            </span>
          )}
          {required && <span className="sr-only"> (required)</span>}
        </label>
        {counter && (
          <span className="font-mono text-xs text-muted tabular-nums">
            {counter}
          </span>
        )}
      </div>
      {children}
      {error ? (
        <p id={errorId} className="text-sm text-accent">
          {error}
        </p>
      ) : (
        hint && (
          <p id={hintId} className="text-xs leading-relaxed text-muted">
            {hint}
          </p>
        )
      )}
    </div>
  );
}

export function TextInput({ id, className = "", error, hint, ...rest }) {
  return (
    <input
      id={id}
      {...rest}
      {...describedBy(id, { hint, error })}
      className={cx(CONTROL, className)}
    />
  );
}

export function TextArea({
  id,
  className = "",
  error,
  hint,
  rows = 3,
  ...rest
}) {
  return (
    <textarea
      id={id}
      rows={rows}
      {...rest}
      {...describedBy(id, { hint, error })}
      className={cx(CONTROL, "resize-y", className)}
    />
  );
}

/** A pressed-state chip: a choice that is on or off, announced as a toggle button. */
export function ToggleChip({
  selected,
  onSelect,
  swatch,
  children,
  className = "",
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onSelect}
      className={cx(
        "inline-flex min-h-11 items-center gap-3 rounded-control border px-4 py-2 text-sm transition-[border-color,background-color,color] duration-200 ease-standard",
        selected
          ? "border-strong bg-canvas font-medium text-strong shadow-card"
          : "border-rule-strong bg-canvas text-muted hover:border-strong hover:text-strong",
        className,
      )}
    >
      {swatch && (
        <span
          aria-hidden="true"
          className="h-5 w-5 rounded-full border border-rule"
          style={{ backgroundColor: swatch }}
        />
      )}
      {children}
    </button>
  );
}
