import { Link } from "react-router-dom";
import ContentsMenu from "./ContentsMenu.jsx";
import DotGrid from "./DotGrid.jsx";
import Footer from "./Footer.jsx";
import Header from "./Header.jsx";
import ParadoxDiagram from "./ParadoxDiagram.jsx";
import PresentBiasChart from "./PresentBiasChart.jsx";
import ScrollProgress from "./ScrollProgress.jsx";
import SectionRail from "./SectionRail.jsx";
import SourceTools from "./SourceTools.jsx";
import { SECTIONS } from "./sections.js";
import { renderAlt, SPECIES } from "./species.js";
import { NOTES } from "./notes.js";
import { useActiveSection } from "./useActiveSection.js";
import Callout from "../ui/Callout.jsx";
import Section, { SectionHeader } from "../ui/Section.jsx";
import { Badge } from "../ui/Badge.jsx";
import { Body, Display, Lead } from "../ui/Type.jsx";
import { statusTone } from "../ui/logic.js";

// The evidence. Every claim on this page is a note, every note has a source, and
// the sources can be copied or downloaded from the page itself. The copy follows
// Pitch 2.0: the audience is the caregiver of an autistic or nonverbal child, or of
// a person with dementia, and the argument is that an identification only works if
// it stays on.

/** The superscript that points from a sentence to its note. */
const Ref = ({ n }) => (
  <a
    href={`#note-${n}`}
    className="ml-0.5 align-super text-[0.68em] text-mark no-underline"
    aria-label={`Note ${n}`}
  >
    <span className="link link-bare">{n}</span>
  </a>
);

// Pitch 2.0, slide 5: an ID only works if it stays on, and there are three reasons
// it comes off. None of them is that the caregiver misunderstood.
const MECHANISMS = [
  {
    id: "sensory",
    label: "It feels wrong",
    finding:
      "We think children with sensory sensitivities take off things that bother their skin, and that people with dementia do too.",
    mechanism:
      "A rough texture, a seam, some weight or a hard edge on the wrist can feel unbearable to them. An engraved steel plate on a woven strap has all four.",
    consequence:
      "The ID comes off and stays off. The family has already paid for it, so sales figures don't show that the child isn't wearing it.",
    implication:
      "We're making the band from soft silicone, with no metal, seams or hard edges.",
    ref: 8,
  },
  {
    id: "stigma",
    label: "It looks medical",
    finding:
      "Visible medical devices mark the wearer as different, and some people refuse to wear them for that reason.",
    mechanism:
      "Shinohara and Wobbrock found that what an assistive device says about its wearer affects whether they use it more than how well it works. Anyone who sees a medical ID can tell that the wearer has a diagnosis.",
    consequence:
      "Older kids may refuse to wear something that singles them out at school.",
    implication:
      "The wearer chooses the design, so they can wear the band like any other bracelet they picked.",
    ref: 6,
  },
  {
    id: "phone",
    label: "They have no phone",
    finding:
      "Toddlers don't carry phones, and a person with dementia who has walked out of the house usually doesn't have one either.",
    mechanism:
      "Apps and trackers need a charged device on the person who is lost. Small children and people with dementia often don't have one, and a tracker with a dead battery can't send a location.",
    consequence:
      "Trackers work best for people who carry and charge them reliably. The people most likely to wander often don't do that.",
    implication: "We put the information on a band that has no battery.",
  },
];

const STEPS = [
  {
    title: "Set it up",
    body: "A caregiver writes the name, what a helper should know, and who to call. It is saved on the band.",
  },
  {
    title: "Wear it",
    body: "The band is soft silicone with no metal, in a design the wearer picked. It's meant to be worn all day.",
  },
  {
    title: "Tap or scan",
    body: "A helper holds a phone near the band or scans its QR code, and the card opens without an app.",
  },
  {
    title: "Get an alert, later on",
    body: "We're planning an optional paid alert that tells the caregiver when the band is scanned. It still has to be tested.",
  },
];

const FALSIFIERS = [
  "Caregivers tell us their child goes without an ID because of cost, or because they had never heard of one. That would mean comfort and stigma are the wrong explanation, and a cheaper ordinary band would be enough.",
  "A wear test over several weeks shows the soft band is worn no more than an engraved one. That would mean comfort isn't what decides whether an ID stays on.",
  "In timed tests, responders don't recognize the band as carrying medical information, or they reach it more slowly than they read an engraving.",
  "Clinics decline to hand bands to families at diagnosis. We would then have to sell online and compete with Road ID on price.",
];

