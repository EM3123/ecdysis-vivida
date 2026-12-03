import { test } from "node:test";
import assert from "node:assert/strict";
import {
  applyScenario,
  breakEvenUnits,
  compareScenarios,
  priceLadder,
  SCENARIOS,
  unitMargin,
} from "../src/lib/scenarios.js";

// Test fixtures. These are arithmetic inputs, not Vivida's figures, and they
// never appear on the page. They are chosen so every expected number is easy
// to check by hand.
const fixture = {
  asOf: "2026-12",
  cashOnHand: 120000,
  committed: null,
  monthlyBills: [
    { key: "a", label: "A", amount: 2500 },
    { key: "b", label: "B", amount: 1500 },
  ],
  plannedSpend: [{ month: 2, label: "Mold", amount: 9000, stage: "Prototype" }],
  inflows: [{ month: 1, label: "Grant", amount: 10000 }],
  unitEconomics: {
    priceCore: 59,
    pricePremium: 79,
    priceLimited: 89,
    landedCogs: null,
    marginTargetPct: 60,
  },
  unitsByMonth: [],
};

test("the base scenario changes nothing", () => {
  const base = applyScenario(fixture, SCENARIOS[0]);
  assert.deepEqual(base.monthlyBills, fixture.monthlyBills);
  assert.deepEqual(base.inflows, fixture.inflows);
  assert.deepEqual(base.plannedSpend, fixture.plannedSpend);
});

test("applying a scenario never mutates the original inputs", () => {
  const before = JSON.stringify(fixture);
  for (const s of SCENARIOS) applyScenario(fixture, s);
  assert.equal(JSON.stringify(fixture), before);
});

test("the downside raises burn by 25 percent and halves inflows", () => {
  const down = applyScenario(
    fixture,
    SCENARIOS.find((s) => s.key === "downside"),
  );
  assert.equal(down.monthlyBills[0].amount, 3125);
  assert.equal(down.monthlyBills[1].amount, 1875);
  assert.equal(down.inflows[0].amount, 5000);
});

test("the stress scenario delays launch spend by its stated months", () => {
  const stress = applyScenario(
    fixture,
    SCENARIOS.find((s) => s.key === "stress"),
  );
  assert.equal(stress.plannedSpend[0].month, 4);
});

test("runway is cash divided by recurring burn, per scenario", () => {
  const rows = compareScenarios(fixture);
  const byKey = Object.fromEntries(rows.map((r) => [r.key, r]));
  assert.equal(byKey.base.runwayMonths, 30);
  assert.equal(byKey.downside.runwayMonths, 24);
  assert.equal(byKey.stress.runwayMonths, 20);
});

test("cash-out month is the first month the closing balance goes negative", () => {
  // 120,000 cash, 6,000 burn a month: after 20 months the cash is exactly zero,
  // so the first negative month is index 20.
  const stressBurn = {
    ...fixture,
    monthlyBills: [{ key: "x", label: "x", amount: 6000 }],
    plannedSpend: [],
    inflows: [],
  };
  const [row] = compareScenarios(stressBurn, [SCENARIOS[0]]);
  assert.equal(row.zeroMonth, 20);
});

test("a scenario with no cash-out inside the horizon reports null", () => {
  const rows = compareScenarios(fixture, [SCENARIOS[0]]);
  assert.equal(rows[0].zeroMonth, null);
});

test("missing inputs are reported as not ready, never as a zero", () => {
  const blank = {
    ...fixture,
    cashOnHand: null,
    monthlyBills: fixture.monthlyBills.map((b) => ({ ...b, amount: null })),
  };
  const rows = compareScenarios(blank);
  for (const r of rows) {
    assert.equal(r.ready, false);
    assert.equal(r.runwayMonths, null);
    assert.ok(r.gaps.length > 0);
  }
});

test("unit margin needs both a price and a landed cost", () => {
  assert.equal(unitMargin(59, null), null);
  assert.equal(unitMargin(null, 20), null);
  assert.equal(unitMargin(0, 20), null);
  const m = unitMargin(59, 20);
  assert.equal(m.gross, 39);
  assert.equal(m.marginPct, 66.1);
});

test("break-even rounds up to whole bands", () => {
  assert.equal(breakEvenUnits(1000, 39), 26);
  assert.equal(breakEvenUnits(0, 39), 0, "no burn needs no sales");
  assert.equal(
    breakEvenUnits(1000, 0),
    null,
    "a zero or negative margin never breaks even",
  );
  assert.equal(breakEvenUnits(null, 39), null);
});

test("the price ladder keeps the deck's order and carries margins", () => {
  const ladder = priceLadder(20, [
    { name: "Core", price: 59 },
    { name: "Premium", price: 79 },
    { name: "Limited", price: 89 },
  ]);
  assert.deepEqual(
    ladder.map((p) => p.name),
    ["Core", "Premium", "Limited"],
  );
  assert.equal(ladder[1].margin.gross, 59);
});
