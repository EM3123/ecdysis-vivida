import { useState } from "react";
import BandStack from "../components/BandStack.jsx";
import ParticleImage from "../components/ParticleImage.jsx";
import TapDemo from "../components/TapDemo.jsx";
import Faq from "../components/Faq.jsx";
import BandParts from "../components/graphics/BandParts.jsx";
import ClosureSteps from "../components/graphics/ClosureSteps.jsx";
import PictureSteps from "../components/graphics/PictureSteps.jsx";
import { READ_WAYS } from "../components/graphics/steps.js";
import Footer from "../components/Footer.jsx";
import Header from "../components/Header.jsx";
import { SPECIES } from "../components/species.js";
import { useDesign } from "../components/useDesign.js";
import {
  REFUND_TERMS,
  RESERVATION,
  checkoutHref,
  isReservationLive,
} from "../data/reservations.js";
import { isWaitlistLive, WAITLIST_ENDPOINT } from "../data/waitlist.js";
import Button from "../ui/Button.jsx";
import Callout from "../ui/Callout.jsx";
import { Field, TextInput, ToggleChip } from "../ui/Form.jsx";
import Section, { SectionHeader } from "../ui/Section.jsx";
import { Body, Display, Lead } from "../ui/Type.jsx";

// The band, for the person who buys it. The copy speaks to the caregiver, who is
// the buyer, and the page keeps three promises: nothing to install, nothing to
// charge, and nothing that is not built yet is described as built.

const FACTS = [
  {
    term: "Power and signal",
    body: "There's no battery in the band and no app to install. The phone that reads it powers the NFC tag, so the card opens where there's no signal. Calling the number still needs one.",
  },
  {
    term: "Location and privacy",
    body: "There's no GPS in the band, so it can't show where someone is. You choose what information goes on it.",
  },
];

const STATUS = [
  "The 3D model, the mold and the rig for testing phone taps are built.",
  "The next step is the production silicone pour. No band has been made yet.",
  "The band has an NFC tag and a QR code. We're still testing how well different phones read the tag, and we'll say so if it isn't reliable enough.",
  "The band holds information the caregiver writes. It isn't a medical device and it doesn't monitor anything.",
];

