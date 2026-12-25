import { useState } from "react";
import BandStack from "../components/BandStack.jsx";
import Faq from "../components/Faq.jsx";
import BandParts from "../components/graphics/BandParts.jsx";
import Footer from "../components/Footer.jsx";
import PhoneFilm from "../components/PhoneFilm.jsx";
import TextSnake from "../components/TextSnake.jsx";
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
    term: "If the tap fails",
    body: "They point the camera at the QR code on the outside of the band.",
  },
  {
    term: "Battery",
    body: "There isn't one. The phone powers the tag while it reads it.",
  },
  {
    term: "Tracking",
    body: "There's no GPS, so the band can't show where someone is.",
  },
];

const STATUS = [
  "We've built the 3D model, a mold and a rig for testing phone taps.",
  "We haven't poured the first silicone band yet. That's next.",
  "We're still testing which phones can read the tag. If it isn't reliable enough, we'll say so here.",
  "The band is an ID. It isn't a medical device.",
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
        {/* The designs come first, because choosing one is the point. */}
        <Section
          size="sm"
          className="pt-28 md:pt-32"
          innerClassName="grid items-center gap-x-14 md:grid-cols-[1fr_1.25fr]"
        >
          <div className="space-y-7">
            <Display as="h1" size="xl">
              They pick the snake. You write the card.
            </Display>
            <Lead tone="body">
              An ID only helps if it&rsquo;s being worn, so the person wearing
              it chooses the design. You decide what a helper will read.
            </Lead>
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
            <Body className="min-h-[3.3em] max-w-prose">{shown.note}</Body>
          </div>
          <figure className="space-y-4">
            <TextSnake
              colors={shown.snake}
              className="grid aspect-[1/0.86] cursor-crosshair place-items-center"
            >
              <BandStack shown={shown} className="w-[58%]" />
            </TextSnake>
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

        {/* The parts, named on the render of the picked design, and how it closes.
            This page never describes as built what is not built. */}
        <Section tone="panel">
          <SectionHeader
            title="No buckle"
            lead="The tail tucks under the head. You'd open it with a pin, so it's hard for a child to pull off. We're still working out the lock, and nobody has worn one yet."
          />
          <figure className="space-y-3">
            <BandParts species={shown} />
            <Body as="figcaption" size="sm" tone="muted">
              A QR code goes on the outside too. It isn&rsquo;t in this render
              yet.
            </Body>
          </figure>
        </Section>

        {/* What a stranger does with it. */}
        <Section innerClassName="grid items-center gap-x-16 md:grid-cols-[1fr_1.1fr]">
          <div className="space-y-10">
            <SectionHeader
              title="What the helper does"
              lead="They hold the top of their phone near the circle. The card opens, and one button calls you. They don't need an app or an account."
            />
            <dl className="max-w-prose space-y-5">
              {FACTS.map((f) => (
                <div key={f.term}>
                  <dt className="font-semibold text-strong">{f.term}</dt>
                  <Body as="dd">{f.body}</Body>
                </div>
              ))}
            </dl>
            <Body size="sm" tone="muted" className="max-w-prose">
              Sam and this card are made up. The phone is a 3D model, and
              we&rsquo;re still testing the tap on real ones.
            </Body>
          </div>
          <PhoneFilm className="mx-auto max-w-lg" />
        </Section>

        {/* Reservation. Pays through a Stripe-hosted link; see data/reservations.js. */}
        <Section id="reserve" tone="panel">
          <SectionHeader
            title="Reserve one from the first run"
            lead="You'll be able to hold a place with a refundable deposit. Deposits show a manufacturer that people want the band, which we need before we pay for tooling."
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
                What we have so far
              </Display>
              <ul className="list-disc space-y-2 pl-5 leading-relaxed text-body marker:text-muted">
                {STATUS.map((s) => (
                  <li key={s}>{s}</li>
                ))}
                {RESERVATION.unitPriceUsd && (
                  <li>
                    We plan to charge $29 for kids and $39 for adults. The
                    deposit is separate, and it doesn&rsquo;t commit you to
                    buying.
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
                How refunds work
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
                  ? "You can't pay for anything yet. Leave your email below and we'll write when you can."
                  : "You can't pay for anything or sign up yet."}
            </Body>
          </div>
        </Section>

        <Section>
          <SectionHeader title="Questions" />
          <Faq />
        </Section>

        {/* The waitlist. Its conversion rate is the evidence the venture is missing. */}
        <Section tone="panel" width="reading" innerClassName="text-center">
          <div className="space-y-6">
            <Display as="h2" size="l" tone="onNight">
              Get an email when you can order one
            </Display>
            <Lead tone="onNightMuted" className="mx-auto">
              {live
                ? "You don't pay anything to join. We also save which design you picked, so we know which ones to make more of."
                : "Sign-ups aren't open yet."}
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
