import { test } from "node:test";
import assert from "node:assert/strict";
import {
  buildModel,
  FINANCIALS,
  missingInputs,
  money,
} from "../src/data/financials.js";

// The shipped inputs are blank by design. This file checks two things: that the
// model refuses to project against blanks, and that it computes correctly once
// real numbers are typed in. Fixtures here are arithmetic, not Vivida's figures.

test("the shipped model refuses to project, and names what is missing", () => {
  const model = buildModel(FINANCIALS, 24);
  assert.equal(
    model.ready,
    false,
    "a model with blank inputs must not project",
  );
  assert.ok(missingInputs(FINANCIALS).length >= 3, "the gaps are listed");
  assert.equal(model.runwayMonths, null);
});

test("money formats whole dollars and marks missing values as null, never as $0", () => {
  assert.equal(money(59), "$59");
  assert.equal(money(1234.6), "$1,235");
  assert.equal(money(null), null);
  assert.equal(money(undefined), null);
});

const complete = {
  asOf: "2026-12",
  cashOnHand: 60000,
  committed: null,
  monthlyBills: [
    { key: "software", label: "Software", amount: 300 },
    {
      key: "stipends",
      label: "Stipends",
      amount: 0,
      note: "Zero is a valid answer.",
    },
  ],
  plannedSpend: [
    { month: 0, label: "Prototype run", amount: 2000, stage: "Prototype" },
    { month: 3, label: "Wear test", amount: 1500, stage: "Pilot" },
  ],
  inflows: [{ month: 1, label: "Deposits", amount: 1000 }],
  unitEconomics: {
    priceCore: 59,
    pricePremium: 79,
    priceLimited: 89,
    landedCogs: 20,
    marginTargetPct: 60,
  },
  unitsByMonth: [{ month: 2, units: 10 }],
};

test("with complete inputs the model projects, and runway is cash over recurring burn", () => {
  const model = buildModel(complete, 24);
  assert.equal(model.ready, true);
  assert.equal(
    model.monthlyBurn,
    300,
    "a zero bill adds nothing, and is not a gap",
  );
  assert.equal(model.runwayMonths, 200);
  assert.equal(model.months.length, 24);
});

test("one-off spend and inflows land in the month they are scheduled", () => {
  const model = buildModel(complete, 24);
  const m0 = model.months[0];
  const m1 = model.months[1];
  assert.equal(m0.oneOff, 2000);
  assert.equal(m1.inflow, 1000);
  assert.equal(model.months[3].oneOff, 1500);
});

test("gross profit is added only for units sold, at the landed margin", () => {
  const model = buildModel(complete, 24);
  assert.equal(model.grossMargin, 39);
  assert.equal(model.months[2].grossProfit, 390);
  assert.equal(model.months[0].grossProfit, 0);
});

test("the closing cash rolls forward from the opening balance", () => {
  const model = buildModel(complete, 24);
  let cash = complete.cashOnHand;
  for (const m of model.months) {
    assert.equal(m.opening, cash);
    cash = m.closing;
  }
});

test("a model with no recurring burn reports no runway rather than infinity", () => {
  const zero = {
    ...complete,
    monthlyBills: [{ key: "x", label: "x", amount: 0 }],
  };
  const model = buildModel(zero, 24);
  assert.equal(model.ready, false);
  assert.equal(model.runwayMonths, null);
});
