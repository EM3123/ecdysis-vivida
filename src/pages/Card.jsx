import { useMemo, useState } from "react";
import { AlertTriangle, Check, Copy } from "lucide-react";
import SiteNav from "../components/SiteNav.jsx";
import {
  CARD_FIELDS,
  cardText,
  emptyCard,
  finderView,
  validateCard,
} from "../lib/card.js";
import { capacityReport, NTAG215_USER_BYTES } from "../lib/ndef.js";

// A local preview of the emergency card. Nothing typed here leaves the page:
// there is no request, no storage and no account. It exists so the team can see
// what a finder would read, and whether it fits on the chip, before anyone
// writes a real tag.

function Meter({ report }) {
  const pct = Math.min(100, report.percent);
  const tone = report.fits ? "bg-teal-700" : "bg-coral-700";
  return (
    <div className="space-y-2">
      <div className="flex items-baseline justify-between font-sans text-sm">
        <span className="text-ink-800">
          {report.bytes} of {NTAG215_USER_BYTES} bytes
        </span>
        <span className={report.fits ? "text-teal-700" : "text-coral-700"}>
          {report.fits ? `${report.free} free` : `${-report.free} over`}
        </span>
      </div>
      <div
        role="meter"
        aria-label="Tag memory used"
        aria-valuemin={0}
        aria-valuemax={NTAG215_USER_BYTES}
        aria-valuenow={Math.min(report.bytes, NTAG215_USER_BYTES)}
        className="h-2 w-full bg-bone-200"
      >
        <div className={`h-2 ${tone}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

function Field({ field, value, onChange, error }) {
  const id = `card-${field.key}`;
  const longish = field.max > 60;
  const Input = longish ? "textarea" : "input";
  return (
    <div className="space-y-1.5">
      <label
        htmlFor={id}
        className="flex items-baseline justify-between font-sans text-sm text-ink-800"
      >
        <span>
          {field.label}
          {field.required && <span className="text-coral-700"> *</span>}
        </span>
        <span className="text-xs text-ash-600">
          {value.length}/{field.max}
        </span>
      </label>
      <Input
        id={id}
        value={value}
        maxLength={field.max}
        onChange={(e) => onChange(field.key, e.target.value)}
        aria-invalid={error ? "true" : undefined}
        aria-describedby={error ? `${id}-error` : `${id}-hint`}
        rows={longish ? 2 : undefined}
        className="w-full border border-bone-200 bg-bone-50 px-3 py-2 font-sans text-sm text-ink-900 focus:border-ink-800 focus:outline-none"
      />
      {error ? (
        <p id={`${id}-error`} className="font-sans text-xs text-coral-700">
          {error}
        </p>
      ) : (
        <p id={`${id}-hint`} className="font-sans text-xs text-ash-600">
          {field.hint}
        </p>
      )}
    </div>
  );
}

/** The card as a monospace box, the way it would look as text on a screen. */
function AsciiCard({ text }) {
  const lines = text.split("\n");
  const width = Math.max(...lines.map((l) => l.length), 20);
  const bar = `+${"-".repeat(width + 2)}+`;
  const body = lines.map((l) => `| ${l.padEnd(width)} |`);
  return (
    <pre className="overflow-x-auto border border-bone-200 bg-bone-50 p-4 font-mono text-xs leading-relaxed text-ink-800">
      {[bar, ...body, bar].join("\n")}
    </pre>
  );
}

export default function Card() {
  const [card, setCard] = useState(emptyCard);
  const [copied, setCopied] = useState(false);

  const check = useMemo(() => validateCard(card), [card]);
  const text = useMemo(() => cardText(card), [card]);
  const report = useMemo(() => capacityReport(text), [text]);
  const view = useMemo(() => finderView(card), [card]);

  const errorFor = (key) => check.blockers.find((b) => b.key === key)?.message;

  const update = (key, value) => setCard((c) => ({ ...c, [key]: value }));

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // Clipboard access can be refused. The text is on screen either way.
      setCopied(false);
    }
  };

  return (
    <div className="min-h-screen bg-bone-100 font-serif text-ink-800">
      <SiteNav />
      <main className="mx-auto max-w-5xl space-y-12 px-6 pt-32 pb-24">
        <header className="max-w-2xl space-y-4">
          <p className="font-sans text-xs tracking-widest text-ash-600 uppercase">
            Card preview
          </p>
          <h1 className="text-4xl font-light tracking-tight text-ink-900">
            What a finder reads, and whether it fits on the tag.
          </h1>
          <p className="font-sans text-sm leading-relaxed text-ash-600">
            Fill in the fields. The byte meter is the NTAG215 user memory the
            band has to hold. Nothing you type is stored or sent.
          </p>
        </header>

        <div className="grid gap-10 md:grid-cols-2">
          <section aria-labelledby="fields-heading" className="space-y-6">
            <h2
              id="fields-heading"
              className="font-sans text-xs tracking-widest text-ash-600 uppercase"
            >
              Caregiver entry
            </h2>
            {CARD_FIELDS.map((f) => (
              <Field
                key={f.key}
                field={f}
                value={card[f.key]}
                onChange={update}
                error={errorFor(f.key)}
              />
            ))}
          </section>

          <section aria-labelledby="tag-heading" className="space-y-8">
            <div className="space-y-4">
              <h2
                id="tag-heading"
                className="font-sans text-xs tracking-widest text-ash-600 uppercase"
              >
                Tag
              </h2>
              <Meter report={report} />
              {!report.fits && (
                <p className="flex items-start gap-2 font-sans text-sm text-coral-700">
                  <AlertTriangle size={16} className="mt-0.5 shrink-0" />
                  Too large for the tag. Shorten the notes or the medication
                  list.
                </p>
              )}
            </div>

            {check.blockers.length > 0 && (
              <ul className="space-y-1 font-sans text-sm text-coral-700">
                {check.blockers.map((b) => (
                  <li key={b.key + b.message}>{b.message}</li>
                ))}
              </ul>
            )}
            {check.warnings.length > 0 && (
              <ul className="space-y-1 font-sans text-sm text-ash-600">
                {check.warnings.map((w) => (
                  <li key={w.key}>{w.message}</li>
                ))}
              </ul>
            )}
            {check.ok && report.fits && (
              <p className="flex items-center gap-2 font-sans text-sm text-teal-700">
                <Check size={16} /> This card can be written.
              </p>
            )}

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-sans text-xs tracking-widest text-ash-600 uppercase">
                  Text on the tag
                </h3>
                <button
                  type="button"
                  onClick={copy}
                  className="inline-flex items-center gap-1.5 font-sans text-xs text-ink-800 underline-offset-4 hover:underline"
                >
                  <Copy size={12} />
                  {copied ? "Copied" : "Copy"}
                </button>
              </div>
              <AsciiCard text={text} />
            </div>

            <div className="space-y-4">
              <h3 className="font-sans text-xs tracking-widest text-ash-600 uppercase">
                What a finder sees
              </h3>
              {view.length === 0 && (
                <p className="font-sans text-sm text-ash-600">Nothing yet.</p>
              )}
              {view.map((g) => (
                <div
                  key={g.title}
                  className="space-y-1 border-t border-bone-200 pt-3"
                >
                  <p className="font-sans text-xs tracking-widest text-gold-800 uppercase">
                    {g.title}
                  </p>
                  {g.rows.map(([label, value]) => (
                    <p key={label} className="font-sans text-sm text-ink-800">
                      <span className="text-ash-600">{label}: </span>
                      {value}
                    </p>
                  ))}
                </div>
              ))}
            </div>
          </section>
        </div>

        <p className="font-sans text-xs text-ash-600">
          {CARD_FIELDS.length} fields. Limits are drafts for the v1 schema and
          live in src/lib/card.js.
        </p>
      </main>
    </div>
  );
}
