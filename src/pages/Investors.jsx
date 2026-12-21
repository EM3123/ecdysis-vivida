import { useMemo } from "react";
import { EyeOff, Printer } from "lucide-react";
import Footer from "../components/Footer.jsx";
import Header from "../components/Header.jsx";
import RunwayChart from "../components/RunwayChart.jsx";
import { FINANCIALS, buildModel, money } from "../data/financials.js";
import { ROADMAP, ROADMAP_STATUS, roadmapProgress } from "../data/roadmap.js";
import {
  breakEvenUnits,
  compareScenarios,
  priceLadder,
  unitMargin,
} from "../lib/scenarios.js";
import Button from "../ui/Button.jsx";
import Callout from "../ui/Callout.jsx";
import Card from "../ui/Card.jsx";
import DataTable from "../ui/DataTable.jsx";
import { Badge, Stat } from "../ui/Badge.jsx";
import Section, { SectionHeader } from "../ui/Section.jsx";
import { Body, Figure, Label } from "../ui/Type.jsx";
import { percentOf, statusTone } from "../ui/logic.js";

// The investor brief. Unlisted, so it is for people who were sent the link. Every
// figure either comes from src/data/financials.js or is shown as missing, which
// means a blank input renders as a labelled gap and never as a zero. Nothing here
// is estimated from a comparable company.

// From the deck's validation slide. These are real and already true.
const LADDER = [
  { label: "Rev A 3D model and two-part mold", have: true },
  { label: "NFC read-test rig built", have: true },
  { label: "30+ student interviews, consensus “vital”", have: true },
  { label: "175 health and caregiver groups contacted, 29 replied", have: true },
  { label: "Advisors at UPMC Children’s, Mount Sinai, CMU IDeATe", have: true },
  { label: "Caregiver survey through partner groups, closed Dec 18, results in review", have: true },
  { label: "First silicone pour", have: false },
  { label: "$10 refundable pre-orders", have: false },
  { label: "One clinic give-one pilot", have: false },
  { label: "Responder recognition and time-to-information", have: false },
];

function ScenarioTable({ rows }) {
  const columns = [
    {
      key: "name",
      label: "Scenario",
      render: (r) => (
        <>
          <span className="block font-medium text-strong">{r.name}</span>
          <span className="block max-w-xs text-xs leading-relaxed text-muted">
            {r.note}
          </span>
        </>
      ),
    },
    {
      key: "burn",
      label: "Monthly burn",
      align: "right",
      numeric: true,
      render: (r) => money(r.monthlyBurn) ?? "—",
    },
    {
      key: "runway",
      label: "Runway",
      align: "right",
      numeric: true,
      render: (r) =>
        r.runwayMonths !== null ? `${r.runwayMonths.toFixed(1)} mo` : "—",
    },
    {
      key: "out",
      label: "Cash out",
      align: "right",
      numeric: true,
      render: (r) => {
        if (!r.ready) return "—";
        return r.zeroMonth === null ? "Beyond 24 mo" : `Month ${r.zeroMonth}`;
      },
    },
  ];
  return (
    <DataTable
      caption="Runway under three scenarios"
      columns={columns}
      rows={rows}
      rowKey={(r) => r.key}
    />
  );
}

