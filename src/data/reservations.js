// The refundable-deposit reservation path.
//
// Same rule as waitlist.js and financials.js: nothing is invented. Every value
// below is null until Edmund supplies it, and the page renders a visibly
// disabled state rather than a button that goes nowhere. A reserve button that
// cannot take a payment is worse than no button, because the person thinks they
// have secured a place.
//
// HOW PAYMENT WORKS
// The button sends the visitor to a Stripe-hosted Payment Link. Card details are
// entered on Stripe's page and never touch this site, so there is no payment
// code, no secret key, and nothing here that can leak one.
//
// TO TURN IT ON (about ten minutes)
//   1. In the Stripe dashboard: Product catalogue -> Payment links -> Create.
//      One-time price in USD for the deposit amount. Name it e.g.
//      "Vivida reservation deposit (refundable)". In the description paste the
//      refund terms from REFUND_TERMS below, word for word.
//   2. Under "After payment", send people to https://<your-site>/consumer#reserved
//   3. Paste the link into `checkoutUrl`, set `depositUsd`, and set `refundEmail`
//      to an address you will really answer.
//   4. Only set `reservationCap` and `shipWindow` if you have committed to them
//      with a supplier. Leave them null and the page simply omits them.
//
// The page picks up the colourway the visitor chose and passes it to Stripe as
// client_reference_id, so each deposit arrives tagged with a species — which is
// the demand-by-colourway signal the waitlist was meant to give you.
// No email address or other personal data is ever put in the URL.

export const RESERVATION = {
  // Stripe Payment Link, e.g. "https://buy.stripe.com/xxxxxxxx". REQUIRED.
  checkoutUrl: null,

  // Whole US dollars. REQUIRED. The page shows this number; Stripe charges the
  // price on the Payment Link. They must match, and nothing checks that for you.
  depositUsd: null,

  // The planned price of one band, in whole US dollars. REQUIRED, because a
  // deposit with no price beside it is not evidence of what anyone will pay.
  // Set by Edmund on 2026-10-23.
  unitPriceUsd: 29,

  // Where refund requests go. REQUIRED. Terms promise a reply to it.
  refundEmail: null,

  // How many reservations you are taking. Optional. Leave null if undecided.
  reservationCap: null,

  // Honest shipping window, e.g. "spring 2027". Optional. Leave null if unknown.
  shipWindow: null,
};

// The refund promise. This is the contract the visitor reads before paying and
// the text that belongs in the Stripe Payment Link description. Edit only if
// you are prepared to honour every word of it.
export const REFUND_TERMS = [
  "Your deposit is fully refundable any time before your band ships, and you don't need to give a reason.",
  RESERVATION.refundEmail
    ? `Email ${RESERVATION.refundEmail} and we'll issue the refund within one business day, back to the original card.`
    : "Once you ask for a refund, we issue it within one business day, back to the original card.",
  "If the project does not reach production, every deposit is refunded automatically and we say so publicly.",
  "The deposit reserves a place in the first run. It is not a purchase, and it is not the final price.",
];

export const isReservationLive = () =>
  typeof RESERVATION.checkoutUrl === "string" &&
  RESERVATION.checkoutUrl.startsWith("https://") &&
  Number.isFinite(RESERVATION.depositUsd) &&
  RESERVATION.depositUsd > 0 &&
  Number.isFinite(RESERVATION.unitPriceUsd) &&
  RESERVATION.unitPriceUsd > RESERVATION.depositUsd &&
  typeof RESERVATION.refundEmail === "string" &&
  RESERVATION.refundEmail.includes("@");

// Stripe accepts letters, digits, dashes and underscores here.
export const checkoutHref = (speciesKey) => {
  if (!isReservationLive()) return null;
  const url = new URL(RESERVATION.checkoutUrl);
  url.searchParams.set("client_reference_id", `vivida_${speciesKey}`);
  return url.toString();
};
