// The store: what is for sale, for how much, and whether it is open.
//
// The store is CLOSED. While it is, /store shows no order form, no pair offer
// and no way to pay. Vercel preview builds show the open version so it can be
// checked, with a notice on it and a pay button that does nothing.
//
// TO OPEN IT
//   1. Finish a regulatory review and have bands to ship. Read the open version of
//      src/pages/Store.jsx and check that every sentence is true by then.
//   2. In Stripe, make one Payment Link for each entry in `checkout`. A link can
//      hold two products, so "kid+adult" is one link with both bands on it.
//      Turn on address collection and set the price there. Nothing checks that
//      Stripe's price matches the one below.
//   3. Fill in `checkout`, `refundEmail` and `refundTerms`, then set `open` to true.
//
// Card details are typed on Stripe's page and never touch this site. The name a
// visitor types is not put in the link.

import { RESERVATION } from "./reservations.js";

export const STORE = {
  open: false,
  // Whole US dollars, set by Edmund. Planned until the store opens.
  prices: { kid: RESERVATION.unitPriceUsd, adult: 39 },
  checkout: {
    kid: null,
    adult: null,
    "kid+adult": null,
    "adult+adult": null,
  },
  refundEmail: null,
  // One sentence, shown beside the pay button. REQUIRED.
  refundTerms: null,
};

export const isStoreOpen = (store = STORE) =>
  store.open === true &&
  Object.values(store.prices).every((p) => Number.isFinite(p) && p > 0) &&
  Object.values(store.checkout).every(
    (u) => typeof u === "string" && u.startsWith("https://"),
  ) &&
  typeof store.refundEmail === "string" &&
  store.refundEmail.includes("@") &&
  typeof store.refundTerms === "string" &&
  store.refundTerms.length > 0;

// Set by vite.config.js, and only true on a preview build.
export const IS_PREVIEW =
  typeof __STORE_PREVIEW__ !== "undefined" && __STORE_PREVIEW__ === true;

/** Whether to show the order form, the pair offer and the total. */
export const showsSelling = () => isStoreOpen() || IS_PREVIEW;

/** An order is one band, or two: [{ size: "kid", design: "coral" }, ...]. */
export const orderTotal = (order, store = STORE) =>
  order.reduce((sum, b) => sum + store.prices[b.size], 0);

/** Where the pay button goes, or null while the store is closed. */
export function checkoutHref(order, store = STORE) {
  if (!isStoreOpen(store)) return null;
  const url = new URL(store.checkout[order.map((b) => b.size).join("+")]);
  url.searchParams.set(
    "client_reference_id",
    ["vivida", ...order.map((b) => `${b.size}-${b.design}`)].join("_"),
  );
  return url.toString();
}
