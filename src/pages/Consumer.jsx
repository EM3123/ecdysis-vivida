import { useState } from "react";
import AsciiSkin from "../components/AsciiSkin.jsx";
import { motion } from "framer-motion";
import { Check, Nfc, QrCode, ShieldCheck, Zap } from "lucide-react";
import Band from "../components/Band.jsx";
import Faq from "../components/Faq.jsx";
import SiteNav from "../components/SiteNav.jsx";
import { SPECIES } from "../components/species.js";
import { WAITLIST_ENDPOINT, isWaitlistLive } from "../data/waitlist.js";
import {
  REFUND_TERMS,
  RESERVATION,
  checkoutHref,
  isReservationLive,
} from "../data/reservations.js";
import { VIEWPORT, item, reveal, stagger } from "../components/motion.js";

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

const FACTS = [
  {
    icon: Zap,
    title: "Nothing to charge, ever",
    body: "No battery, no app, no account, no signal. The tag takes its power from the phone reading it, so it still works in a car park with no bars and after your own phone has died.",
  },
  {
    icon: Nfc,
    title: "A stranger taps it",
    body: "Whoever finds them holds a phone near the band and the information opens. Nothing to install and no account to make, at the one moment nobody has patience for either.",
  },
  {
    icon: QrCode,
    title: "Or points a camera",
    body: "There is a QR code on the inside face, deliberately large. If the tap does not work on their handset, any camera resolves it. We are still measuring the tap across phones, which is exactly why the code is there.",
  },
  {
    icon: ShieldCheck,
    title: "No tracker, no live location",
    body: "The information sits on the band, not on our server. We cannot see where they are and neither can anyone else, because there is nothing to see. Nothing to breach, and nothing of theirs to sell.",
  },
];

