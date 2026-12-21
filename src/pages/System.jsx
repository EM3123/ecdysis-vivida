import { useMemo } from "react";
import Footer from "../components/Footer.jsx";
import Header from "../components/Header.jsx";
import {
  COLOR_TOKENS,
  MOTION_TOKENS,
  requiredRatio,
  SCALE_TOKENS,
  SEMANTIC_TOKENS,
  TYPE_TOKENS,
} from "../data/tokens.js";
import { contrastRatio } from "../lib/contrast.js";
import { Badge } from "../ui/Badge.jsx";
import Card from "../ui/Card.jsx";
import Section, { SectionHeader } from "../ui/Section.jsx";
import { Body, Figure, Label } from "../ui/Type.jsx";

// The design system, as a reference for the three people who build this site.
// Every ratio is computed here from the same tokens the stylesheet resolves, so a
// colour that quietly stops being readable shows up in red on this page first.

const hexOf = (name) => COLOR_TOKENS.find((t) => t.name === name)?.value;

/** A semantic role's resolved colour, and the surface it is checked on. */
function resolveRole(role) {
  const value = hexOf(role.ref);
  const bg = role.bg
    ? hexOf(SEMANTIC_TOKENS.find((t) => t.name === role.bg)?.ref)
    : null;
  return { value, bg };
}

function RoleCard({ role }) {
  const { value, bg } = resolveRole(role);
  const ratio = bg ? contrastRatio(value, bg) : null;
  const need = role.kind === "text" ? 4.5 : role.kind === "ui" ? 3 : null;
  const pass = ratio === null || need === null ? true : ratio >= need;
  return (
    <li className="grid grid-cols-[3.25rem_1fr] gap-4 py-4">
      <div
        aria-hidden="true"
        className="flex h-13 w-13 items-center justify-center rounded-chip border border-rule font-display text-sm font-medium"
        style={{ background: value, color: bg ?? "#14122c" }}
      >
        Aa
      </div>
      <div className="min-w-0 space-y-1.5">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <code className="font-mono text-sm text-strong">{role.name}</code>
          <Figure tone="muted" className="text-xs">
            {value}
          </Figure>
          {ratio !== null && (
            <Badge tone={pass ? "ok" : "alert"}>
              {ratio.toFixed(2)}:1 on {role.bg} · {pass ? "passes" : "fails"}{" "}
              {need}:1
            </Badge>
          )}
          {ratio === null && (
            <Badge tone="muted">
              {role.kind === "fill" ? "fill" : "fill only"}
            </Badge>
          )}
        </div>
        <p className="text-sm text-muted">{role.use}</p>
      </div>
    </li>
  );
}

