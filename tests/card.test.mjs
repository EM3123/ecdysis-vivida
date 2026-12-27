import { test } from "node:test";
import assert from "node:assert/strict";
import { CARD_FIELDS, cardHash, cardLink, cardProblems, emptyCard, normalizeCard, readCard, sameCard, showPhone } from "../src/lib/card.js";
import { linkReport } from "../src/lib/ndef.js";

const sam = {
  ...emptyCard(),
  name: "Sam",
  contact: "Mom",
  phone: "(412) 555-0142",
  notes: "Hears you, won’t answer. Likes trains.",
  allergies: "Penicillin",
  born: "2020",
};

test("the link on a chip never changes shape, because written bands can't be recalled", () => {
  assert.equal(
    cardLink(sam),
    "https://ecdysis-vivida.vercel.app/c#name=Sam&call=Mom&phone=4125550142&help=Hears+you,+won't+answer.+Likes+trains.&allergies=Penicillin&born=2020",
  );
});

test("everything typed comes back from the link", () => {
  const odd = {
    name: "Zoë & José #2",
    contact: "Mum + Dad = us",
    phone: "+44 20 7946 0958",
    contact2: "東京のおばあちゃん",
    phone2: "412.555.0143",
    notes: "100% fine? Say \"hi\"; wait/listen 🚂",
    allergies: "<b>nuts</b>",
    conditions: "a=b&name=Eve",
    medications: "50%20",
    born: "2019",
  };
  assert.deepEqual(readCard(cardLink(odd)), normalizeCard(odd));
  assert.equal(readCard(cardLink(odd)).name, "Zoë & José #2");
  assert.ok(sameCard(odd, readCard(cardLink(odd))));
  assert.ok(!sameCard(sam, odd));
});

test("a browser or an app that tidies the address doesn't change the card", () => {
  const link = cardLink({ ...sam, name: "Zoë O'Neil (Jr)", notes: 'Say "hi" <3' });
  assert.deepEqual(readCard(new URL(link).href), readCard(link));
  assert.deepEqual(readCard(link.replaceAll("'", "%27").replaceAll("(", "%28").replaceAll("+", "%20")), readCard(link));
});

test("a link with no card in it gives nothing", () => {
  for (const s of ["", "#", "#main", "#name=", "#constructor=x&__proto__=y", "https://ecdysis-vivida.vercel.app/c", null, undefined])
    assert.equal(readCard(s), null, String(s));
});

test("a damaged or hostile link can't break the reader", () => {
  assert.equal(readCard("#name=S%ZZam").name, "S%ZZam");
  assert.equal(readCard("#name=Sam&name=Eve").name, "Sam");
  assert.equal(readCard("#name=%E2%80%AEmaS%00%0A").name, "maS");
  assert.equal(readCard(`#name=${"x".repeat(9999)}`).name.length, 40);
  assert.equal(readCard("#phone=javascript:alert(1)").phone, "1");
  assert.equal(readCard("#name=%F0%9F%9A%82").name, "🚂");
  assert.doesNotThrow(() => cardLink({ ...sam, notes: "cut \ud83d" }));
});

test("a card needs a name, a person and a number that could be dialled", () => {
  assert.deepEqual(Object.keys(cardProblems(emptyCard())), ["name", "contact", "phone"]);
  assert.deepEqual(cardProblems(sam), {});
  for (const phone of ["call me", "555", "12345678901234567", "412-555-0142 x9"])
    assert.ok(cardProblems({ ...sam, phone }).phone, phone);
  assert.ok(cardProblems({ ...sam, contact2: "Dad" }).phone2);
  assert.ok(cardProblems({ ...sam, born: "20" }).born);
  assert.ok(cardProblems({ ...sam, born: "2031" }, 2026).born);
});

test("US numbers are shown the way people write them, others are left alone", () => {
  assert.equal(showPhone("4125550142"), "(412) 555-0142");
  assert.equal(showPhone("+14125550142"), "(412) 555-0142");
  assert.equal(showPhone("+442079460958"), "+442079460958");
});

test("every field has its own key, and a full ordinary card fits on the chip", () => {
  assert.equal(new Set(CARD_FIELDS.map((f) => f.key)).size, CARD_FIELDS.length);
  const full = {
    ...sam,
    name: "Samantha Rodriguez",
    contact2: "Grandma",
    phone2: "412 555 0143",
    notes: "Hears you, won't answer. Hates loud noise and being touched. Likes trains. Will follow you if you show a train.",
    conditions: "Autism, epilepsy",
    medications: "Keppra 250 mg, twice a day",
    allergies: "Penicillin, peanuts",
  };
  assert.ok(linkReport(cardLink(full)).fits, `${linkReport(cardLink(full)).bytes} bytes`);
  assert.equal(cardHash(emptyCard()), "");
});
