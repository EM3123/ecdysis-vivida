import { useMemo, useState } from "react";
import { AlertTriangle, Check, Copy } from "lucide-react";
import Footer from "../components/Footer.jsx";
import Header from "../components/Header.jsx";
import {
  CARD_FIELDS,
  cardText,
  emptyCard,
  finderView,
  validateCard,
} from "../lib/card.js";
import { capacityReport, NTAG215_USER_BYTES } from "../lib/ndef.js";
import Button from "../ui/Button.jsx";
import Callout from "../ui/Callout.jsx";
import Card from "../ui/Card.jsx";
import { Badge } from "../ui/Badge.jsx";
import { Field, TextArea, TextInput } from "../ui/Form.jsx";
import Section from "../ui/Section.jsx";
import { Body, Label } from "../ui/Type.jsx";

// A local preview of the emergency card. Nothing typed here leaves the page: there
// is no request, no storage and no account. It exists so the team can see what a
// finder would read, and whether it fits on the chip, before a real tag is written.

function Meter({ report }) {
  const pct = Math.min(100, report.percent);
  return (
    <div className="space-y-3">
      <div className="flex items-baseline justify-between text-sm">
        <span className="text-strong">
          {report.bytes} of {NTAG215_USER_BYTES} bytes
        </span>
        <Badge tone={report.fits ? "ok" : "alert"}>
          {report.fits ? `${report.free} free` : `${-report.free} over`}
        </Badge>
      </div>
      <div
        role="meter"
        aria-label="Tag memory used"
        aria-valuemin={0}
        aria-valuemax={NTAG215_USER_BYTES}
        aria-valuenow={Math.min(report.bytes, NTAG215_USER_BYTES)}
        className="h-2 w-full overflow-hidden rounded-full bg-well"
      >
        <div
          className={`h-2 rounded-full transition-[width] duration-500 ease-standard ${report.fits ? "bg-ok" : "bg-alert"}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

/** The card as a monospace box, the way it reads as text on a screen. */
function AsciiCard({ text }) {
  const lines = text.split("\n");
  const width = Math.max(...lines.map((l) => l.length), 20);
  const bar = `+${"-".repeat(width + 2)}+`;
  const body = lines.map((l) => `| ${l.padEnd(width)} |`);
  return (
    <pre className="overflow-x-auto rounded-chip border border-rule bg-panel p-4 font-mono text-xs leading-relaxed text-strong">
      {[bar, ...body, bar].join("\n")}
    </pre>
  );
}

export default function CardPage() {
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
      setCopied(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      <Header sub="Card preview" />

      <main id="top" className="flex-1">
        <Section tone="canvas" size="sm" className="pt-32" width="reading">
          <Label as="p">Card preview</Label>
          <h1 className="text-4xl md:text-5xl">
            Preview the emergency card
          </h1>
          <Body tone="muted" className="max-w-prose text-base">
            Fill in the fields to see what a helper would read. The meter shows
            how much of the band&rsquo;s tag memory (NTAG215) the text uses.
            Nothing you type is stored or sent.
          </Body>
        </Section>

        <Section tone="canvas" size="sm" className="pt-0">
          <div className="grid gap-10 lg:grid-cols-2">
            <div className="space-y-6">
              <Label as="h2" tone="mark">
                Caregiver&rsquo;s details
              </Label>
              {CARD_FIELDS.map((f) => {
                const id = `card-${f.key}`;
                const error = errorFor(f.key);
                const counter = `${card[f.key].length}/${f.max}`;
                const label = f.label;
                return (
                  <Field
                    key={f.key}
                    id={id}
                    label={label}
                    hint={f.hint}
                    error={error}
                    required={f.required}
                    counter={counter}
                  >
                    {f.max > 60 ? (
                      <TextArea
                        id={id}
                        rows={2}
                        value={card[f.key]}
                        maxLength={f.max}
                        hint={f.hint}
                        error={error}
                        onChange={(e) => update(f.key, e.target.value)}
                      />
                    ) : (
                      <TextInput
                        id={id}
                        value={card[f.key]}
                        maxLength={f.max}
                        hint={f.hint}
                        error={error}
                        onChange={(e) => update(f.key, e.target.value)}
                      />
                    )}
                  </Field>
                );
              })}
            </div>

            <div className="space-y-8">
              <Card padding="lg" className="space-y-5">
                <Label as="h2" tone="mark">
                  Tag
                </Label>
                <Meter report={report} />
                {!report.fits && (
                  <Callout tone="alert" title="Too large for the tag">
                    Shorten the notes or the medication list until the card
                    fits.
                  </Callout>
                )}
                {check.blockers.length > 0 && (
                  <ul className="space-y-2 text-sm text-alert">
                    {check.blockers.map((b) => (
                      <li key={b.key + b.message} className="flex gap-2">
                        <AlertTriangle
                          size={15}
                          aria-hidden="true"
                          className="mt-0.5 shrink-0"
                        />
                        <span>{b.message}</span>
                      </li>
                    ))}
                  </ul>
                )}
                {check.warnings.length > 0 && (
                  <ul className="space-y-2 text-sm text-muted">
                    {check.warnings.map((w) => (
                      <li key={w.key}>{w.message}</li>
                    ))}
                  </ul>
                )}
                {check.ok && report.fits && (
                  <p className="flex items-center gap-2 text-sm text-ok">
                    <Check size={16} aria-hidden="true" /> This card fits on the
                    tag.
                  </p>
                )}
              </Card>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label as="h3">Text on the tag</Label>
                  <Button variant="ghost" size="sm" icon={Copy} onClick={copy}>
                    {copied ? "Copied" : "Copy"}
                  </Button>
                </div>
                <AsciiCard text={text} />
              </div>

              <div className="space-y-4">
                <Label as="h3">What a helper sees</Label>
                {view.length === 0 && (
                  <Body size="sm" tone="muted">
                    The card will appear here once you fill in the fields.
                  </Body>
                )}
                {view.map((g) => (
                  <Card key={g.title} padding="sm" className="space-y-2">
                    <Label as="p" tone="mark">
                      {g.title}
                    </Label>
                    {g.rows.map(([name, value]) => (
                      <p key={name} className="text-sm text-strong">
                        <span className="text-muted">{name}: </span>
                        {value}
                      </p>
                    ))}
                  </Card>
                ))}
              </div>
            </div>
          </div>
          <Body size="sm" tone="muted">
            The card has {CARD_FIELDS.length} fields. Their length limits are
            drafts and may change.
          </Body>
        </Section>
      </main>

      <Footer />
    </div>
  );
}
