import { useMemo } from "react";
import { motion } from "framer-motion";
import { AlertTriangle, EyeOff, Printer } from "lucide-react";
import AsciiSkin from "../components/AsciiSkin.jsx";
import RunwayChart from "../components/RunwayChart.jsx";
import SiteNav from "../components/SiteNav.jsx";
import { VIEWPORT, item, reveal, stagger } from "../components/motion.js";
import { FINANCIALS, buildModel, money } from "../data/financials.js";
import { ROADMAP, ROADMAP_STATUS, roadmapProgress } from "../data/roadmap.js";
import {
  breakEvenUnits,
  compareScenarios,
  priceLadder,
  unitMargin,
} from "../lib/scenarios.js";

// The investor brief. It is unlisted, so this page is for people who were sent
// the link. Every figure either comes from src/data/financials.js or is shown as
// missing. Nothing here is estimated.

const SKIN_PROPS = {
  color: "#57527a",
  opacity: 0.08,
  snakes: 2,
  cell: 11,
  snakeOpacity: 0.4,
};

const Reveal = ({ children, className = "" }) => (
  <motion.div
    className={className}
    variants={reveal}
    initial="hidden"
    whileInView="show"
    viewport={VIEWPORT}
  >
    {children}
  </motion.div>
);

/** A figure that has not been supplied. Never renders a zero in its place. */
const Pending = ({ what = "not yet supplied" }) => (
  <span className="inline-block bg-coral/10 px-2 py-0.5 font-sans text-[11px] tracking-widest text-coral-700 uppercase">
    {what}
  </span>
);

const Stat = ({ label, value, sub }) => (
  <div className="space-y-2 border border-bone-200 bg-white p-6">
    <span className="block font-sans text-xs tracking-widest text-ash-600 uppercase">
      {label}
    </span>
    <div className="text-3xl font-light tracking-tight text-ink-900">
      {value ?? <Pending />}
    </div>
    {sub && (
      <p className="font-sans text-xs leading-relaxed text-ash-600">{sub}</p>
    )}
  </div>
);

/** A section with its own field layered behind it, so the grain never sits on text. */
function Band({ id, children, tone = "paper", className = "" }) {
  const bg = tone === "white" ? "bg-white border-y border-bone-200" : "";
  return (
    <section
      id={id}
      className={`relative isolate overflow-hidden px-6 py-20 ${bg} ${className}`}
    >
      <AsciiSkin className="-z-10" {...SKIN_PROPS} />
      <div className="relative mx-auto max-w-4xl space-y-10">{children}</div>
    </section>
  );
}

const Eyebrow = ({ children }) => (
  <h2 className="font-sans text-sm tracking-widest text-ash-600 uppercase">
    {children}
  </h2>
);

// From the deck's validation slide. These are real and already true.
const LADDER = [
  { label: "Rev A 3D model and two-part mold", have: true },
  { label: "NFC read-test rig built", have: true },
  { label: "30+ student interviews, consensus “vital”", have: true },
  { label: "46 health and caregiver groups contacted, 10 replies", have: true },
  { label: "Advisors at UPMC Children’s, Mount Sinai, CMU IDeATe", have: true },
  { label: "Caregiver survey through partner groups", have: false },
  { label: "First silicone pour", have: false },
  { label: "$10 refundable pre-orders", have: false },
  { label: "One clinic give-one pilot", have: false },
  { label: "Responder recognition and time-to-information", have: false },
];

