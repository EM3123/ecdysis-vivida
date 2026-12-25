import { SPECIES } from "./species.js";

/** The five designs as a row of dots. `design` is what useDesign returns. */
export default function DesignDots({ design }) {
  const { picked, pick, choice, group } = design;
  return (
    <div
      role="group"
      aria-label="Choose a design"
      className="btn-row justify-center"
      {...group}
    >
      {SPECIES.map((s) => (
        <button
          key={s.key}
          type="button"
          aria-label={s.name}
          aria-pressed={s.key === picked.key}
          onClick={() => pick(s)}
          {...choice(s)}
          className="btn btn-sm btn-round hover:border-rule-strong aria-pressed:border-strong"
        >
          {/* 32px circle, 1px border, 4px gap: the dot is 22px. */}
          <span
            className="size-5.5 rounded-full border border-rule-strong/60"
            style={{ backgroundColor: s.ring }}
          />
        </button>
      ))}
    </div>
  );
}
