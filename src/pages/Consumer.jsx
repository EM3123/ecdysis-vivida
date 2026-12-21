import { useState } from "react";
import { motion } from "framer-motion";
import { Check, Nfc, QrCode, ShieldCheck, Zap } from "lucide-react";
import Band from "../components/Band.jsx";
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
    src: "/images/band-lineup.webp",
    w: 1400,
    h: 332,
    alt: "Five Vivida bands side by side in black, blue, green, cream and coral. Each is a slim closed band covered in fine scales with a line down its spine.",
    caption: "The five colours side by side.",
  },
  {
    src: "/images/band-closure.webp",
    w: 900,
    h: 830,
    alt: "A black Vivida band seen from the side, showing the Star of Life, the small pin hole beside it and the tail tucked under the head.",
    caption: "The tail tucks under the head, beside the pin hole.",
  },
];

const FACTS = [
  {
    icon: Zap,
    title: "Power and signal",
    body: "There's no battery in the band and no app to install. The phone that reads it powers the tag, so it works where there's no signal.",
  },
  {
    icon: Nfc,
    title: "Tapping the band",
    body: "A helper holds a phone near the star and the card opens, with a name and a number to call.",
  },
  {
    icon: QrCode,
    title: "Scanning the QR code",
    body: "There's a QR code on the outside of the band. If the tap doesn't work on the helper's phone, they can scan the code with the camera. We're still testing the tap on different phones.",
  },
  {
    icon: ShieldCheck,
    title: "Location and privacy",
    body: "There's no GPS in the band, so it can't show where someone is. You choose what information goes on it.",
  },
];

const STATUS = [
  "The Rev A 3D model, two-part mold and NFC read-test rig are built.",
  "The next step is the production silicone pour. Until that's done, the band is a prototype.",
  "The QR code is the more dependable way to read the band today. The NFC tap is still being tested on different phones, and we'll say so if it isn't reliable enough.",
  "The band holds information the caregiver writes. It isn't a medical device and it doesn't monitor anything.",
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
              A soft medical ID
              <br />
              <span className="text-accent">band they choose</span>
            </Display>
            <Lead>
              Vivida is made of soft silicone with no metal and no buckle, and
              the wearer picks the design. If they&rsquo;re found without you, a
              helper can hold a phone to the band and see their name, what to
              know about them, and your number.
            </Lead>
          </div>
          <motion.div
            key={species.key}
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="mx-auto w-52 md:w-72"
          >
              <Band species={species} />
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
            title="Five designs to choose from"
            lead="We think a child is more likely to keep wearing a band they chose, so show them all five and let them pick."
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
            title="What it looks like"
            lead="The band is slim silicone with no buckle and comes in five colours. These are computer renders, because the first bands aren't made yet. Move your pointer over the scales or press the button to see each picture."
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
                    Computer render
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
            label="Reading the band"
            title="How a helper finds your number"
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
            title="Reserve a place in the first run"
            lead="A refundable deposit holds your place in the first run. We'll use the deposits to show a manufacturer that people want the band before we commit to tooling. A deposit isn't a purchase."
          />

          {justReserved && (
            <Callout tone="ok" title="Deposit received">
              Thank you. Stripe will email you a receipt. You can ask for a
              refund at any time before your band ships. Refund contact:{" "}
              {RESERVATION.refundEmail ?? "reply to that receipt"}.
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
                      The planned price is ${RESERVATION.unitPriceUsd} per band. The
                      deposit is separate and refundable, and it doesn&rsquo;t
                      commit you to buying.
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
                      We expect to ship in {RESERVATION.shipWindow}. If that
                      changes, we&rsquo;ll email you.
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
                Reservations aren&rsquo;t open yet
              </Button>
            )}
            <Body size="sm" tone="muted" className="max-w-prose">
              {reserveLive
                ? `You pay on Stripe's secure page, and your card details never reach this site. For a refund, email ${RESERVATION.refundEmail}.`
                : "You can't pay for anything here yet. Join the list below and we'll email you when reservations open."}
            </Body>
          </div>
        </Section>

        <Section>
          <SectionHeader
            label="Questions"
            title="Common questions about the band"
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
              Get an email when the first run ships
            </Display>
            <Lead tone="onNightMuted" className="mx-auto">
              You can join the list without leaving a deposit. We&rsquo;ll email
              the list first, and the design you picked above helps us decide
              which ones to make more of.
            </Lead>

            {state === "done" ? (
              <Callout tone="ok" title="You&rsquo;re on the list">
                We&rsquo;ll email you when there&rsquo;s a date. You can
                leave the list at any time.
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
                    hint={live ? null : "Signups aren't open yet."}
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
                That didn&rsquo;t go through. Please try again in a moment.
              </Body>
            )}
          </div>
        </Section>
      </main>

      <Footer />
    </div>
  );
}
