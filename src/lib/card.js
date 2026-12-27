// The emergency card: what a family writes, how it travels on the chip, and how
// it is read back. Pure functions, so the rules are tested.
//
// The chip holds one web link, because a link is the only kind of tag an iPhone
// opens without an app. The whole card is in the part of the link after the #,
// which browsers never send to a server, so nobody at Vivida sees it. The names
// of the fields are plain words so that a person can still read the link if the
// page behind it doesn't load.
//
// A band that has been written can't be recalled. Never rename a `key`, and
// keep CARD_PATH working for good. New fields are fine.

import { SITE_ORIGIN } from "./pageMeta.js";

export const CARD_PATH = "/c";

// In the order they are written on the chip: who, then who to call, then the rest.
export const CARD_FIELDS = [
  { id: "name", key: "name", label: "Name", required: true, max: 40 },
  { id: "contact", key: "call", label: "Who to call", required: true, max: 40 },
  { id: "phone", key: "phone", label: "Phone", required: true, max: 20 },
  { id: "contact2", key: "or", label: "Second person to call", max: 40 },
  { id: "phone2", key: "orphone", label: "Second phone", max: 20 },
  { id: "notes", key: "help", label: "What helps", max: 120 },
  { id: "allergies", key: "allergies", label: "Allergic to", max: 80 },
  { id: "conditions", key: "has", label: "Has", max: 80 },
  { id: "medications", key: "takes", label: "Takes", max: 80 },
  { id: "born", key: "born", label: "Born in", max: 4 },
];

const PHONES = new Set(["phone", "phone2"]);

/** An empty card, with every field present so the form is always controlled. */
export const emptyCard = () => Object.fromEntries(CARD_FIELDS.map((f) => [f.id, ""]));

// Control characters, half an emoji, and the invisible marks that make text run
// backwards. A link can come from anyone, so none of them get through.
const UNSAFE = /[\p{Cs}\u200e\u200f\u202a-\u202e\u2066-\u2069\ufeff]/gu;

/** Digits, with a + in front if there was one. */
export function dialable(phone) {
  const digits = phone.replace(/[^0-9]/g, "");
  return phone.trim().startsWith("+") && digits ? `+${digits}` : digits;
}

/** A US number the way people write it. Anything else is left as it is. */
export function showPhone(phone) {
  const us = /^(?:\+?1)?([2-9]\d{2})(\d{3})(\d{4})$/.exec(phone);
  return us ? `(${us[1]}) ${us[2]}-${us[3]}` : phone;
}

/** Clean every field and cut it to its limit. Phones become digits only. */
export function normalizeCard(card) {
  const out = emptyCard();
  for (const f of CARD_FIELDS) {
    const raw = typeof card?.[f.id] === "string" ? card[f.id] : "";
    // Phones type curly quotes, and each one takes nine bytes of the chip.
    const text = raw.replace(/[\p{Cc}\s]+/gu, " ").replace(UNSAFE, "").replace(/[‘’]/g, "'").replace(/[“”]/g, '"').trim();
    out[f.id] = PHONES.has(f.id) ? dialable(text).slice(0, f.max) : [...text].slice(0, f.max).join("").trim();
  }
  return out;
}

const PHONE_TYPED = /^[+0-9 ().-]*$/;

/** What has to be fixed before the card can be written, as { field: message }. */
export function cardProblems(card, year = new Date().getFullYear()) {
  const c = normalizeCard(card);
  const problems = {};
  if (!c.name) problems.name = "Add a name. A first name is enough.";
  if (!c.contact) problems.contact = "Add who to call, like Mom.";
  for (const id of PHONES) {
    const typed = card[id] ?? "";
    if (!typed.trim()) continue;
    const digits = c[id].replace("+", "").length;
    if (!PHONE_TYPED.test(typed) || digits < 7 || digits > 15) problems[id] = "That phone number looks wrong. Check it.";
  }
  if (!c.phone && !problems.phone) problems.phone = "Add a phone number.";
  if (c.contact2 && !c.phone2 && !problems.phone2) problems.phone2 = `Add a number for ${c.contact2}.`;
  if (c.born && !(/^\d{4}$/.test(c.born) && c.born >= 1900 && c.born <= year)) problems.born = "Use the year only, like 2019.";
  return problems;
}

// Characters a link can carry after the # as they are. A space is written as +.
// This keeps the link short and lets a person read it.
const PLAIN = { "%20": "+", "%2C": ",", "%3A": ":", "%3B": ";", "%2F": "/", "%3F": "?", "%40": "@" };
const encode = (text) => encodeURIComponent(text).replace(/%(?:20|2C|3A|3B|2F|3F|40)/g, (m) => PLAIN[m]);

function decode(text) {
  try {
    return decodeURIComponent(text.replaceAll("+", " "));
  } catch {
    return text.replaceAll("+", " "); // Damaged, but better shown than lost.
  }
}

/** The part of the link after the #. Empty fields are left out. */
export function cardHash(card) {
  const c = normalizeCard(card);
  return CARD_FIELDS.filter((f) => c[f.id]).map((f) => `${f.key}=${encode(c[f.id])}`).join("&");
}

/** The link that goes on the chip. */
export const cardLink = (card) => `${SITE_ORIGIN}${CARD_PATH}#${cardHash(card)}`;

/** The card in a link or in the part after its #, or null if there isn't one. */
export function readCard(link) {
  const text = String(link ?? "");
  const pairs = text.slice(text.indexOf("#") + 1).split("&");
  const found = {};
  for (const pair of pairs) {
    const at = pair.indexOf("=");
    const field = at > 0 && CARD_FIELDS.find((f) => f.key === pair.slice(0, at));
    if (field && !(field.id in found)) found[field.id] = decode(pair.slice(at + 1));
  }
  const card = normalizeCard(found);
  return Object.values(card).some(Boolean) ? card : null;
}

export const sameCard = (a, b) => Boolean(a && b) && cardHash(a) === cardHash(b);
