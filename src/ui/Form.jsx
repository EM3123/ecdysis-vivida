import { cx, describedBy } from "./logic.js";

// Form controls. A field is a label, its control, a hint that says what to type,
// and an error that is linked to the control, so a screen reader hears the
// problem when it lands on the input. Nothing here relies on colour alone: an
// error has words, and a required field says so in text.

const CONTROL =
  "w-full rounded-field border px-3.5 py-2.5 transition-[border-color,box-shadow] duration-200 focus:outline-none focus:ring-3 disabled:cursor-not-allowed disabled:opacity-50";

// The surface the control sits on. "night" is the dark section, where the
// default ink border and focus ring cannot be seen.
const CONTROL_TONES = {
  canvas:
    "border-rule-strong bg-canvas text-body placeholder:text-muted/70 focus:border-strong focus:ring-focus/25",
  night:
    "border-on-night-muted/60 bg-night-deep/60 text-on-night placeholder:text-on-night-muted focus:border-mark-on-night focus:ring-mark-on-night/40",
};

const FIELD_TONES = {
  canvas: {
    label: "text-strong",
    required: "text-accent",
    hint: "text-muted",
    error: "text-accent",
  },
  night: {
    label: "text-on-night",
    required: "text-mark-on-night",
    hint: "text-on-night-muted",
    error: "text-coral",
  },
};

/** The shell around any control: label, hint, error, and an optional counter. */
export function Field({
  id,
  label,
  hint,
  error,
  required = false,
  tone = "canvas",
  counter,
  children,
  className = "",
}) {
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const t = FIELD_TONES[tone];
  return (
    <div className={cx("space-y-2", className)}>
      <div className="flex items-baseline justify-between gap-4">
        <label
          htmlFor={id}
          className={cx("text-sm font-medium", t.label)}
        >
          {label}
          {required && (
            <span className={cx("ml-1", t.required)} aria-hidden="true">
              *
            </span>
          )}
          {required && <span className="sr-only"> (required)</span>}
        </label>
        {counter && (
          <span className={cx("font-mono text-xs tabular-nums", t.hint)}>
            {counter}
          </span>
        )}
      </div>
      {children}
      {error ? (
        <p id={errorId} className={cx("text-sm", t.error)}>
          {error}
        </p>
      ) : (
        hint && (
          <p id={hintId} className={cx("text-xs leading-relaxed", t.hint)}>
            {hint}
          </p>
        )
      )}
    </div>
  );
}

export function TextInput({
  id,
  tone = "canvas",
  className = "",
  error,
  hint,
  ...rest
}) {
  return (
    <input
      id={id}
      {...rest}
      {...describedBy(id, { hint, error })}
      className={cx(CONTROL, CONTROL_TONES[tone], className)}
    />
  );
}

export function TextArea({
  id,
  tone = "canvas",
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
      className={cx(CONTROL, CONTROL_TONES[tone], "resize-y", className)}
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
        "btn inline-flex items-center rounded-control border text-sm",
        selected
          ? "border-strong bg-strong font-medium text-canvas"
          : "border-rule-strong bg-canvas text-muted hover:border-strong hover:text-strong",
        className,
      )}
    >
      {swatch && (
        <span
          aria-hidden="true"
          className="btn-icon rounded-full border border-rule"
          style={{ backgroundColor: swatch }}
        />
      )}
      {children}
    </button>
  );
}