function ScenarioTable({ rows }) {
  return (
    <table className="w-full font-sans text-sm">
      <caption className="sr-only">Runway under three scenarios</caption>
      <thead>
        <tr className="border-b border-bone-200 text-left">
          <th scope="col" className="py-3 font-medium text-ash-600">
            Scenario
          </th>
          <th scope="col" className="py-3 text-right font-medium text-ash-600">
            Monthly burn
          </th>
          <th scope="col" className="py-3 text-right font-medium text-ash-600">
            Runway
          </th>
          <th scope="col" className="py-3 text-right font-medium text-ash-600">
            Cash out in
          </th>
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => (
          <tr key={r.key} className="border-b border-bone-200/70 align-top">
            <td className="py-3">
              <span className="block text-ink-900">{r.name}</span>
              <span className="block text-xs leading-relaxed text-ash-600">
                {r.note}
              </span>
            </td>
            <td className="py-3 text-right text-ink-700">
              {money(r.monthlyBurn) ?? <Pending what="—" />}
            </td>
            <td className="py-3 text-right text-ink-900">
              {r.runwayMonths !== null ? (
                `${r.runwayMonths.toFixed(1)} months`
              ) : (
                <Pending what="—" />
              )}
            </td>
            <td className="py-3 text-right text-ink-700">
              {r.ready ? (
                r.zeroMonth === null ? (
                  "Not within 24 months"
                ) : (
                  `Month ${r.zeroMonth}`
                )
              ) : (
                <Pending what="—" />
              )}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function Economics({ landedCogs, burn }) {
  const { priceCore, pricePremium, priceLimited } = FINANCIALS.unitEconomics;
  const ladder = priceLadder(landedCogs, [
    { name: "Core", price: priceCore },
    { name: "Premium", price: pricePremium },
    { name: "Limited", price: priceLimited },
  ]);
  // A sensitivity grid is not a forecast. It shows how the answer moves if the
  // landed cost turns out to be a given value, so the quotes can be read against it.
  const grid = [12, 18, 24, 30].map((cost) => ({
    cost,
    rows: ladder.map((p) => {
      const m = unitMargin(p.price, cost);
      return {
        name: p.name,
        margin: m?.marginPct ?? null,
        unitsToCover: breakEvenUnits(burn, m?.gross ?? null),
      };
    }),
  }));

  return (
    <div className="space-y-8">
      <table className="w-full font-sans text-sm">
        <caption className="sr-only">
          Margin by price point at the supplied landed cost
        </caption>
        <thead>
          <tr className="border-b border-bone-200 text-left">
            <th scope="col" className="py-3 font-medium text-ash-600">
              Price point
            </th>
            <th
              scope="col"
              className="py-3 text-right font-medium text-ash-600"
            >
              Price
            </th>
            <th
              scope="col"
              className="py-3 text-right font-medium text-ash-600"
            >
              Margin
            </th>
            <th
              scope="col"
              className="py-3 text-right font-medium text-ash-600"
            >
              Bands a month to cover burn
            </th>
          </tr>
        </thead>
        <tbody>
          {ladder.map((p) => {
            const units = breakEvenUnits(burn, p.margin?.gross ?? null);
            return (
              <tr key={p.name} className="border-b border-bone-200/70">
                <td className="py-3 text-ink-900">{p.name}</td>
                <td className="py-3 text-right text-ink-700">
                  {money(p.price)}
                </td>
                <td className="py-3 text-right text-ink-900">
                  {p.margin ? (
                    `${p.margin.marginPct}%`
                  ) : (
                    <Pending what="needs quotes" />
                  )}
                </td>
                <td className="py-3 text-right text-ink-900">
                  {units !== null ? (
                    units.toLocaleString("en-US")
                  ) : (
                    <Pending what="—" />
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      <div className="space-y-3">
        <p className="font-sans text-xs tracking-widest text-ash-600 uppercase">
          Sensitivity, not a forecast
        </p>
        <p className="font-sans text-xs leading-relaxed text-ash-600">
          Each row assumes a landed cost. None of them is the quoted cost. Use
          them to read the supplier quotes against, once they arrive.
        </p>
        <table className="w-full font-sans text-xs">
          <caption className="sr-only">
            Core margin at four landed costs
          </caption>
          <thead>
            <tr className="border-b border-bone-200 text-left">
              <th scope="col" className="py-2 font-medium text-ash-600">
                If landed cost is
              </th>
              <th
                scope="col"
                className="py-2 text-right font-medium text-ash-600"
              >
                Core margin
              </th>
              <th
                scope="col"
                className="py-2 text-right font-medium text-ash-600"
              >
                Premium margin
              </th>
            </tr>
          </thead>
          <tbody>
            {grid.map((g) => (
              <tr key={g.cost} className="border-b border-bone-200/70">
                <td className="py-2 text-ink-700">{money(g.cost)}</td>
                <td className="py-2 text-right text-ink-900">
                  {g.rows[0].margin === null ? "—" : `${g.rows[0].margin}%`}
                </td>
                <td className="py-2 text-right text-ink-900">
                  {g.rows[1].margin === null ? "—" : `${g.rows[1].margin}%`}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function RoadmapView() {
  const progress = roadmapProgress();
  return (
    <div className="space-y-10">
      <div className="space-y-3">
        <div className="flex items-baseline justify-between font-sans text-sm">
          <span className="text-ink-800">
            {progress.done} of {progress.total} roadmap items done
          </span>
          <span className="text-ash-600">{progress.percent}%</span>
        </div>
        <div
          role="progressbar"
          aria-label="Roadmap progress"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={progress.percent}
          className="h-1.5 w-full bg-bone-200"
        >
          <div
            className="h-1.5 bg-gold-800"
            style={{ width: `${progress.percent}%` }}
          />
        </div>
      </div>
      {ROADMAP.map((stage) => (
        <div
          key={stage.stage}
          className="grid gap-6 border-t border-bone-200 pt-6 md:grid-cols-[12rem_1fr]"
        >
          <div className="space-y-2">
            <p className="font-sans text-xs tracking-widest text-gold-800 uppercase">
              Stage {stage.stage}
            </p>
            <h3 className="text-xl font-light text-ink-900">{stage.title}</h3>
            <p className="font-sans text-xs leading-relaxed text-ash-600">
              {stage.summary}
            </p>
          </div>
          <ul className="space-y-2 font-sans text-sm">
            {stage.items.map((i) => {
              const s = ROADMAP_STATUS[i.status];
              return (
                <li
                  key={i.label}
                  className="flex items-baseline justify-between gap-4 border-b border-bone-200/70 pb-2"
                >
                  <span className="text-ink-700">{i.label}</span>
                  <span
                    className={`shrink-0 text-[10px] tracking-widest uppercase ${s.tone === "teal" ? "text-teal-700" : s.tone === "gold" ? "text-gold-800" : "text-ash-600"}`}
                  >
                    {s.label}
                  </span>
                </li>
              );
            })}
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

  return (
    <main className="min-h-screen bg-bone-50 font-serif text-ink-800 selection:bg-gold-600/30">
      <div className="no-print">
        <SiteNav
          right={
            <span className="flex items-center gap-1.5 font-sans text-[10px] tracking-widest text-ash-600 uppercase">
              <EyeOff size={12} /> Unlisted
            </span>
          }
        />
      </div>

      <section className="relative isolate overflow-hidden px-6 pt-32 pb-16">
        <AsciiSkin
          className="-z-10"
          color="#57527a"
          opacity={0.08}
          snakes={4}
          cell={11}
        />
        <div className="relative mx-auto max-w-4xl space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <span className="font-sans text-sm tracking-widest text-ash-600 uppercase">
              Investor brief
            </span>
            <button
              type="button"
              onClick={() => window.print()}
              className="no-print inline-flex items-center gap-2 border border-bone-200 px-3 py-2 font-sans text-xs text-ink-800 hover:bg-bone-100"
            >
              <Printer size={13} /> Print or save as PDF
            </button>
          </div>
          <h1 className="max-w-3xl text-4xl leading-[1.1] font-light tracking-tight text-ink-900 md:text-5xl">
            A medical ID for the people who cannot say who they are.
          </h1>
          <p className="max-w-2xl text-lg leading-relaxed text-ash-600">
            Everyone in this category sells features. Nobody designs for the
            wearer who pulls it off. Thirty dollars a band, one donated through
            a clinic partner for every band sold, and optional scan alerts as
            the only ongoing charge. We are building the evidence that proves or
            kills that claim.
          </p>
        </div>
      </section>

      <section className="relative isolate overflow-hidden px-6 pb-14">
        <AsciiSkin
          className="-z-10"
          color="#57527a"
          opacity={0.08}
          snakes={2}
          cell={11}
        />
        <div className="relative mx-auto max-w-4xl">
          <div className="flex gap-4 border border-coral/40 bg-coral/5 p-6 font-sans">
            <AlertTriangle
              className="mt-0.5 shrink-0 text-coral-700"
              size={18}
            />
            <div className="space-y-2">
              <p className="text-sm font-medium text-ink-900">
                The financial figures on this page are not yet filled in.
              </p>
              <p className="max-w-2xl text-sm leading-relaxed text-ash-600">
                The model below is real and the arithmetic runs, but every input
                is blank until actual numbers are supplied. Nothing here is
                estimated from a comparable company or inferred from the deck.
                Where a figure is missing you will see a marker, not a zero.
              </p>
            </div>
          </div>
        </div>
      </section>

      <Band id="position" tone="white">
        <Reveal>
          <Eyebrow>Position</Eyebrow>
        </Reveal>
        <motion.div
          variants={stagger(0.07)}
          initial="hidden"
          whileInView="show"
          viewport={VIEWPORT}
          className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4"
        >
          <motion.div variants={item}>
            <Stat
              label="Cash on hand"
              value={money(f.cashOnHand)}
              sub={f.asOf ? `As of ${f.asOf}` : "Date not supplied"}
            />
          </motion.div>
          <motion.div variants={item}>
            <Stat
              label="Monthly burn"
              value={money(model.monthlyBurn)}
              sub="Recurring bills only, before one-off project spend"
            />
          </motion.div>
          <motion.div variants={item}>
            <Stat
              label="Runway"
              value={runway}
              sub="Cash divided by recurring burn"
            />
          </motion.div>
          <motion.div variants={item}>
            <Stat
              label="Margin per band"
              value={margin ? `${margin.marginPct}%` : null}
              sub="Core price less landed cost. Needs two supplier quotes."
            />
          </motion.div>
        </motion.div>
      </Band>

      <Band id="scenarios">
        <Reveal>
          <Eyebrow>Scenarios</Eyebrow>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-ash-600">
            The same plan under three stresses. Real companies miss on burn
            drift and late inflows far more often than on the headline plan, so
            the downside is the one to read.
          </p>
        </Reveal>
        <Reveal>
          <ScenarioTable rows={scenarios} />
        </Reveal>
      </Band>

      <Band id="plan">
        <Reveal>
          <Eyebrow>24-month rolling plan</Eyebrow>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-ash-600">
            Cash, month by month, across the three stages in the roadmap: prove
            the mold and the read, run the pilot, then launch.
          </p>
        </Reveal>
        <Reveal>
          <RunwayChart model={model} />
        </Reveal>
      </Band>

      <Band id="unit-economics" tone="white">
        <Reveal>
          <Eyebrow>Unit economics</Eyebrow>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-ash-600">
            Margin at each price point, and the number of bands a month that
            covers recurring burn. The landed cost is the one number the
            supplier quotes will settle.
          </p>
        </Reveal>
        <Reveal>
          <Economics
            landedCogs={f.unitEconomics.landedCogs}
            burn={model.monthlyBurn}
          />
        </Reveal>
      </Band>

      <Band id="roadmap">
        <Reveal>
          <Eyebrow>Roadmap</Eyebrow>
        </Reveal>
        <Reveal>
          <RoadmapView />
        </Reveal>
      </Band>

      <Band id="bills" tone="white">
        <Reveal>
          <Eyebrow>The bills</Eyebrow>
        </Reveal>
        <Reveal>
          <table className="w-full font-sans text-sm">
            <caption className="sr-only">Recurring monthly costs</caption>
            <thead>
              <tr className="border-b border-bone-200 text-left">
                <th scope="col" className="py-3 font-medium text-ash-600">
                  Line
                </th>
                <th
                  scope="col"
                  className="py-3 text-right font-medium text-ash-600"
                >
                  Monthly
                </th>
              </tr>
            </thead>
            <tbody>
              {f.monthlyBills.map((b) => (
                <tr key={b.key} className="border-b border-bone-200/70">
                  <td className="py-3 text-ink-700">
                    {b.label}
                    {b.note && (
                      <span className="block text-xs text-ash-600">
                        {b.note}
                      </span>
                    )}
                  </td>
                  <td className="py-3 text-right">
                    {money(b.amount) ?? <Pending what="—" />}
                  </td>
                </tr>
              ))}
              <tr>
                <td className="py-3 font-medium text-ink-900">
                  Total monthly burn
                </td>
                <td className="py-3 text-right font-medium text-ink-900">
                  {money(model.monthlyBurn) ?? <Pending />}
                </td>
              </tr>
            </tbody>
          </table>
        </Reveal>
        <Reveal>
          <h3 className="font-sans text-sm tracking-widest text-ash-600 uppercase">
            Planned one-off spend
          </h3>
          <ul className="mt-5 space-y-3 font-sans text-sm">
            {f.plannedSpend.map((p) => (
              <li
                key={p.label}
                className="flex items-baseline justify-between gap-6 border-b border-bone-200/70 pb-3"
              >
                <span className="text-ink-700">
                  <span className="mr-2 text-[10px] tracking-widest text-gold-800 uppercase">
                    {p.stage}
                  </span>
                  {p.label}
                </span>
                <span className="shrink-0 text-ash-600">
                  {money(p.amount) ?? <Pending what="—" />}
                </span>
              </li>
            ))}
          </ul>
        </Reveal>
      </Band>

      <Band id="evidence">
        <Reveal>
          <Eyebrow>Evidence ladder</Eyebrow>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-ash-600">
            What is true today, and what Round 1 has to show. The gap is demand
            evidence, and we would rather name it than dress it.
          </p>
        </Reveal>
        <motion.ul
          variants={stagger(0.05)}
          initial="hidden"
          whileInView="show"
          viewport={VIEWPORT}
          className="grid gap-x-10 gap-y-3 font-sans text-sm sm:grid-cols-2"
        >
          {LADDER.map((l) => (
            <motion.li key={l.label} variants={item} className="flex gap-3">
              <span
                className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${l.have ? "bg-gold-800" : "border border-ash-400"}`}
              />
              <span className={l.have ? "text-ink-700" : "text-ash-600"}>
                {l.label}
                {!l.have && (
                  <span className="ml-2 text-[10px] tracking-widest text-ash-600 uppercase">
                    not yet
                  </span>
                )}
              </span>
            </motion.li>
          ))}
        </motion.ul>
      </Band>

      <footer className="relative isolate overflow-hidden bg-ink-900 px-6 py-12 text-center font-sans">
        <AsciiSkin
          className="-z-10"
          color="#ffc940"
          opacity={0.1}
          snakeOpacity={0.4}
          snakes={2}
          cell={10}
          tone="dark"
        />
        <div className="relative space-y-4">
          <p className="text-xs tracking-widest text-gold-600 uppercase">
            Vivida — Investor brief
          </p>
          <p className="mx-auto max-w-lg text-[10px] leading-relaxed text-ash-400">
            This page is shared by link and is not indexed. Figures are
            management estimates for discussion, not audited accounts, and are
            incomplete where marked. Vivida is a passive information carrier; it
            does not diagnose, treat or monitor any condition and makes no FDA
            clearance claim.
          </p>
        </div>
      </footer>
    </main>
  );
}
