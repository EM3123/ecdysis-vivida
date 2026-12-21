import { useRef, useState } from "react";
import { motion } from "framer-motion";
import { EyeOff, Hand, Nfc, PhoneOff, QrCode } from "lucide-react";
import Band from "./Band.jsx";
import ContentsMenu from "./ContentsMenu.jsx";
import DotGrid from "./DotGrid.jsx";
import Footer from "./Footer.jsx";
import Header from "./Header.jsx";
import ParadoxDiagram from "./ParadoxDiagram.jsx";
import PresentBiasChart from "./PresentBiasChart.jsx";
import ScrollProgress from "./ScrollProgress.jsx";
import SectionRail from "./SectionRail.jsx";
import SourceTools from "./SourceTools.jsx";
import { ScaleRule } from "./SnakeSkin.jsx";
import { SECTIONS } from "./sections.js";
import { SPECIES } from "./species.js";
import { NOTES } from "./notes.js";
import { useActiveSection } from "./useActiveSection.js";
import { VIEWPORT, draw, item, reveal, stagger } from "./motion.js";
import Callout from "../ui/Callout.jsx";
import Card from "../ui/Card.jsx";
import { ToggleChip } from "../ui/Form.jsx";
import Section, { SectionHeader } from "../ui/Section.jsx";
import { Badge, Stat } from "../ui/Badge.jsx";
import { Tabs, TabPanel } from "../ui/Tabs.jsx";
import { Body, Display, Label, Lead } from "../ui/Type.jsx";
import { statusTone } from "../ui/logic.js";

// The evidence. Every claim on this page is a note, every note has a source, and
// the sources can be copied or downloaded from the page itself. The copy follows
// Pitch 2.0: the audience is the caregiver of an autistic or nonverbal child, or of
// a person with dementia, and the argument is that an identification only works if
// it stays on.

const Reveal = ({ children, variants = reveal, className = "" }) => (
  <motion.div
    className={className}
    variants={variants}
    initial="hidden"
    whileInView="show"
    viewport={VIEWPORT}
  >
    {children}
  </motion.div>
);

/** The superscript that points from a sentence to its note. */
const Ref = ({ n }) => (
  <a
    href={`#note-${n}`}
    className="ml-0.5 align-super font-mono text-[0.68em] text-mark no-underline hover:underline"
    aria-label={`Note ${n}`}
  >
    [{n}]
  </a>
);

// Pitch 2.0, slide 5: an ID only works if it stays on, and there are three reasons
// it comes off. None of them is that the caregiver misunderstood.
const MECHANISMS = [
  {
    id: "sensory",
    label: "It feels wrong",
    icon: Hand,
    finding:
      "Children with sensory sensitivities take off things that bother their skin, and so do people with dementia.",
    mechanism:
      "A rough texture, a seam, some weight or a hard edge on the wrist can feel unbearable to them. An engraved steel plate on a woven strap has all four.",
    consequence:
      "The ID comes off in the first hour and isn't put back on. The family has already paid for it, so sales figures don't show that the child isn't wearing it.",
    implication:
      "We're making the band from soft silicone, with no metal, seams or hard edges.",
    ref: 8,
  },
  {
    id: "stigma",
    label: "It looks medical",
    icon: EyeOff,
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
    icon: PhoneOff,
    finding:
      "Toddlers don't carry phones, and a person with dementia who has walked out of the house usually doesn't have one either.",
    mechanism:
      "Apps and trackers need a charged device on the person who is lost. Small children and people with dementia often don't have one, and a tracker with a dead battery can't send a location.",
    consequence:
      "Trackers work best for people who carry and charge them reliably. The people most likely to wander often don't do that.",
    implication:
      "We put the information on a band that has no battery.",
  },
];

const STEPS = [
  {
    n: "1",
    title: "Set it up",
    body: "A caregiver writes the name, what a helper should know, and who to call. It is saved on the band.",
  },
  {
    n: "2",
    title: "Wear it",
    body: "The band is soft silicone with no metal, in a design the wearer picked. It's meant to be worn all day.",
  },
  {
    n: "3",
    title: "Tap or scan",
    body: "A helper holds a phone near the band or scans its QR code, and the card opens without an app.",
  },
  {
    n: "4",
    title: "Get an alert (planned)",
    body: "We're planning an optional paid alert that tells the caregiver when the band is scanned. It still has to be tested.",
  },
];

