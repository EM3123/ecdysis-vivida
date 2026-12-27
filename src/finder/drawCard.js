// Draws the card a helper sees. /c uses it for the real thing, and /write and
// /how use it to show the same card, so a preview can't differ from what a
// stranger gets. What's on a card can come from anyone, so it only ever goes in
// as text, and the only link made from it is a phone number.
import { cardHash, showPhone } from "../lib/card.js";

function make(tag, className, ...children) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  el.append(...children);
  return el;
}

function callLink(who, phone, className) {
  const a = make("a", className, make("span", "", `Call ${who}`), make("span", "vc-number", showPhone(phone)));
  a.href = `tel:${phone}`;
  return a;
}

export function drawCard(box, card, { page = false } = {}) {
  box.replaceChildren();
  const heading = page ? "h1" : "p";
  if (!card) {
    box.append(
      make(heading, "vc-name", "There’s nothing on me yet."),
      make("p", "vc-help", "This chip hasn’t been filled in, or its link was cut short. If someone needs help, call 911."),
    );
    if (page) {
      const a = make("a", "vc-edit", "Is this your band? Write on it");
      a.href = "/write";
      box.append(a);
    }
    return;
  }

  box.append(make(heading, "vc-name", card.name ? `This is ${card.name}.` : "This person may need help."));
  if (card.notes) box.append(make("p", "vc-help", card.notes));
  if (card.phone) box.append(callLink(card.contact || "for help", card.phone, "vc-call"));
  if (card.phone2) box.append(make("p", "vc-or", "No answer? ", callLink(card.contact2 || "this number", card.phone2, "vc-call2")));

  box.append(make("p", "vc-first", `If ${card.name || "this person"} is hurt or in danger, call 911 first.`));

  const facts = [
    ["Allergic to", card.allergies],
    ["Has", card.conditions],
    ["Takes", card.medications],
    ["Born in", card.born],
  ].filter(([, v]) => v);
  if (facts.length) {
    const list = make("dl", "vc-facts");
    for (const [k, v] of facts) list.append(make("div", "", make("dt", "", k), make("dd", "", v)));
    box.append(list);
  }

  box.append(make("p", "vc-small", "Whoever set up this chip wrote this. Vivida hasn’t checked it."));
  if (page) {
    const a = make("a", "vc-edit", "Is this your band? Change what it says");
    a.href = `/write#${cardHash(card)}`;
    box.append(a);
  }
}