function Economics({ landedCogs, burn }) {
  const { priceCore, pricePremium } = FINANCIALS.unitEconomics;
  const ladder = priceLadder(landedCogs, [
    { name: "Kids' band", price: priceCore },
    { name: "Adult band", price: pricePremium },
  ]);

  const columns = [
    {
      key: "name",
      label: "Price point",
      render: (p) => <span className="font-medium text-strong">{p.name}</span>,
    },
    {
      key: "price",
      label: "Price",
      align: "right",
      numeric: true,
      render: (p) => money(p.price),
    },
    {
      key: "margin",
      label: "Margin",
      align: "right",
      numeric: true,
      render: (p) =>
        p.margin ? (
          `${p.margin.marginPct}%`
        ) : (
          <Badge tone="alert">needs quotes</Badge>
        ),
    },
    {
      key: "units",
      label: "Bands a month to cover burn",
      align: "right",
      numeric: true,
      render: (p) => {
        const units = breakEvenUnits(burn, p.margin?.gross ?? null);
        return units !== null ? units.toLocaleString("en-US") : "—";
      },
    },
  ];

  // A sensitivity grid is not a forecast. It shows how the answer moves if the
  // landed cost turns out to be a given value, so the quotes can be read against it.
  const grid = [12, 18, 24, 30].map((cost) => ({
    cost,
    core: unitMargin(priceCore, cost)?.marginPct ?? null,
    premium: unitMargin(pricePremium, cost)?.marginPct ?? null,
  }));
  const gridColumns = [
    {
      key: "cost",
      label: "If landed cost is",
      numeric: true,
      render: (g) => money(g.cost),
    },
    {
      key: "core",
      label: "Kids' band margin",
      align: "right",
      numeric: true,
      render: (g) => (g.core === null ? "—" : `${g.core}%`),
    },
    {
      key: "premium",
      label: "Adult band margin",
      align: "right",
      numeric: true,
      render: (g) => (g.premium === null ? "—" : `${g.premium}%`),
    },
  ];

  return (
    <div className="space-y-10">
      <DataTable
        caption="Margin by price point at the supplied landed cost"
        columns={columns}
        rows={ladder}
        rowKey={(p) => p.name}
      />
      <div className="space-y-4">
        <Label as="p" tone="mark">
          Margin at different landed costs
        </Label>
        <Body size="sm" tone="muted" className="max-w-prose">
          Each row assumes a landed cost, and none of them is a quoted cost.
          When the supplier quotes arrive, you can compare them with these
          rows. This table isn&rsquo;t a forecast.
        </Body>
        <DataTable
          caption="Margin at four landed costs"
          columns={gridColumns}
          rows={grid}
          rowKey={(g) => g.cost}
        />
      </div>
    </div>
  );
}