export default function Consumer() {
  const [colorway, setColorway] = useState(SPECIES[0].key);
  const [email, setEmail] = useState("");
  const [state, setState] = useState("idle");
  const species = SPECIES.find((s) => s.key === colorway) ?? SPECIES[0];
  const live = isWaitlistLive();
  const reserveLive = isReservationLive();
  const reserveHref = checkoutHref(species.key);
  const justReserved =
    typeof window !== "undefined" && window.location.hash === "#reserved";

  const submit = async (e) => {
    e.preventDefault();
    if (!live || state === "sending") return;
    setState("sending");
    try {
      const res = await fetch(WAITLIST_ENDPOINT, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          email,
          species: species.name,
          source: "consumer-page",
        }),
      });
      setState(res.ok ? "done" : "error");
    } catch {
      setState("error");
    }
  };

  return (
    <div className="min-h-screen bg-bone-50 font-serif text-ink-800 selection:bg-gold-600/30">
      <SiteNav />

      <section className="relative overflow-hidden px-6 pt-32 pb-20">
        <AsciiSkin
          color="#57527a"
          opacity={0.1}
          snakeOpacity={0.45}
          snakes={4}
          cell={11}
        />
        <div className="relative mx-auto grid max-w-4xl items-center gap-12 md:grid-cols-[1fr_auto]">
          <div className="space-y-6">
            <h1 className="text-4xl leading-[1.1] font-light tracking-tight text-ink-900 md:text-5xl">
              A band they'll
              <br />
              <span className="text-coral-700">actually keep on.</span>
            </h1>
            <p className="max-w-lg text-lg leading-relaxed text-ash-600">
              Soft silicone, no metal, nothing to irritate skin that is already
              sensitive to everything. They pick the snake design themselves,
              which is most of why it stays on. If they are ever found without
              you, any phone reads their name, their condition and your number.
            </p>
          </div>
          <motion.div
            key={species.key}
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="mx-auto w-48 md:w-60"
          >
            <Band species={species} />
          </motion.div>
        </div>
      </section>

      <section className="border-y border-bone-200 bg-white px-6 py-20 relative isolate overflow-hidden">
        <AsciiSkin
          className="-z-10"
          color="#57527a"
          opacity={0.1}
          snakeOpacity={0.55}
          snakes={4}
          cell={11}
        />

        <div className="mx-auto max-w-4xl space-y-10">
          <Reveal>
            <h2 className="text-3xl leading-snug font-light text-ink-900">
              Five designs. They pick.
            </h2>
            <p className="mt-4 max-w-xl leading-relaxed text-ash-600">
              This is not decoration. A band a child chose is a band a child
              keeps on, and keeping it on is the entire point. Hand them the
              five and let them decide.
            </p>
          </Reveal>

          <Reveal>
            <div className="flex flex-wrap gap-4 font-sans">
              {SPECIES.map((s) => {
                const on = s.key === colorway;
                return (
                  <button
                    key={s.key}
                    type="button"
                    onClick={() => setColorway(s.key)}
                    aria-pressed={on}
                    className={`flex items-center gap-3 border px-4 py-3 text-sm transition-colors ${
                      on
                        ? "border-gold-600 bg-bone-50 font-medium text-ink-900"
                        : "border-bone-200 text-ash-600 hover:border-ash-400 hover:text-ink-800"
                    }`}
                  >
                    <span
                      className="h-5 w-5 rounded-full border border-bone-200"
                      style={{ backgroundColor: s.color }}
                    />
                    {s.name}
                    {s.accent && (
                      <span className="text-[10px] tracking-widest text-gold-800 uppercase">
                        {s.tag}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </Reveal>

          <Reveal>
            <p className="max-w-xl leading-relaxed text-ash-600">
              {species.note}
            </p>
          </Reveal>
        </div>
      </section>

      <section className="px-6 py-20 relative isolate overflow-hidden">
        <AsciiSkin
          className="-z-10"
          color="#57527a"
          opacity={0.1}
          snakeOpacity={0.55}
          snakes={4}
          cell={11}
        />

        <div className="mx-auto max-w-4xl space-y-10">
          <Reveal>
            <h2 className="text-3xl leading-snug font-light text-ink-900">
              How a stranger reaches you.
            </h2>
          </Reveal>
          <motion.div
            variants={stagger(0.08)}
            initial="hidden"
            whileInView="show"
            viewport={VIEWPORT}
            className="grid gap-8 font-sans sm:grid-cols-2"
          >
            {FACTS.map((f) => (
              <motion.div key={f.title} variants={item} className="space-y-3">
                <f.icon className="text-gold-800" size={22} />
                <h3 className="font-semibold">{f.title}</h3>
                <p className="text-sm leading-relaxed text-ash-600">{f.body}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Refundable reservation. Pays through a Stripe-hosted link; see data/reservations.js. */}
      <section
        id="reserve"
        className="px-6 py-20 relative isolate overflow-hidden"
      >
        <AsciiSkin
          className="-z-10"
          color="#57527a"
          opacity={0.1}
          snakeOpacity={0.55}
          snakes={4}
          cell={11}
        />

        <div className="mx-auto max-w-4xl space-y-10">
          <Reveal>
            <h2 className="text-3xl leading-snug font-light text-ink-900">
              Reserve a place in the first run.
            </h2>
            <p className="mt-4 max-w-xl leading-relaxed text-ash-600">
              A refundable deposit holds your place and shows a manufacturer
              there is real demand before we commit to tooling. It is not a
              purchase.
            </p>
          </Reveal>

          {justReserved && (
            <p
              role="status"
              className="inline-flex items-center gap-2 border border-gold-600/40 bg-white px-5 py-3 font-sans text-sm text-ink-900"
            >
              <Check size={16} className="text-gold-800" /> Thank you. Your
              deposit is in and a receipt is on its way from Stripe. Refund any
              time: {RESERVATION.refundEmail ?? "reply to that receipt"}.
            </p>
          )}

          <div className="grid gap-10 font-sans md:grid-cols-2">
            <div className="space-y-4">
              <h3 className="text-xs font-semibold tracking-widest text-gold-800 uppercase">
                Where it stands today
              </h3>
              <ul className="space-y-3 text-sm leading-relaxed text-ash-600">
                <li>
                  Prototype stage. The moldable steel-core band holds its bend;
                  the production silicone mold is still being modeled.
                </li>
                <li>
                  The QR code on the inside face is the dependable way to read
                  it. The NFC tap is still being validated across phones, and we
                  will tell you plainly if it does not meet the bar.
                </li>
                <li>
                  It carries information you enter. It is not a medical device
                  and does not monitor anything.
                </li>
                {RESERVATION.unitPriceUsd && (
                  <li>
                    Planned price: ${RESERVATION.unitPriceUsd} per band. The
                    deposit is separate and refundable; it does not commit you
                    to buying.
                  </li>
                )}
                {RESERVATION.shipWindow && (
                  <li>
                    Expected shipping: {RESERVATION.shipWindow}. If that moves,
                    we email you instead of going quiet.
                  </li>
                )}
                {RESERVATION.reservationCap && (
                  <li>
                    Taking {RESERVATION.reservationCap} reservations for the
                    first run.
                  </li>
                )}
              </ul>
            </div>

            <div className="space-y-4">
              <h3 className="text-xs font-semibold tracking-widest text-gold-800 uppercase">
                Refund terms
              </h3>
              <ul className="space-y-3 text-sm leading-relaxed text-ash-600">
                {REFUND_TERMS.map((t) => (
                  <li key={t} className="flex gap-2">
                    <Check
                      size={16}
                      className="mt-0.5 shrink-0 text-gold-800"
                    />
                    <span>{t}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="space-y-3 font-sans">
            {reserveLive ? (
              <a
                href={reserveHref}
                className="inline-block bg-ink-900 px-6 py-3.5 text-sm font-medium text-bone-50 transition-opacity hover:opacity-90"
              >
                Reserve {species.name} for ${RESERVATION.depositUsd}
              </a>
            ) : (
              <button
                type="button"
                disabled
                className="cursor-not-allowed bg-ink-900 px-6 py-3.5 text-sm font-medium text-bone-50 opacity-40"
              >
                Reservations open shortly
              </button>
            )}
            <p className="max-w-lg text-xs leading-relaxed text-ash-600">
              {reserveLive
                ? `You pay on Stripe's secure page; your card details never reach this site. Refunds: ${RESERVATION.refundEmail}.`
                : "Not open yet, so nothing here can take a payment. Join the list below and you will hear the moment it is."}
            </p>
          </div>
        </div>
      </section>

      {/* Questions a caregiver asks before they buy. */}
      <section className="px-6 py-20">
        <div className="mx-auto max-w-4xl">
          <Faq />
        </div>
      </section>

      {/* The waitlist. Its conversion rate is the evidence the venture is missing. */}
      <section className="relative overflow-hidden bg-ink-800 px-6 py-24 text-bone-100">
        <AsciiSkin
          color="#ffc940"
          opacity={0.16}
          snakeOpacity={0.5}
          snakes={3}
          cell={11}
          tone="dark"
        />
        <div className="relative mx-auto max-w-2xl space-y-7 text-center">
          <h2 className="text-3xl leading-snug font-light text-white md:text-4xl">
            Tell me when the first run ships.
          </h2>
          <p className="leading-relaxed text-bone-100/70">
            Not ready to put money down? Join the list instead. We are building
            the first run now, and the people on this list hear first — and tell
            us which designs to make more of.
          </p>

          {state === "done" ? (
            <p className="inline-flex items-center gap-2 border border-gold-600/40 bg-black/30 px-5 py-3 font-sans text-sm text-gold-600">
              <Check size={16} /> You're on the list for {species.name}.
            </p>
          ) : (
            <form
              onSubmit={submit}
              className="mx-auto flex max-w-md flex-col gap-3 font-sans sm:flex-row"
            >
              <label className="sr-only" htmlFor="waitlist-email">
                Email address
              </label>
              <input
                id="waitlist-email"
                type="email"
                required
                disabled={!live || state === "sending"}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="flex-1 border border-white/15 bg-black/30 px-4 py-3 text-sm text-bone-100 placeholder:text-bone-100/35 focus:border-gold-600 focus:outline-none disabled:opacity-50"
              />
              <button
                type="submit"
                disabled={!live || state === "sending"}
                className="bg-gold-600 px-5 py-3 text-sm font-medium text-ink-900 transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {state === "sending" ? "Adding…" : "Join the list"}
              </button>
            </form>
          )}

          {!live && (
            <p className="font-sans text-xs text-bone-100/65">
              Signups open shortly.
            </p>
          )}
          {state === "error" && (
            <p className="font-sans text-xs text-coral">
              That didn't go through. Try again in a moment.
            </p>
          )}
        </div>
      </section>

      <footer className="bg-ink-900 px-6 py-12 text-center font-sans relative isolate overflow-hidden">
        <AsciiSkin
          className="-z-10"
          tone="dark"
          color="#ffc940"
          opacity={0.16}
          snakeOpacity={0.5}
          snakes={3}
          cell={10}
        />

        <p className="text-xs tracking-widest text-gold-600 uppercase">
          Vivida / Carnegie Mellon
        </p>
        <p className="mx-auto mt-4 max-w-lg text-[10px] leading-relaxed text-ash-400">
          Vivida stores caregiver-entered emergency information on the band and
          makes it available through NFC or QR. It is a passive information
          carrier. It does not diagnose, treat, monitor or manage any condition,
          it transmits nothing, it does not track location, and it makes no FDA
          clearance claim. Formal regulatory review comes before
          commercialization.
        </p>
      </footer>
    </div>
  );
}
