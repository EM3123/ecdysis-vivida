import { Link } from "react-router-dom";
import ContentsMenu from "./ContentsMenu.jsx";
import Footer from "./Footer.jsx";
import Header from "./Header.jsx";
import PhoneFilm from "./PhoneFilm.jsx";
import PeopleCount from "./graphics/PeopleCount.jsx";
import WornMonth from "./graphics/WornMonth.jsx";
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
    ref: 8,
    finding:
      "We think kids with sensory sensitivities take off anything that bothers their skin, and that people with dementia do too.",
    more: "An engraved steel plate on a woven strap has weight, a seam, a rough side and a hard edge. Once it's in a drawer it can't help anyone, and the company that sold it never finds out.",
    ours: "We're making the band from soft silicone, with no metal or hard edges.",
  },
  {
    id: "stigma",
    label: "It looks medical",
    ref: 6,
    finding:
      "Some people refuse to wear medical devices because everyone can see them.",
    more: "Shinohara and Wobbrock found that people judge an assistive device by what it says about them, as well as by how it works. An older kid may not want to explain a medical bracelet at school.",
    ours: "Ours looks like a snake, and the wearer picks which one.",
  },
  {
    id: "phone",
    label: "They have no phone",
    finding:
      "Apps and trackers need a charged device on the person who's lost.",
    more: "Toddlers don't carry phones. A person with dementia who has walked out of the house usually hasn't brought one, and a tracker with a dead battery can't send a location.",
    ours: "The band has no battery. The helper brings the phone.",
  },
];

const FALSIFIERS = [
  "Caregivers tell us their child has no ID because of the price, or because they'd never heard of one.",
  "In a wear test over several weeks, people keep a soft band on no longer than an engraved one.",
  "Responders don't recognize the band as an ID, or they take longer to read it than an engraving.",
  "Clinics won't hand bands to families at diagnosis. Then we'd have to sell online and compete with Road ID on price.",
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
          tone="canvas"
          size="lg"
          className="pt-32"
          innerClassName="[&>*]:max-w-reading"
        >
          <Display as="h1" size="xl">
            Why medical IDs come off
          </Display>
          <Lead>
            Most autistic kids don&rsquo;t wear one, even though about half of
            them try to wander off. We think there are three reasons. This page
            has the research behind each, and says which parts we haven&rsquo;t
            proved.
          </Lead>
        </Section>

        {/* I. Wandering. */}
        <Section id="wandering" tone="panel">
          <SectionHeader title="About half of autistic kids try to wander off" />
          <div className="max-w-prose space-y-4">
            <Body>
              Of the kids who went missing, 65% had a close call with traffic.
              <Ref n={2} /> A child who can&rsquo;t speak can&rsquo;t give a
              helper their name or a number, so the helper has to work out who
              they are first.
            </Body>
          </div>
          <div className="grid gap-14 md:grid-cols-2">
            <PeopleCount count={49} title="49 of 100 had tried to wander off">
              Autistic kids after age four, in a survey published in 2012.
              <Ref n={1} />
            </PeopleCount>
            <PeopleCount
              count={24}
              title="24 of 100 used an ID bracelet or shoe tag"
            >
              Caregivers in a different survey, in 2020. 7% used MedicAlert and
              6% used a GPS tracker.
              <Ref n={3} />
            </PeopleCount>
          </div>
        </Section>

        {/* II. Dementia. */}
        <Section id="dementia">
          <SectionHeader
            title="People with dementia wander too"
            lead={
              <>
                About 7.4 million Americans aged 65 and over live with
                Alzheimer&rsquo;s.
                <Ref n={4} /> A 2011 study looked at news reports of 325 people
                with dementia who went missing. About 30% were found dead.
                <Ref n={5} /> Its authors suggested an ID bracelet.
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
        <Section id="comes-off" tone="panel">
          <SectionHeader
            title="Three reasons people go without an ID"
            lead="The first two are why an ID comes off. The third is why an app or a tracker doesn't replace it."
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
                  <Body className="max-w-prose">{m.more}</Body>
                  <Body className="max-w-prose">{m.ours}</Body>
                </div>
              </div>
            ))}
          </div>
        </Section>

        {/* IV. The loop it creates. */}
        <Section id="loop">
          <SectionHeader title="What happens after a family buys an ID" />
          <WornMonth />
        </Section>

        {/* V. The band. */}
        <Section id="band" tone="panel">
          <SectionHeader title="What we’re making" />
          <div className="grid items-center gap-x-14 gap-y-10 md:grid-cols-[1.2fr_1fr]">
            <figure className="space-y-3">
              <img
                src={band.image}
                width={1580}
                height={780}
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
                A soft silicone band in five designs. It has no GPS and no
                battery, and it works without a subscription. We plan to sell
                one extra, an alert when the band is scanned. We haven&rsquo;t
                tested that yet.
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
        <Section id="how">
          <div className="grid items-center gap-x-16 gap-y-10 md:grid-cols-[1fr_1.1fr]">
            <div className="space-y-6">
              <SectionHeader title="How a helper reads it" />
              <Body className="max-w-prose">
                You write the card, and it&rsquo;s saved on a small NFC tag in
                the band. A phone held close powers the tag and reads it. Phones
                differ in how well they do that, so there&rsquo;s also a QR code
                on the outside that any phone camera can scan.
                <Ref n={10} />
              </Body>
              <Body size="sm" tone="muted" className="max-w-prose">
                Sam and this card are made up. The phone is a 3D model, and
                we&rsquo;re still testing the tap on real ones.
              </Body>
            </div>
            <PhoneFilm className="mx-auto max-w-lg" />
          </div>
        </Section>

        {/* VII. What would falsify this. */}
        <Section id="falsify" tone="panel">
          <SectionHeader
            title="What would prove us wrong"
            lead="The numbers above are published research. The idea that a softer band the wearer picks will stay on is our guess. Any of these would count against it."
          />
          <ul className="max-w-prose list-disc space-y-4 pl-5 marker:text-muted">
            {FALSIFIERS.map((text) => (
              <Body as="li" key={text}>
                {text}
              </Body>
            ))}
          </ul>
          <Callout tone="mark" title="What we haven&rsquo;t confirmed">
            We think people take IDs off because of how they feel and look. That
            comes from more than 30 student interviews and a caregiver survey
            that closed on December 18, 2026. We&rsquo;re still going through
            the answers, so it&rsquo;s marked as pending in the sources.
          </Callout>
        </Section>

        {/* Notes. Every claim above points here. */}
        <Section id="notes">
          <SectionHeader title="Sources" />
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