const FALSIFIERS = [
  "Caregivers tell us their child goes without an ID because of cost, or because they had never heard of one. That would mean comfort and stigma are the wrong explanation, and a cheaper ordinary band would be enough.",
  "A wear test over several weeks shows the soft band is worn no more than an engraved one. That would mean comfort isn't what decides whether an ID stays on.",
  "In timed tests, responders don't recognise the band as carrying medical information, or they reach it more slowly than they read an engraving.",
  "Clinics decline to hand bands to families at diagnosis. We would then have to sell online and compete with Road ID on price.",
];

const TABS = MECHANISMS.map((m) => ({
  id: m.id,
  label: m.label,
  icon: m.icon,
}));

export default function VividaEducational() {
  const [activeTab, setActiveTab] = useState("sensory");
  const [colorway, setColorway] = useState(SPECIES[0].key);
  const heroRef = useRef(null);
  const activeSection = useActiveSection(SECTION_IDS);
  const species = SPECIES.find((s) => s.key === colorway) ?? SPECIES[0];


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
      <Header
        sub="Evidence"
        right={<ContentsMenu active={activeSection} onJump={jumpTo} />}
      />

      <main id="top" className="flex-1">
        {/* Hero. The claim, and the object that the claim is about. */}
        <Section
          ref={heroRef}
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
          innerClassName="grid items-center gap-12 md:grid-cols-[1fr_auto]"
        >
          <div className="space-y-8">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8 }}
            >
              <Badge tone="muted">The evidence</Badge>
            </motion.div>
            <Display as="h1" size="xl">
              Why medical IDs
              <br />
              <span className="text-muted">come off</span>
            </Display>
            <Lead>
              Many people who wander can&rsquo;t say who they are, and most
              autistic children don&rsquo;t wear an ID. This page covers three
              reasons we think explain it. Medical IDs can be uncomfortable,
              they look medical, and apps need a phone that the person often
              isn&rsquo;t carrying.
            </Lead>
            <motion.div
              variants={draw}
              initial="hidden"
              animate="show"
              transition={{ delay: 0.6 }}
              className="origin-left"
            >
              <ScaleRule id="skin-rule-hero" color="#57527a" opacity={0.8} />
            </motion.div>
          </div>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.25 }}
            className="mx-auto w-48 md:w-60"
          >
            <Band species={SPECIES[0]} />
          </motion.div>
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
            <Reveal className="space-y-8">
              <SectionHeader
                label="I · Wandering"
                title="About 1 in 2 autistic children try to wander from safety"
              />
              <div className="grid grid-cols-2 gap-8">
                <Stat
                  label="Autistic children who tried to wander off after age four"
                  value="49%"
                  note={
                    <>
                      Anderson and colleagues.
                      <Ref n={1} />
                    </>
                  }
                />
                <Stat
                  label="Children who went missing and had a close call with traffic"
                  value="65%"
                  note={
                    <>
                      Anderson and colleagues.
                      <Ref n={2} />
                    </>
                  }
                />
              </div>
              <Callout tone="alert" title="When the child can&rsquo;t speak">
                A child who can&rsquo;t speak can&rsquo;t tell a helper their
                name, their condition or who to call. The helper has to work out
                who they are first.
              </Callout>
            </Reveal>
            <Reveal className="space-y-4">
              <Label as="p">Out of 100 autistic children</Label>
              <DotGrid />
              <Body size="sm" tone="muted" className="max-w-xs">
                24% of caregivers surveyed use an ID bracelet or shoe tag, 7%
                use MedicAlert and 6% use a GPS tracker.
                <Ref n={3} /> Most of the children don&rsquo;t wear an ID.
              </Body>
            </Reveal>
          </div>
        </Section>

        {/* II. Dementia. */}
        <Section id="dementia">
          <SectionHeader
            label="II · Dementia"
            title="7.4 million Americans live with Alzheimer's, and many of them wander too"
            lead={
              <>
                <Ref n={4} /> Rowe and colleagues studied 325 people with
                dementia who went missing. About 30% were found dead.
                <Ref n={5} /> The authors suggested an ID bracelet.
              </>
            }
          />
          <Reveal>
            <Card
              tone="panel"
              padding="lg"
              className="max-w-reading border-l-4 border-l-accent-fill"
            >
              <p className="font-display text-2xl leading-snug text-strong">
                &ldquo;Even a bracelet with essential information would be
                helpful.&rdquo;
              </p>
              <p className="mt-4 font-mono text-xs text-muted">
                Rowe et al., BMC Geriatrics, 2011
              </p>
            </Card>
          </Reveal>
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
            label="III · Why IDs come off"
            title="Three reasons people go without an ID"
            lead="The first two are about IDs that a family owns but the person won't wear. The third is about apps and trackers."
          />
          <Reveal>
            <Tabs
              label="Reasons people go without an ID"
              idPrefix="mech"
              items={TABS}
              value={activeTab}
              onChange={setActiveTab}
            />
          </Reveal>
          {MECHANISMS.map((m) => (
            <TabPanel
              key={m.id}
              idPrefix="mech"
              id={m.id}
              active={activeTab === m.id}
              className="pt-10"
            >
              <motion.div
                key={m.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
                className="space-y-10"
              >
                <Lead
                  tone="strong"
                  className="max-w-reading font-display text-2xl leading-snug"
                >
                  {m.finding}
                  {m.ref && <Ref n={m.ref} />}
                </Lead>
                <motion.ul
                  variants={stagger(0.06)}
                  initial="hidden"
                  animate="show"
                  className="grid gap-5 md:grid-cols-3"
                >
                  <motion.li variants={item}>
                    <Card padding="sm" className="h-full space-y-3">
                      <Label as="p">Why it happens</Label>
                      <Body size="sm">{m.mechanism}</Body>
                    </Card>
                  </motion.li>
                  <motion.li variants={item}>
                    <Card padding="sm" className="h-full space-y-3">
                      <Label as="p">What it leads to</Label>
                      <Body size="sm">{m.consequence}</Body>
                    </Card>
                  </motion.li>
                  <motion.li variants={item}>
                    <Card
                      padding="sm"
                      tone="night"
                      className="h-full space-y-3"
                    >
                      <Label as="p" tone="onNightMuted">
                        What we&rsquo;re doing
                      </Label>
                      <Body size="sm" tone="onNight">
                        {m.implication}
                      </Body>
                    </Card>
                  </motion.li>
                </motion.ul>
                {m.id === "sensory" && <PresentBiasChart />}
              </motion.div>
            </TabPanel>
          ))}
        </Section>

        {/* IV. The loop it creates. */}
        <Section id="loop">
          <SectionHeader
            label="IV · After the purchase"
            title="What happens after a family buys an ID"
          />
          <Reveal>
            <Card padding="md" className="overflow-x-auto">
              <div className="min-w-[680px]">
                <ParadoxDiagram />
              </div>
            </Card>
          </Reveal>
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
            label="V · The band"
            title="A soft band the wearer chooses"
            lead="There are five designs, and the wearer picks one."
          />
          <div className="grid items-center gap-12 md:grid-cols-[auto_1fr]">
            <motion.div
              key={species.key}
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.45 }}
              className="mx-auto w-52 md:w-64"
            >
              <Band species={species} />
            </motion.div>
            <div className="space-y-6">
              <div
                role="group"
                aria-label="Choose a design"
                className="flex flex-wrap gap-3"
              >
                {SPECIES.map((s) => (
                  <ToggleChip
                    key={s.key}
                    selected={s.key === colorway}
                    onSelect={() => setColorway(s.key)}
                    swatch={s.color}
                  >
                    {s.name}
                  </ToggleChip>
                ))}
              </div>
              <div className="space-y-2">
                <Display as="h3" size="s">
                  {species.name}
                </Display>
                <Body size="sm" tone="muted" className="max-w-sm">
                  {species.note}
                </Body>
              </div>
            </div>
          </div>
          <Reveal>
            <Callout tone="mark" title="Tracking and subscriptions">
              Vivida isn&rsquo;t a tracker. It has no GPS and no battery, and it
              works without a subscription. We plan to offer one paid extra, an
              alert to the caregiver when the band is scanned. It still has to
              be tested.
            </Callout>
          </Reveal>
        </Section>

        {/* VI. How it works. */}
        <Section id="how" tone="panel">
          <SectionHeader
            label="VI · How it works"
            title="How a caregiver sets it up and a helper reads it"
          />
          <motion.ol
            variants={stagger(0.08)}
            initial="hidden"
            whileInView="show"
            viewport={VIEWPORT}
            className="grid gap-5 sm:grid-cols-2"
          >
            {STEPS.map((s) => (
              <motion.li key={s.n} variants={item}>
                <Card padding="md" className="flex h-full gap-5">
                  <span className="font-display text-4xl font-medium leading-none text-accent">
                    {s.n}
                  </span>
                  <div className="space-y-2">
                    <h3 className="text-xl">{s.title}</h3>
                    <Body size="sm" tone="muted">
                      {s.body}
                    </Body>
                  </div>
                </Card>
              </motion.li>
            ))}
          </motion.ol>
          <Reveal className="grid gap-5 md:grid-cols-2">
            <Card padding="md" className="space-y-3">
              <Nfc size={22} aria-hidden="true" className="text-accent" />
              <h3 className="text-xl">NFC tag, the main way to read it</h3>
              <Body size="sm" tone="muted">
                The tag has no battery. A phone held close powers it, and it
                works with no signal. Phones differ in how well they read NFC,
                so the band also has a QR code.
                <Ref n={10} />
              </Body>
            </Card>
            <Card padding="md" className="space-y-3">
              <QrCode size={22} aria-hidden="true" className="text-accent" />
              <h3 className="text-xl">Interior QR code, the backup</h3>
              <Body size="sm" tone="muted">
                The code is printed on the band and kept large. A phone camera
                can read it, even if NFC is switched off.
              </Body>
            </Card>
          </Reveal>
        </Section>

        {/* VII. What would falsify this. */}
        <Section id="falsify">
          <SectionHeader
            label="VII · What would prove us wrong"
            title="Results that would count against our idea"
            lead="The figures above come from published research. Our idea that a softer band the wearer chooses will stay on is still a hypothesis. Any of these results would count against it."
          />
          <motion.ol
            variants={stagger(0.1)}
            initial="hidden"
            whileInView="show"
            viewport={VIEWPORT}
            className="max-w-reading space-y-5"
          >
            {FALSIFIERS.map((text, i) => (
              <motion.li key={text} variants={item} className="flex gap-5">
                <span className="shrink-0 pt-1 font-mono text-sm text-accent">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <Body size="sm">{text}</Body>
              </motion.li>
            ))}
          </motion.ol>
          <Callout tone="mark" title="What we haven&rsquo;t confirmed">
            The wandering and dementia figures are published research. Our claim
            that people take IDs off because of comfort and stigma rests on
            interviews and a caregiver survey that closed on December 18.
            We&rsquo;re still reviewing the results, so the claim is marked
            pending in the notes until we&rsquo;ve checked them.
          </Callout>
        </Section>

        {/* Notes. Every claim above points here. */}
        <Section id="notes" tone="panel">
          <SectionHeader
            label="Notes and sources"
            title="Sources for each claim"
          />
          <SourceTools />
          <ol className="max-w-reading divide-y divide-rule border-y border-rule">
            {NOTES.map((note) => (
              <li
                key={note.id}
                id={`note-${note.id}`}
                className="grid scroll-mt-28 grid-cols-[2.5rem_1fr] gap-3 py-5"
              >
                <span className="pt-0.5 font-mono text-xs text-mark">
                  [{note.id}]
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

      <Footer note="Vivida stores caregiver-entered information on the band and makes it available through NFC or QR. It does not diagnose, treat, monitor or transmit anything, it does not track location, and it makes no FDA clearance claim. Formal regulatory review comes before any commercial release." />
    </div>
  );
}

const SECTION_IDS = SECTIONS.map((s) => s.id);
