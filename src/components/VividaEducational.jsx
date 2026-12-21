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
      "A child with sensory sensitivities takes off anything that bothers their skin. So does a person with dementia.",
    mechanism:
      "A rough texture, a seam, some weight or a hard edge on the wrist can feel unbearable to them, where another child would only find it annoying. An engraved steel plate on a woven strap has all four.",
    consequence:
      "The band comes off in the first hour and stays off. The family has already paid for it, so nothing in the sales figures shows that the child is unprotected.",
    implication:
      "Make it soft: silicone, with no metal, no seam and no hard edge.",
    ref: 8,
  },
  {
    id: "stigma",
    label: "It looks medical",
    icon: EyeOff,
    finding:
      "A medical device that people can see marks the wearer as different, and many people refuse to wear one for that reason.",
    mechanism:
      "Shinohara and Wobbrock found that what an assistive device says about its wearer affects whether they use it more than how well it works. Everyone in the room can read a medical ID, and it tells them about a diagnosis before the wearer has spoken.",
    consequence:
      "Older kids won't wear something that singles them out at school.",
    implication:
      "Let them choose the design, so the band is something they picked and wear like any other bracelet.",
    ref: 6,
  },
  {
    id: "phone",
    label: "A phone isn't there",
    icon: PhoneOff,
    finding:
      "A toddler doesn't carry a phone. A person with dementia who has walked out of the house usually doesn't either.",
    mechanism:
      "Apps and trackers need a charged device on the person who is lost. Small children and people with dementia often don't have one, and a tracker with a dead battery tells a searcher nothing.",
    consequence:
      "Trackers work best for people who carry and charge them reliably, and the people most likely to wander often don't.",
    implication:
      "Put the information on the body, in something with no battery.",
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
    body: "The band is soft silicone with no metal, in a design they picked, so they can wear it all day.",
  },
  {
    n: "3",
    title: "Tap or scan",
    body: "Whoever finds them holds a phone near the band, or points a camera at its QR code, and the card opens with no app.",
  },
  {
    n: "4",
    title: "Get alerted",
    body: "This part is optional and still being tested: a paid alert that tells the caregiver when the band is scanned.",
  },
];

const FALSIFIERS = [
  "Caregivers say their child goes without an ID because of cost, or because they had never heard of one. Comfort and stigma would then be the wrong explanation, and a cheaper ordinary band would do.",
  "A wear test over several weeks shows the soft band is worn no more than an engraved one. Comfort would then not be what decides it.",
  "In timed tests, responders don't recognise the band as carrying medical information, or they reach it more slowly than they read an engraving.",
  "Clinics decline to hand bands to families at diagnosis. Vivida would then be one more band sold online, competing with Road ID on price.",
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
              An ID only works
              <br />
              <span className="text-muted">if it stays on.</span>
            </Display>
            <Lead>
              The people most likely to wander are often the least able to say
              who they are, and most of them wear no ID. The research on this
              page points to three reasons: the ID is uncomfortable, it looks
              medical, and nobody has a phone on them when it counts.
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
                title="About 1 in 2 autistic children try to wander from safety."
              />
              <div className="grid grid-cols-2 gap-8">
                <Stat
                  label="Attempt elopement after age four"
                  value="49%"
                  note={
                    <>
                      Anderson and colleagues.
                      <Ref n={1} />
                    </>
                  }
                />
                <Stat
                  label="Of those who went missing, a traffic close call"
                  value="65%"
                  note={
                    <>
                      Anderson and colleagues.
                      <Ref n={2} />
                    </>
                  }
                />
              </div>
              <Callout tone="alert" title="What the finder has to work with">
                A child who is found and can&rsquo;t speak gives a stranger no
                name, no condition and no number to call. The first minutes go
                to working out who they are.
              </Callout>
            </Reveal>
            <Reveal className="space-y-4">
              <Label as="p">Every 100 autistic children</Label>
              <DotGrid />
              <Body size="sm" tone="muted" className="max-w-xs">
                24% of caregivers surveyed use an ID bracelet or shoe tag, 7%
                MedicAlert, 6% a GPS tracker.
                <Ref n={3} /> The rest wear nothing.
              </Body>
            </Reveal>
          </div>
        </Section>

        {/* II. Dementia. */}
        <Section id="dementia">
          <SectionHeader
            label="II · It does not stop with kids"
            title="7.4 million Americans live with Alzheimer's, and many of them wander too."
            lead={
              <>
                <Ref n={4} /> Rowe and colleagues studied 325 people with
                dementia who went missing. About 30% were found dead.
                <Ref n={5} /> The authors recommended something simple.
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
            title="Three reasons medical IDs come off"
            lead="In each case the family already owns an ID, and it still isn't on the wrist."
          />
          <Reveal>
            <Tabs
              label="Why medical IDs are removed"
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
                      <Label as="p">Mechanism</Label>
                      <Body size="sm">{m.mechanism}</Body>
                    </Card>
                  </motion.li>
                  <motion.li variants={item}>
                    <Card padding="sm" className="h-full space-y-3">
                      <Label as="p">How it shows up</Label>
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
                        Design implication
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
            label="IV · The loop it creates"
            title="The ID gets bought, and then it comes off in the first hour"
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
            title="A band they choose, soft enough to keep on"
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
            <Callout tone="mark" title="What it deliberately is not">
              Vivida is not a tracker. It has no GPS and no battery, and it works
              without a subscription. The one paid extra is an alert to the
              caregiver when the band is scanned, which is still to be tested.
            </Callout>
          </Reveal>
        </Section>

        {/* VI. How it works. */}
        <Section id="how" tone="panel">
          <SectionHeader
            label="VI · How it works"
            title="Four steps, and no app for the person who finds them"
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
              <h3 className="text-xl">NFC tap, primary</h3>
              <Body size="sm" tone="muted">
                A tag with no battery, read when a phone is held close. The phone
                powers it, so it works with no signal. Phones differ in how well
                they read it, so there is a second way.
                <Ref n={10} />
              </Body>
            </Card>
            <Card padding="md" className="space-y-3">
              <QrCode size={22} aria-hidden="true" className="text-accent" />
              <h3 className="text-xl">Interior QR, fallback</h3>
              <Body size="sm" tone="muted">
                Printed on the band and kept large. A phone camera reads it,
                including on phones with NFC switched off.
              </Body>
            </Card>
          </Reveal>
        </Section>

        {/* VII. What would falsify this. */}
        <Section id="falsify">
          <SectionHeader
            label="VII · What would falsify this"
            title="What would prove this wrong"
            lead="The figures above come from published research. The design idea built on them is still a hypothesis, and these results would defeat it."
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
          <Callout tone="mark" title="Honest about">
            The wandering and dementia figures are published research. The claim
            that comfort and stigma drive removal rests on interviews and a
            caregiver survey that closed on December 18. Its results are in review,
            and the claim stays marked pending in the notes until they are checked.
          </Callout>
        </Section>

        {/* Notes. Every claim above points here. */}
        <Section id="notes" tone="panel">
          <SectionHeader
            label="Notes and sources"
            title="Where each claim comes from"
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
