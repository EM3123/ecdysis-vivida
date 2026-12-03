// Scenarios and unit economics for the investor brief.
//
// These functions take an inputs object shaped like FINANCIALS in
// src/data/financials.js and return what that inputs object implies. They never
// read the real figures directly, so the same code runs on the real inputs,
// on the test fixtures in tests/, and on whatever a founder types next.
//
// A scenario stresses the plan on three levers that real companies miss on:
// burn drifts above plan, inflows arrive late or smaller, and the launch spend
// moves right. The base case changes nothing.

import { buildModel } from "../data/financials.js";

export const SCENARIOS = [
  {
    key: "base",
    name: "Base",
    burnMultiplier: 1,
    inflowHaircut: 0,
    spendDelayMonths: 0,
    note: "The plan as written.",
  },
  {
    key: "downside",
    name: "Downside",
    burnMultiplier: 1.25,
    inflowHaircut: 0.5,
    spendDelayMonths: 0,
    note: "Recurring costs run 25% over, and only half the grant or deposit money arrives.",
  },
  {
    key: "stress",
    name: "Stress",
    burnMultiplier: 1.5,
    inflowHaircut: 1,
    spendDelayMonths: 2,
    note: "Costs run 50% over, no inflows arrive, and the launch slips two months.",
  },
];

const round2 = (n) => Math.round(n * 100) / 100;

/** A copy of the inputs with one scenario applied. The original is never mutated. */
export function applyScenario(inputs, scenario) {
  const bills = inputs.monthlyBills.map((b) => ({
    ...b,
    amount:
      typeof b.amount === "number"
        ? round2(b.amount * scenario.burnMultiplier)
        : b.amount,
  }));
  const inflows = inputs.inflows.map((i) => ({
    ...i,
    amount:
      typeof i.amount === "number"
        ? round2(i.amount * (1 - scenario.inflowHaircut))
        : i.amount,
  }));
  const plannedSpend = inputs.plannedSpend.map((p) => ({
    ...p,
    month:
      typeof p.month === "number"
        ? p.month + scenario.spendDelayMonths
        : p.month,
  }));
  return { ...inputs, monthlyBills: bills, inflows, plannedSpend };
}

/** Run one scenario through the same model the investor page uses. */
export function runScenario(inputs, scenario, horizon = 24) {
  return buildModel(applyScenario(inputs, scenario), horizon);
}

/** Every scenario side by side, in the order they are declared. */
export function compareScenarios(inputs, scenarios = SCENARIOS, horizon = 24) {
  return scenarios.map((s) => {
    const model = runScenario(inputs, s, horizon);
    return {
      key: s.key,
      name: s.name,
      note: s.note,
      ready: model.ready,
      gaps: model.gaps,
      monthlyBurn: model.monthlyBurn,
      runwayMonths: model.ready ? round2(model.runwayMonths) : null,
      zeroMonth: model.zeroMonth,
    };
  });
}

/**
 * Gross profit per unit, and its margin. Null until the landed cost is known,
 * because a margin computed against a guessed cost is a number nobody should
 * put in front of an investor.
 */
export function unitMargin(price, landedCogs) {
  if (typeof price !== "number" || typeof landedCogs !== "number") return null;
  if (price <= 0) return null;
  const gross = price - landedCogs;
  return {
    price,
    landedCogs,
    gross: round2(gross),
    marginPct: round2((gross / price) * 100),
  };
}

/**
 * Units a month needed to cover recurring burn at a given gross profit per unit.
 * Rounds up, because a fractional band is not a sale.
 */
export function breakEvenUnits(monthlyBurn, grossPerUnit) {
  if (typeof monthlyBurn !== "number" || typeof grossPerUnit !== "number")
    return null;
  if (monthlyBurn <= 0) return 0;
  if (grossPerUnit <= 0) return null;
  return Math.ceil(monthlyBurn / grossPerUnit);
}

/**
 * The price points from the deck, each with its margin at a given landed cost.
 * The order matches the deck: core, premium, limited.
 */
export function priceLadder(landedCogs, prices) {
  return prices.map((p) => ({ ...p, margin: unitMargin(p.price, landedCogs) }));
}