const band = SPECIES.find((s) => s.key === "komodo");

export default function VividaEducational() {
  const activeSection = useActiveSection(SECTION_IDS);

  const jumpTo = (id) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "auto"
        : "smooth",
      block: "start",
    });
  };

  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      <ScrollProgress />
      <SectionRail active={activeSection} onJump={jumpTo} />
      <Header right={<ContentsMenu active={activeSection} onJump={jumpTo} />} />

      <main id="top" className="flex-1">
        {/* Hero. The claim, and the object that the claim is about. */}
        <Section
          ascii
          asciiProps={{
            color: "#57527a",
            opacity: 0.08,
            snakeOpacity: 0.45,
            snakes: 4,
            cell: 11,
          }}
          tone="canvas"
          size="lg"
          className="pt-32"
          innerClassName="[&>*]:max-w-reading"
        >
          <Display as="h1" size="xl">
            Why medical IDs come off
          </Display>
          <Lead>
            Many people who wander can&rsquo;t say who they are, and most
            autistic children don&rsquo;t wear an ID. This page covers three
            reasons we think explain it. Medical IDs can be uncomfortable, they
            look medical, and apps need a phone that the person often
            isn&rsquo;t carrying.
          </Lead>
        </Section>

        {/* I. Wandering. */}
        <Section
          id="wandering"
          tone="panel"
          ascii
          asciiProps={{
            color: "#57527a",
            opacity: 0.06,
            snakeOpacity: 0.4,
            snakes: 3,
            cell: 11,
          }}
        >
          <div className="grid items-start gap-14 md:grid-cols-2">
            <div className="space-y-8">
              <SectionHeader title="About 1 in 2 autistic children try to wander from safety" />
              <div className="max-w-prose space-y-4">
                <Body>
                  Anderson and colleagues found that 49% of autistic children
                  had tried to wander off after age four.
                  <Ref n={1} /> Of those who went missing, 65% had a close call
                  with traffic.
                  <Ref n={2} />
                </Body>
                <Body>
                  A child who can&rsquo;t speak can&rsquo;t tell a helper their
                  name, their condition or who to call. The helper has to work
                  out who they are first.
                </Body>
              </div>
            </div>
            <div className="space-y-4">
              <p className="font-medium text-strong">
                Out of 100 autistic children
              </p>
              <DotGrid />
              <Body size="sm" tone="muted" className="max-w-xs">
                24% of caregivers surveyed use an ID bracelet or shoe tag, 7%
                use MedicAlert and 6% use a GPS tracker.
                <Ref n={3} /> Most of the children don&rsquo;t wear an ID.
              </Body>
            </div>
          </div>
        </Section>

        {/* II. Dementia. */}
        <Section id="dementia">
          <SectionHeader
            title="7.4 million Americans live with Alzheimer's, and many of them wander too"
            lead={
              <>
                The 7.4 million figure comes from the Alzheimer&rsquo;s
                Association.
                <Ref n={4} /> Rowe and colleagues studied 325 people with
                dementia who went missing. About 30% were found dead.
                <Ref n={5} /> The authors suggested an ID bracelet.
              </>
            }
          />
          <figure className="max-w-reading space-y-3">
            <blockquote className="font-display text-display-m text-strong">
              &ldquo;Even a bracelet with essential information would be
              helpful.&rdquo;
            </blockquote>
            <Body as="figcaption" size="sm" tone="muted">
              Rowe et al., BMC Geriatrics, 2011
            </Body>
          </figure>
        </Section>

        {/* III. Why IDs come off. */}
        <Section
          id="comes-off"
          tone="panel"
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
            title="Three reasons people go without an ID"
            lead="The first two are about IDs that a family owns but the person won't wear. The third is about apps and trackers."
          />
          <div className="space-y-16">
            {MECHANISMS.map((m) => (
              <div
                key={m.id}
                className="grid gap-x-14 gap-y-4 md:grid-cols-[1fr_1.7fr]"
              >
                <Display as="h3" size="m">
                  {m.label}
                </Display>
                <div className="space-y-4">
                  <Body tone="strong" className="max-w-prose">
                    {m.finding}
                    {m.ref && <Ref n={m.ref} />}
                  </Body>
                  <Body className="max-w-prose">
                    {m.mechanism} {m.consequence}
                  </Body>
                  <Body className="max-w-prose">{m.implication}</Body>
                  {m.id === "sensory" && (
                    <div className="pt-6">
                      <PresentBiasChart />
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </Section>

        {/* IV. The loop it creates. */}
        <Section id="loop">
          <SectionHeader title="What happens after a family buys an ID" />
          <div>
            <ParadoxDiagram />
          </div>
        </Section>

        {/* V. The band. */}
        <Section
          id="band"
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
            title="A soft band the wearer chooses"
            lead="There are five designs, and the wearer picks one."
          />
          <div className="grid items-center gap-x-14 gap-y-10 md:grid-cols-[1.2fr_1fr]">
            <figure className="space-y-3">
              <img
                src={band.image}
                width={960}
                height={600}
                loading="lazy"
                alt={renderAlt(band)}
                className="block h-auto w-full"
              />
              <Body as="figcaption" size="sm" tone="muted">
                Computer render of the {band.name} design. The first bands
                aren&rsquo;t made yet.
              </Body>
            </figure>
            <div className="space-y-4">
              <Body>
                Vivida isn&rsquo;t a tracker. It has no GPS and no battery, and
                it works without a subscription. We plan to offer one paid
                extra, an alert to the caregiver when the band is scanned. It
                still has to be tested.
              </Body>
              <Link
                to="/consumer"
                className="inline-flex min-h-11 items-center font-medium text-strong no-underline"
              >
                <span className="link">See all five designs</span>
              </Link>
            </div>
          </div>
        </Section>

        {/* VI. How it works. */}
        <Section id="how" tone="panel">
          <SectionHeader title="How a caregiver sets it up and a helper reads it" />
          <ol className="max-w-prose list-decimal space-y-4 pl-5 marker:text-muted">
            {STEPS.map((s) => (
              <Body as="li" key={s.title}>
                <strong className="font-medium text-strong">{s.title}.</strong>{" "}
                {s.body}
              </Body>
            ))}
          </ol>
          <div className="max-w-prose space-y-4">
            <Body>
              The NFC tag has no battery. A phone held close powers it, and it
              works with no signal. Phones differ in how well they read the tag,
              so the band also has a QR code.
              <Ref n={10} />
            </Body>
            <Body>
              The QR code is printed on the outside of the band and kept large.
              A phone camera can read it, even if NFC is switched off.
            </Body>
          </div>
        </Section>

        {/* VII. What would falsify this. */}
        <Section id="falsify">
          <SectionHeader
            title="Results that would count against our idea"
            lead="The figures above come from published research. Our idea that a softer band the wearer chooses will stay on is still a hypothesis. Any of these results would count against it."
          />
          <ul className="max-w-prose list-disc space-y-4 pl-5 marker:text-muted">
            {FALSIFIERS.map((text) => (
              <Body as="li" key={text}>
                {text}
              </Body>
            ))}
          </ul>
          <Callout tone="mark" title="What we haven&rsquo;t confirmed">
            The wandering and dementia figures are published research. Our claim
            that people take IDs off because of comfort and stigma rests on 30+
            student interviews and a caregiver survey that closed on December
            18. We&rsquo;re still reviewing the results, so the claim is marked
            pending in the notes until we&rsquo;ve checked them.
          </Callout>
        </Section>

        {/* Notes. Every claim above points here. */}
        <Section id="notes" tone="panel">
          <SectionHeader title="Sources for each claim" />
          <SourceTools />
          <ol className="max-w-reading border-b border-rule [--row-rule:var(--color-rule)]">
            {NOTES.map((note) => (
              <li
                key={note.id}
                id={`note-${note.id}`}
                className="spec-row grid scroll-mt-28 grid-cols-[2.5rem_1fr] gap-3 pb-5"
              >
                <span className="pt-0.5 text-sm text-mark tabular-nums">
                  {note.id}
                </span>
                <div className="space-y-2">
                  <p className="text-sm leading-relaxed text-strong">
                    {note.claim}
                  </p>
                  <p className="flex flex-wrap items-center gap-2 text-xs leading-relaxed text-muted">
                    <span>{note.source}</span>
                    {note.status === "pending" && (
                      <Badge tone="alert">survey in review</Badge>
                    )}
                    {note.status === "internal" && (
                      <Badge tone={statusTone("next")}>internal data</Badge>
                    )}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </Section>
      </main>

      <Footer />
    </div>
  );
}

const SECTION_IDS = SECTIONS.map((s) => s.id);