export default function Consumer() {
  const { picked: species, shown, theme, pick, choice, group } = useDesign();
  const [email, setEmail] = useState("");
  const [website, setWebsite] = useState(""); // hidden from people; bots fill it
  const [state, setState] = useState("idle");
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
          website,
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
    <div className="flex min-h-screen flex-col bg-canvas" style={theme}>
      <Header />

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
            <Display as="h1" size="xl">
              A soft medical ID
              <br />
              band they choose
            </Display>
            <Lead>
              Vivida is made of soft silicone with no metal and no buckle, and
              the wearer picks the design. If they&rsquo;re found without you, a
              helper can hold a phone to the band and see their name, what to
              know about them, and your number.
            </Lead>
          </div>
          <figure className="mx-auto w-full max-w-sm space-y-3">
            <ParticleImage src="/images/band-stack.webp">
              <img
                src="/images/band-stack.webp"
                width={1000}
                height={1100}
                alt="Computer render of five Vivida bands stacked on top of each other, in black, blue, coral, green and cream. Each has fine scales, a coloured line and a plain circle."
                className="block h-auto w-full"
              />
            </ParticleImage>
            <Body
              as="figcaption"
              size="sm"
              tone="muted"
              className="text-center"
            >
              Computer render. The first bands aren&rsquo;t made yet.
            </Body>
          </figure>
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
          innerClassName="grid items-center gap-x-14 md:grid-cols-[1.4fr_1fr]"
        >
          <div className="space-y-8">
            <SectionHeader
              title="Five designs to choose from"
              lead="We think a child is more likely to keep wearing a band they chose, so show them all five and let them pick."
            />
            <div
              className="btn-row"
              role="group"
              aria-label="Choose a design"
              {...group}
            >
              {SPECIES.map((s) => (
                <ToggleChip
                  key={s.key}
                  selected={s.key === species.key}
                  onSelect={() => pick(s)}
                  {...choice(s)}
                  swatch={s.ring}
                >
                  {s.name}
                </ToggleChip>
              ))}
            </div>
            <Body tone="body" className="min-h-[4.9em] max-w-prose">
              {shown.note}
            </Body>
          </div>
          <BandStack
            shown={shown}
            loading="lazy"
            className="mx-auto w-full max-w-sm"
          />
        </Section>

        {/* The parts, named on the render of the picked design. */}
        <Section
          style={{ backgroundColor: "var(--color-pop-sky)" }}
          innerClassName="grid items-center gap-x-14 md:grid-cols-[1fr_1.4fr]"
        >
          <SectionHeader
            title="The parts of the band"
            lead="A helper only needs to find the circle. A QR code will go on the outside of the band too, but it isn't in this picture yet."
          />
          <figure className="space-y-3">
            <BandParts species={shown} />
            <Body as="figcaption" size="sm" tone="muted">
              Computer render. The first bands aren&rsquo;t made yet.
            </Body>
          </figure>
        </Section>

        {/* How it closes. The pictures are labelled as renders because the first
            silicone pour has not happened yet, and this page never describes as
            built what is not built. */}
        <Section tone="panel">
          <SectionHeader
            title="There's no buckle"
            lead="We want a band that the wearer can't easily undo and that a caregiver can open with a pin. We're still designing how it locks."
          />
          <ClosureSteps />
          <Body size="sm" tone="muted">
            Computer renders of the closure. We haven&rsquo;t tested it on a
            wrist yet.
          </Body>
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
          <SectionHeader title="How a helper finds your number" />
          <TapDemo species={species} />
          <Display as="h3" size="m">
            There are two ways to read it
          </Display>
          <PictureSteps steps={READ_WAYS} ordered={false} />
          <dl className="max-w-3xl space-y-6">
            {FACTS.map((f) => (
              <div
                key={f.term}
                className="gap-x-10 sm:grid sm:grid-cols-[11rem_1fr]"
              >
                <dt className="font-medium text-strong">{f.term}</dt>
                <Body as="dd">{f.body}</Body>
              </div>
            ))}
          </dl>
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
              <Display as="h3" size="s">
                Where it stands today
              </Display>
              <ul className="list-disc space-y-2 pl-5 leading-relaxed text-body marker:text-muted">
                {STATUS.map((s) => (
                  <li key={s}>{s}</li>
                ))}
                {RESERVATION.unitPriceUsd && (
                  <li>
                    The planned prices are $29 for kids and $39 for adults. The
                    deposit is separate and refundable, and it doesn&rsquo;t
                    commit you to buying.
                  </li>
                )}
                {RESERVATION.shipWindow && (
                  <li>
                    We expect to ship in {RESERVATION.shipWindow}. If that
                    changes, we&rsquo;ll email you.
                  </li>
                )}
              </ul>
            </div>

            <div className="space-y-4">
              <Display as="h3" size="s">
                Refund terms
              </Display>
              <ul className="list-disc space-y-2 pl-5 leading-relaxed text-body marker:text-muted">
                {REFUND_TERMS.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </div>
          </div>

          <div className="space-y-3">
            {reserveLive ? (
              <Button as="a" href={reserveHref} variant="accent">
                Reserve {species.name} for ${RESERVATION.depositUsd}
              </Button>
            ) : (
              <Button variant="primary" disabled>
                Reservations aren&rsquo;t open yet
              </Button>
            )}
            <Body size="sm" tone="muted" className="max-w-prose">
              {reserveLive
                ? `You pay on Stripe's secure page, and your card details never reach this site. For a refund, email ${RESERVATION.refundEmail}.`
                : live
                  ? "You can't pay for anything here yet. Join the list below and we'll email you when reservations open."
                  : "You can't pay for anything here yet, and email sign-ups aren't open yet."}
            </Body>
          </div>
        </Section>

        <Section>
          <SectionHeader title="Common questions about the band" />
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
              Get an email when reservations open
            </Display>
            <Lead tone="onNightMuted" className="mx-auto">
              {live
                ? "You can join the list without leaving a deposit. We'll email the list first, and the design you picked above helps us decide which ones to make more of."
                : "Sign-ups aren't open yet. When they open, you can join the list without leaving a deposit."}
            </Lead>

            {state === "done" ? (
              <Callout
                tone="onNight"
                title="You&rsquo;re on the list"
                className="mx-auto max-w-md text-left"
              >
                We&rsquo;ll email you when there&rsquo;s a date. You can leave
                the list by replying to any email we send.
              </Callout>
            ) : (
              <form
                onSubmit={submit}
                className="mx-auto flex max-w-md flex-col gap-3 text-left sm:flex-row"
              >
                <input
                  type="text"
                  name="website"
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden="true"
                  className="hidden"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                />
                <div className="flex-1">
                  <Field
                    id="waitlist-email"
                    label="Email address"
                    hint={
                      live
                        ? "We'll only use it to email you about Vivida."
                        : "Sign-ups aren't open yet."
                    }
                    tone="night"
                  >
                    <TextInput
                      id="waitlist-email"
                      tone="night"
                      type="email"
                      autoComplete="email"
                      required
                      placeholder="you@example.com"
                      value={email}
                      disabled={!live || state === "sending"}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </Field>
                </div>
                <Button
                  type="submit"
                  variant="onNight"
                  size="lg"
                  className="sm:mt-7 sm:self-start"
                  disabled={!live}
                  loading={state === "sending"}
                >
                  Join the list
                </Button>
              </form>
            )}

            {state === "error" && (
              <p role="alert" className="text-sm leading-relaxed text-coral">
                That didn&rsquo;t go through. Please try again in a moment.
              </p>
            )}
          </div>
        </Section>
      </main>

      <Footer />
    </div>
  );
}
