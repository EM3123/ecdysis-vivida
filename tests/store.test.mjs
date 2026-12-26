import { test } from "node:test";
import assert from "node:assert/strict";
import { GET } from "../api/shed-day.js";
import { checkoutHref, isStoreOpen, IS_PREVIEW, orderTotal, STORE } from "../src/data/store.js";
import { daysIn, googleHref, nextDate, shedDayIcs } from "../src/lib/shedDay.js";

const link = (n) => `https://buy.stripe.com/${n}`;
const OPEN = {
  open: true,
  prices: { kid: 29, adult: 39 },
  checkout: { kid: link("a"), adult: link("b"), "kid+adult": link("c"), "adult+adult": link("d") },
  refundEmail: "help@example.com",
  refundTerms: "Send it back within 30 days.",
};
const PAIR = [{ size: "kid", design: "coral" }, { size: "adult", design: "boa" }];

test("the store ships closed, with nothing to pay through", () => {
  assert.equal(isStoreOpen(), false);
  assert.equal(IS_PREVIEW, false);
  assert.equal(checkoutHref(PAIR), null);
  assert.ok(Object.values(STORE.checkout).every((u) => u === null));
});

test("the store opens only when every part is filled in", () => {
  assert.equal(isStoreOpen(OPEN), true);
  for (const gap of [
    { open: false },
    { refundEmail: null },
    { refundTerms: null },
    { prices: { kid: 29, adult: null } },
    { checkout: { ...OPEN.checkout, "adult+adult": null } },
    { checkout: { ...OPEN.checkout, kid: "http://buy.stripe.com/a" } },
  ])
    assert.equal(isStoreOpen({ ...OPEN, ...gap }), false, JSON.stringify(gap));
});

test("a pair adds up, goes to the pair's link and carries only the designs", () => {
  assert.equal(orderTotal(PAIR, OPEN), 68);
  assert.equal(
    checkoutHref(PAIR, OPEN),
    `${link("c")}?client_reference_id=vivida_kid-coral_adult-boa`,
  );
});

test("Shed day lands on the next time the day comes round", () => {
  const now = new Date(2026, 11, 26);
  assert.equal(nextDate(12, 27, now), "20261227");
  assert.equal(nextDate(12, 26, now), "20271226");
  assert.equal(nextDate(3, 14, now), "20270314");
  assert.equal(daysIn(2), 28);
  assert.ok(googleHref(12, 31, now).includes("20261231%2F20270101"));
});

test("the calendar file repeats yearly and keeps its lines short", () => {
  const ics = shedDayIcs(12, 31, new Date(2026, 11, 26));
  for (const line of ["DTSTART;VALUE=DATE:20261231", "DTEND;VALUE=DATE:20270101", "RRULE:FREQ=YEARLY", "TRIGGER:PT9H"])
    assert.ok(ics.includes(`${line}\r\n`), line);
  assert.ok(ics.split("\r\n").every((l) => Buffer.byteLength(l) <= 75));
});

test("the calendar address takes a real day and refuses the rest", async () => {
  const get = (q) => GET(new Request(`https://vivida.test/api/shed-day${q}`));
  const ok = get("?month=3&day=14");
  assert.equal(ok.status, 200);
  assert.match(ok.headers.get("content-type"), /^text\/calendar/);
  for (const q of ["", "?month=2&day=29", "?month=13&day=1", "?month=3&day=1.5", "?month=x&day=%0d%0a"])
    assert.equal(get(q).status, 400, q);
});