function RoadmapView() {
  const progress = roadmapProgress();
  return (
    <div className="space-y-12">
      <div className="space-y-3">
        <div className="flex items-baseline justify-between text-sm">
          <span className="text-strong">
            {progress.done} of {progress.total} roadmap items done
          </span>
          <Figure tone="muted">{progress.percent}%</Figure>
        </div>
        <div
          role="progressbar"
          aria-label="Roadmap progress"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={progress.percent}
          className="h-1.5 w-full overflow-hidden rounded-full bg-well"
        >
          <div
            className="h-1.5 rounded-full bg-mark transition-[width] duration-300 ease-standard"
            style={{ width: `${progress.percent}%` }}
          />
        </div>
      </div>
      {ROADMAP.map((stage) => (
        <div
          key={stage.stage}
          className="grid gap-6 border-t border-rule-strong pt-6 md:grid-cols-[14rem_1fr]"
        >
          <div className="space-y-2">
            <Label as="p" tone="mark">
              Stage {stage.stage}
            </Label>
            <h3 className="text-2xl">{stage.title}</h3>
            <Body size="sm" tone="muted">
              {stage.summary}
            </Body>
          </div>
          <ul className="divide-y divide-rule">
            {stage.items.map((i) => (
              <li
                key={i.label}
                className="flex items-center justify-between gap-4 py-3 text-sm"
              >
                <span className="text-body">{i.label}</span>
                <Badge tone={statusTone(i.status)}>
                  {ROADMAP_STATUS[i.status].label}
                </Badge>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

export default function Investors() {
  const f = FINANCIALS;
  const model = useMemo(() => buildModel(f, 24), [f]);
  const scenarios = useMemo(() => compareScenarios(f), [f]);
  const margin = unitMargin(
    f.unitEconomics.priceCore,
    f.unitEconomics.landedCogs,
  );

  const runway =
    model.ready && Number.isFinite(model.runwayMonths)
      ? `${model.runwayMonths.toFixed(1)} months`
      : null;
  const ladderDone = LADDER.filter((l) => l.have).length;

  const billColumns = [
    {
      key: "label",
      label: "Line",
      render: (b) => (
        <>
          <span className="text-body">{b.label}</span>
          {b.note && <span className="block text-xs text-muted">{b.note}</span>}
        </>
      ),
    },
    {
      key: "amount",
      label: "Monthly",
      align: "right",
      numeric: true,
      render: (b) => money(b.amount) ?? <Badge tone="alert">—</Badge>,
    },
  ];

  const spendColumns = [
    {
      key: "label",
      label: "Item",
      render: (p) => (
        <>
          <Badge tone="mark">{p.stage}</Badge>
          <span className="ml-2 text-body">{p.label}</span>
        </>
      ),
    },
    {
      key: "amount",
      label: "Amount",
      align: "right",
      numeric: true,
      render: (p) => money(p.amount) ?? <Badge tone="alert">—</Badge>,
    },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      <div className="no-print">
        <Header
          sub="Investor brief"
          right={
            <Badge tone="muted">
              <EyeOff size={12} aria-hidden="true" /> Unlisted
            </Badge>
          }
        />
      </div>

      <main id="top" className="flex-1">
        <Section
          tone="canvas"
          size="lg"
          className="pt-32"
          ascii
          asciiProps={{ color: "#57527a", opacity: 0.08, snakes: 4, cell: 11 }}
          width="reading"
        >
          <div className="flex flex-wrap items-center justify-between gap-4">
            <Label as="p">Investor brief</Label>
            <Button
              variant="secondary"
              size="sm"
              icon={Printer}
              onClick={() => window.print()}
              className="no-print"
            >
              Print or save as PDF
            </Button>
          </div>
          <div className="space-y-6">
            <h1 className="text-5xl md:text-6xl">
              A medical ID for people who can&rsquo;t say who they are
            </h1>
            <Body size="sm" tone="body" className="text-lg leading-relaxed">
              Other companies in this category sell features, and we think none
              of them designs for the wearer who pulls the ID off. We plan to
              charge $29 for the kids' band and $39 for the adult band and to donate one through a clinic
              partner for every band sold. Optional scan alerts would be the
              only ongoing charge. We&rsquo;re still collecting the evidence
              that will show whether this idea holds up.
            </Body>
          </div>
        </Section>

        <Section tone="canvas" size="sm" className="pt-0" width="reading">
          <Callout
            tone="alert"
            title="The financial figures on this page aren&rsquo;t filled in yet"
          >
            The financial model works, but its inputs stay blank until we have
            the numbers. We haven&rsquo;t estimated anything from a comparable
            company or inferred it from the deck. Where a figure is missing,
            the page shows a marker in its place.
          </Callout>
        </Section>

        <Section
          id="position"
          tone="panel"
          ascii
          asciiProps={{
            color: "#57527a",
            opacity: 0.06,
            snakes: 2,
            cell: 11,
            snakeOpacity: 0.4,
          }}
        >
          <SectionHeader
            label="Position"
            title="Where the company stands today"
          />
          <div className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
            <Stat
              label="Cash on hand"
              value={money(f.cashOnHand)}
              note={f.asOf ? `As of ${f.asOf}` : "Date not supplied"}
            />
            <Stat
              label="Monthly burn"
              value={money(model.monthlyBurn)}
              note="Recurring bills only, before one-off project spend."
            />
            <Stat
              label="Runway"
              value={runway}
              note="Cash divided by recurring burn."
            />
            <Stat
              label="Margin per band"
              value={margin ? `${margin.marginPct}%` : null}
              note="Kids' band price less landed cost. Needs two supplier quotes."
            />
          </div>
        </Section>

        <Section
          id="scenarios"
          ascii
          asciiProps={{
            color: "#57527a",
            opacity: 0.06,
            snakes: 2,
            cell: 11,
            snakeOpacity: 0.4,
          }}
        >
          <SectionHeader
            label="Scenarios"
            title="The plan under three scenarios"
            lead="The base case is the plan as written. The other two raise the monthly costs and cut the money coming in. We suggest reading the downside first."
          />
          <ScenarioTable rows={scenarios} />
        </Section>

        <Section id="plan" tone="panel">
          <SectionHeader
            label="24-month rolling plan"
            title="Cash by month"
            lead="The plan follows the roadmap. We test the mold and the NFC read first, then run the pilot, and launch after that."
          />
          <Card padding="md">
            <RunwayChart model={model} />
          </Card>
        </Section>

        <Section
          id="unit-economics"
          ascii
          asciiProps={{
            color: "#57527a",
            opacity: 0.06,
            snakes: 2,
            cell: 11,
            snakeOpacity: 0.4,
          }}
        >
          <SectionHeader
            label="Unit economics"
            title="Margin at each price and the monthly sales that cover burn"
            lead="We won't know the landed cost until the supplier quotes come back."
          />
          <Economics
            landedCogs={f.unitEconomics.landedCogs}
            burn={model.monthlyBurn}
          />
        </Section>

        <Section id="roadmap" tone="panel">
          <SectionHeader
            label="Roadmap"
            title="The three stages in the deck"
          />
          <RoadmapView />
        </Section>

        <Section id="bills">
          <SectionHeader
            label="Monthly bills"
            title="Recurring costs each month"
          />
          <DataTable
            caption="Recurring monthly costs"
            columns={billColumns}
            rows={[
              ...f.monthlyBills,
              {
                key: "total",
                label: "Total monthly burn",
                amount: model.monthlyBurn,
              },
            ]}
            rowKey={(b) => b.key}
          />
          <div className="space-y-4">
            <Label as="p" tone="mark">
              Planned one-off spend
            </Label>
            <DataTable
              caption="Planned one-off spend"
              columns={spendColumns}
              rows={f.plannedSpend}
              rowKey={(p) => p.label}
            />
          </div>
        </Section>

        <Section id="evidence" tone="panel">
          <SectionHeader
            label="Evidence ladder"
            title={`${ladderDone} of ${LADDER.length} steps are done`}
            lead="The list shows what is done and what Round 1 still has to show. The main thing missing is evidence of demand."
          />
          <div className="flex items-center gap-3">
            <Figure tone="muted">
              {percentOf(ladderDone, LADDER.length)}%
            </Figure>
            <div
              className="h-1.5 flex-1 overflow-hidden rounded-full bg-well"
              aria-hidden="true"
            >
              <div
                className="h-1.5 rounded-full bg-mark"
                style={{ width: `${percentOf(ladderDone, LADDER.length)}%` }}
              />
            </div>
          </div>
          <ul className="grid gap-x-10 gap-y-4 sm:grid-cols-2">
            {LADDER.map((l) => (
              <li key={l.label} className="flex items-start gap-3 text-sm">
                <span
                  aria-hidden="true"
                  className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${l.have ? "bg-mark" : "border border-rule-strong"}`}
                />
                <span className={l.have ? "text-body" : "text-muted"}>
                  {l.label}
                  {!l.have && (
                    <Badge tone="muted" className="ml-2">
                      not yet
                    </Badge>
                  )}
                </span>
              </li>
            ))}
          </ul>
        </Section>
      </main>

      <Footer
        tone="night"
        note="This page is shared by link and isn't indexed by search engines. The figures are management estimates for discussion. They haven't been audited, and they are incomplete where marked. The band only carries information. It does not diagnose, treat or monitor any condition and makes no FDA clearance claim."
      />
    </div>
  );
}
