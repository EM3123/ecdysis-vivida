import { useState } from "react";
import { motion } from "framer-motion";
import { Check, Nfc, QrCode, ShieldCheck, Zap } from "lucide-react";
import Band from "../components/Band.jsx";
import BandTilt from "../components/BandTilt.jsx";
import ScaleReveal from "../components/ScaleReveal.jsx";
import TapDemo from "../components/TapDemo.jsx";
import Faq from "../components/Faq.jsx";
import Footer from "../components/Footer.jsx";
import Header from "../components/Header.jsx";
import { SPECIES } from "../components/species.js";
import {
  REFUND_TERMS,
  RESERVATION,
  checkoutHref,
  isReservationLive,
} from "../data/reservations.js";
import { isWaitlistLive, WAITLIST_ENDPOINT } from "../data/waitlist.js";
import Button from "../ui/Button.jsx";
import Callout from "../ui/Callout.jsx";
import Card from "../ui/Card.jsx";
import { Field, TextInput, ToggleChip } from "../ui/Form.jsx";
import Section, { SectionHeader } from "../ui/Section.jsx";
import { Body, Display, Label, Lead } from "../ui/Type.jsx";

// The band, for the person who buys it. The copy speaks to the caregiver, who is
// the buyer, and the page keeps three promises: nothing to install, nothing to
// charge, and nothing that is not built yet is described as built.

const RENDERS = [
  {
    src: "/images/vivida-band-lineup.webp",
    w: 532,
    h: 303,
    alt: "Five Vivida bands side by side in black, blue, green, cream and red, each an open cuff with no clasp.",
    caption: "The five designs, side by side.",
  },
  {
    src: "/images/vivida-band-single.webp",
    w: 499,
    h: 366,
    alt: "A single black Vivida band with a thin gold line, shown as an open cuff.",
    caption: "One band, open at the gap where it slides on.",
  },
];

const FACTS = [
  {
    icon: Zap,
    title: "Nothing to charge",
    body: "No battery, no app, no account, no signal. The tag takes its power from the phone reading it, so it works in a car park with no bars, and after your own phone has died.",
  },
  {
    icon: Nfc,
    title: "A stranger taps it",
    body: "Whoever finds them holds a phone near the band and the information opens. Nothing to install, and no account to make, at the one moment nobody has patience for either.",
  },
  {
    icon: QrCode,
    title: "Or points a camera",
    body: "There is a QR code on the inside face, large on purpose. If the tap does not work on their phone, any camera resolves it. We are still measuring the tap across phones, which is why the code is there.",
  },
  {
    icon: ShieldCheck,
    title: "No tracker, no live location",
    body: "The information sits on the band, not on our server. We cannot see where they are, and nobody else can either, because there is nothing to see. Nothing to breach, and nothing of theirs to sell.",
  },
];