export default function System() {
  const failing = useMemo(
    () =>
      SEMANTIC_TOKENS.filter((t) => {
        const { value, bg } = resolveRole(t);
        const need = requiredRatio({
          use:
            t.kind === "text"
              ? "Body copy"
              : t.kind === "ui"
                ? "Control borders (3:1)"
                : "fill",
        });
        return bg && need !== null && contrastRatio(value, bg) < need;
      }),
    [],
  );

  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      <Header sub="Design system" />

      <main id="top" className="flex-1">
        <Section tone="canvas" size="sm" className="pt-32" width="reading">
          <Label as="p">Design system</Label>
          <h1 className="text-4xl md:text-5xl">
            Warm paper, indigo ink, and five designs.
          </h1>
          <Body tone="muted" className="max-w-prose text-base">
            Three layers. The palette is the deck&rsquo;s colours by name.
            Semantic roles say what a colour is for, and scales cover type,
            radius, depth and motion. Pages use roles, never raw palette names.
          </Body>
          <Body size="sm" tone="strong">
            {failing.length === 0
              ? "Every semantic role passes for the job it does."
              : `${failing.length} role${failing.length === 1 ? " fails" : "s fail"} its contrast requirement on its surface.`}
          </Body>
        </Section>

        <Section tone="panel" size="sm">
          <SectionHeader label="Roles" title="What each colour is for." />
          <ul className="divide-y divide-rule border-y border-rule">
            {SEMANTIC_TOKENS.map((t) => (
              <RoleCard key={t.name} role={t} />
            ))}
          </ul>
        </Section>

        <Section tone="canvas" size="sm">
          <SectionHeader label="Palette" title="The deck's colours, by name." />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {COLOR_TOKENS.map((t) => (
              <Card
                key={t.name}
                padding="sm"
                className="flex items-center gap-4"
              >
                <span
                  aria-hidden="true"
                  className="h-10 w-10 shrink-0 rounded-chip border border-rule"
                  style={{ background: t.value }}
                />
                <div className="min-w-0">
                  <code className="block font-mono text-xs text-strong">
                    {t.name}
                  </code>
                  <Figure tone="muted" className="text-xs">
                    {t.value}
                  </Figure>
                </div>
              </Card>
            ))}
          </div>
        </Section>

        <Section tone="panel" size="sm">
          <SectionHeader
            label="Type"
            title="Three faces, and one scale that grows smoothly."
          />
          <div className="grid gap-8 md:grid-cols-2">
            {TYPE_TOKENS.map((t) => (
              <Card key={t.name} padding="md" className="space-y-4">
                <Label as="p" tone="mark">
                  {t.name}
                </Label>
                <p
                  className={
                    t.value === "Schibsted Grotesk"
                      ? "font-display text-3xl font-medium text-strong"
                      : "font-sans text-lg text-body"
                  }
                >
                  {t.value === "Schibsted Grotesk"
                    ? "The medical ID that speaks for them."
                    : "Soft silicone, no metal, nothing to catch."}
                </p>
                <Body size="sm" tone="muted">
                  {t.value}. {t.use}.
                </Body>
              </Card>
            ))}
            <Card padding="md" className="space-y-4 md:col-span-2">
              <Label as="p" tone="mark">
                Mono · labels and figures
              </Label>
              <p className="font-mono text-base text-strong">
                FIG 0042 · 76 of 100 · 504 bytes
              </p>
              <Body size="sm" tone="muted">
                JetBrains Mono. Used for labels, the byte meter, the note
                numbers and anything a reader compares.
              </Body>
            </Card>
          </div>
        </Section>

        <Section tone="canvas" size="sm">
          <SectionHeader
            label="Scales"
            title="Radius, depth, motion, and the names they go by."
          />
          <dl className="grid gap-x-10 gap-y-6 sm:grid-cols-2">
            {Object.entries(SCALE_TOKENS).map(([group, names]) => (
              <div key={group} className="space-y-2 border-t border-rule pt-4">
                <dt>
                  <Label as="span" tone="muted">
                    {group}
                  </Label>
                </dt>
                <dd className="flex flex-wrap gap-2">
                  {names.map((n) => (
                    <code
                      key={n}
                      className="rounded-chip bg-well px-2 py-1 font-mono text-xs text-body"
                    >
                      {n}
                    </code>
                  ))}
                </dd>
              </div>
            ))}
          </dl>
        </Section>

        <Section tone="panel" size="sm">
          <SectionHeader label="Motion" title="What moves, and how fast." />
          <ul className="divide-y divide-rule border-y border-rule font-sans text-sm">
            {MOTION_TOKENS.map((m) => (
              <li key={m.name} className="flex flex-wrap gap-x-6 gap-y-1 py-3">
                <code className="w-24 shrink-0 font-mono text-strong">
                  {m.name}
                </code>
                <span className="w-20 shrink-0 font-mono text-muted">
                  {m.value}
                </span>
                <span className="text-body">{m.use}</span>
              </li>
            ))}
          </ul>
          <Body size="sm" tone="muted">
            Every motion respects prefers-reduced-motion and the on-page pause
            control.
          </Body>
        </Section>
      </main>

      <Footer />
    </div>
  );
}