const STATUS = [
  "Rev A is built: a 3D model, a two-part mold and an NFC read-test rig.",
  "The production silicone pour is the next step. Until it is done, the band is a prototype.",
  "The QR code is the dependable read today. The NFC tap is still being validated across phones, and we will say plainly if it does not meet the bar.",
  "It carries information the caregiver writes. It is not a medical device and it does not monitor anything.",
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
    <div className="flex min-h-screen flex-col bg-canvas">
      <Header sub="The band" />

      <main id="top" className="flex-1">
        {/* Hero: the claim, the object, and the first choice. */}
        <Section
          tone="canvas"
          size="lg"
          ascii
          asciiProps={{
            color: "#57527a",
            opacity: 0.1,
            snakeOpacity: 0.45,
            snakes: 4,
            cell: 11,
          }}
          className="pt-32"
          innerClassName="grid items-center gap-14 md:grid-cols-[1.1fr_1fr]"
        >
          <div className="space-y-7">
            <Label as="p">For caregivers</Label>
            <Display as="h1" size="xl">
              A band they&rsquo;ll
              <br />
              <span className="text-accent">actually keep on.</span>
            </Display>
            <Lead>
              Soft silicone, no metal, nothing to irritate skin that is already
              sensitive to everything. They pick the design themselves, which is
              most of why it stays on. If they are ever found without you, any
              phone reads their name, their condition and your number.
            </Lead>
          </div>
          <motion.div
            key={species.key}
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="mx-auto w-52 md:w-72"
          >
            <BandTilt>
              <Band species={species} />
            </BandTilt>
          </motion.div>
        </Section>

        {/* The designs. Choosing one is the first thing a child does with the band. */}
        <Section
          tone="panel"
          ascii
          asciiProps={{
            color: "#57527a",
            opacity: 0.08,
            snakeOpacity: 0.4,
            snakes: 3,
            cell: 11,
          }}
        >
          <SectionHeader
            label="Designs"
            title="Five designs. They pick."
            lead="A band a child chose is a band a child keeps on, and keeping it on is the point. Hand them the five and let them decide."
          />
          <div
            className="flex flex-wrap gap-3"
            role="group"
            aria-label="Choose a design"
          >
            {SPECIES.map((s) => (
              <ToggleChip
                key={s.key}
                selected={s.key === colorway}
                onSelect={() => setColorway(s.key)}
                swatch={s.color}
              >
                {s.name}
                {s.accent && (
                  <span className="font-mono text-[10px] uppercase tracking-label text-mark">
                    {s.tag}
                  </span>
                )}
              </ToggleChip>
            ))}
          </div>
          <Body tone="body" className="max-w-prose">
            {species.note}
          </Body>
        </Section>

        {/* Concept renders of the band. They are labelled as renders on the page
            because the first silicone pour has not happened yet, and this page
            never describes as built what is not built. */}
        <Section
          ascii
          asciiProps={{
            color: "#57527a",
            opacity: 0.06,
            snakeOpacity: 0.4,
            snakes: 3,
            cell: 11,
          }}
        >
          <SectionHeader
            label="The band"
            title="What it looks like."
            lead="An open silicone cuff with no clasp, in the five designs. Rub through the scales to see it. These are concept renders while the first prototype is made with CMU IDeATe."
          />
          <div className="grid gap-5 md:grid-cols-[1.35fr_1fr]">
            {RENDERS.map((r) => (
              <figure key={r.src} className="space-y-3">
                <Card padding="none" tone="night" className="overflow-hidden">
                  <ScaleReveal>
                  <img
                    src={r.src}
                    alt={r.alt}
                    width={r.w}
                    height={r.h}
                    loading="lazy"
                    decoding="async"
                    className="block h-auto w-full"
                  />
                  </ScaleReveal>
                </Card>
                <figcaption className="flex flex-wrap items-baseline gap-x-3">
                  <Label as="span" tone="muted">
                    Concept render
                  </Label>
                  <Body as="span" size="sm" tone="muted">
                    {r.caption}
                  </Body>
                </figcaption>
              </figure>
            ))}
          </div>
        </Section>

        {/* What a stranger does with it. */}
        <Section
          ascii
          asciiProps={{
            color: "#57527a",
            opacity: 0.06,
            snakeOpacity: 0.4,
            snakes: 3,
            cell: 11,
          }}
        >
          <SectionHeader
            label="How it is found"
            title="How a stranger reaches you."
          />
          <TapDemo species={species} />
          <ul className="grid gap-5 sm:grid-cols-2">
            {FACTS.map((f) => (
              <li key={f.title}>
                <Card padding="md" className="h-full space-y-4">
                  <f.icon
                    size={22}
                    aria-hidden="true"
                    className="text-accent"
                  />
                  <h3 className="text-xl">{f.title}</h3>
                  <Body size="sm" tone="muted">
                    {f.body}
                  </Body>
                </Card>
              </li>
            ))}
          </ul>
        </Section>

        {/* Reservation. Pays through a Stripe-hosted link; see data/reservations.js. */}
        <Section
          id="reserve"
          tone="panel"
          ascii
          asciiProps={{
            color: "#57527a",
            opacity: 0.07,
            snakeOpacity: 0.4,
            snakes: 3,
            cell: 11,
          }}
        >
          <SectionHeader
            label="Reserve"
            title="Reserve a place in the first run."
            lead="A refundable deposit holds your place and shows a manufacturer there is real demand before we commit to tooling. It is not a purchase."
          />

          {justReserved && (
            <Callout tone="ok" title="Deposit received">
              Thank you. A receipt is on its way from Stripe. Refund at any
              time: {RESERVATION.refundEmail ?? "reply to that receipt"}.
            </Callout>
          )}

          <div className="grid gap-10 md:grid-cols-2">
            <div className="space-y-4">
              <Label as="h3" tone="mark">
                Where it stands today
              </Label>
              <ul className="space-y-3">
                {STATUS.map((s) => (
                  <li
                    key={s}
                    className="flex gap-3 text-sm leading-relaxed text-body"
                  >
                    <span
                      aria-hidden="true"
                      className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent-fill"
                    />
                    <span>{s}</span>
                  </li>
                ))}
                {RESERVATION.unitPriceUsd && (
                  <li className="flex gap-3 text-sm leading-relaxed text-body">
                    <span
                      aria-hidden="true"
                      className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent-fill"
                    />
                    <span>
                      Planned price ${RESERVATION.unitPriceUsd} per band. The
                      deposit is separate and refundable, and does not commit
                      you to buying.
                    </span>
                  </li>
                )}
                {RESERVATION.shipWindow && (
                  <li className="flex gap-3 text-sm leading-relaxed text-body">
                    <span
                      aria-hidden="true"
                      className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent-fill"
                    />
                    <span>
                      Expected shipping: {RESERVATION.shipWindow}. If that
                      moves, we email you.
                    </span>
                  </li>
                )}
              </ul>
            </div>

            <div className="space-y-4">
              <Label as="h3" tone="mark">
                Refund terms
              </Label>
              <ul className="space-y-3">
                {REFUND_TERMS.map((t) => (
                  <li
                    key={t}
                    className="flex gap-3 text-sm leading-relaxed text-body"
                  >
                    <Check
                      size={16}
                      aria-hidden="true"
                      className="mt-0.5 shrink-0 text-ok"
                    />
                    <span>{t}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="space-y-3">
            {reserveLive ? (
              <Button as="a" href={reserveHref} variant="accent" size="lg">
                Reserve {species.name} for ${RESERVATION.depositUsd}
              </Button>
            ) : (
              <Button variant="primary" size="lg" disabled>
                Reservations open shortly
              </Button>
            )}
            <Body size="sm" tone="muted" className="max-w-prose">
              {reserveLive
                ? `You pay on Stripe's secure page; your card details never reach this site. Refunds: ${RESERVATION.refundEmail}.`
                : "Not open yet, so nothing here can take a payment. Join the list below and you will hear the moment it is."}
            </Body>
          </div>
        </Section>

        <Section>
          <SectionHeader
            label="Questions"
            title="What people ask before they buy."
          />
          <Faq />
        </Section>

        {/* The waitlist. Its conversion rate is the evidence the venture is missing. */}
        <Section
          tone="night"
          ascii
          asciiProps={{
            tone: "dark",
            color: "#ffc940",
            opacity: 0.12,
            snakeOpacity: 0.4,
            snakes: 3,
            cell: 11,
          }}
          width="reading"
          innerClassName="text-center"
        >
          <div className="space-y-6">
            <Display as="h2" size="l" tone="onNight">
              Tell me when the first run ships.
            </Display>
            <Lead tone="onNightMuted" className="mx-auto">
              Not ready to put money down? Join the list instead. The people on
              it hear first, and tell us which designs to make more of.
            </Lead>

            {state === "done" ? (
              <Callout tone="ok" title="You are on the list">
                We will write when there is a date. You can leave at any time.
              </Callout>
            ) : (
              <form
                onSubmit={submit}
                className="mx-auto flex max-w-md flex-col gap-3 text-left sm:flex-row sm:items-end"
              >
                <div className="flex-1">
                  <Field
                    id="waitlist-email"
                    label="Email address"
                    hint={live ? null : "Signups open shortly."}
                    className="[&_label]:text-on-night [&_p]:text-on-night-muted"
                  >
                    <TextInput
                      id="waitlist-email"
                      type="email"
                      autoComplete="email"
                      required
                      placeholder="you@example.com"
                      value={email}
                      disabled={!live || state === "sending"}
                      onChange={(e) => setEmail(e.target.value)}
                      className="border-white/20 bg-night-deep/60 text-on-night placeholder:text-on-night-muted"
                    />
                  </Field>
                </div>
                <Button
                  type="submit"
                  variant="onNight"
                  size="lg"
                  disabled={!live}
                  loading={state === "sending"}
                >
                  Join the list
                </Button>
              </form>
            )}

            {state === "error" && (
              <Body size="sm" tone="onNightMuted" className="text-coral">
                That did not go through. Try again in a moment.
              </Body>
            )}
          </div>
        </Section>
      </main>

      <Footer />
    </div>
  );
}
