import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { MotionConfig, motion, useScroll, useTransform } from "framer-motion";
import {
  Activity,
  Hand,
  Nfc,
  PhoneOff,
  QrCode,
  ShieldAlert,
  TriangleAlert,
  EyeOff,
} from "lucide-react";
import AsciiSkin from "./AsciiSkin.jsx";
import Band from "./Band.jsx";
import ContentsMenu from "./ContentsMenu.jsx";
import MotionToggle from "./MotionToggle.jsx";
import DotGrid from "./DotGrid.jsx";
import ParadoxDiagram from "./ParadoxDiagram.jsx";
import PresentBiasChart from "./PresentBiasChart.jsx";
import ScrollProgress from "./ScrollProgress.jsx";
import SectionRail from "./SectionRail.jsx";
import { ScaleRule } from "./SnakeSkin.jsx";
import { SECTIONS } from "./sections.js";
import { SPECIES } from "./species.js";
import { NOTES } from "./notes.js";
import { useActiveSection } from "./useActiveSection.js";
import { VIEWPORT, draw, item, reveal, revealSlow, stagger } from "./motion.js";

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

const Stagger = ({ children, gap = 0.08, delay = 0, className = "", as }) => {
  const Tag = as ? motion[as] : motion.div;
  return (
    <Tag
      className={className}
      variants={stagger(gap, delay)}
      initial="hidden"
      whileInView="show"
      viewport={VIEWPORT}
    >
      {children}
    </Tag>
  );
};

const Ref = ({ n, tone = "light" }) => (
  <a
    href={`#note-${n}`}
    className={`ml-0.5 align-super font-sans text-[0.6em] no-underline hover:underline ${
      tone === "dark" ? "text-gold-600" : "text-gold-800"
    }`}
    aria-label={`See note ${n}`}
  >
    [{n}]
  </a>
);

const SectionLabel = ({ children, tone = "light" }) => (
  <h2
    className={`font-sans text-sm tracking-widest uppercase ${
      tone === "dark" ? "text-gold-600" : "text-ash-600"
    }`}
  >
    {children}
  </h2>
);

// Pitch 2.0, slide 5: an ID only works if it stays on, and there are three
// reasons it comes off. None of them is that the caregiver misunderstood.
const MECHANISMS = {
  sensory: {
    label: "It feels wrong",
    icon: Hand,
    finding:
      "A child with sensory sensitivities will remove anything that bothers their skin, and so will a person with dementia.",
    mechanism:
      "This is not a preference that can be argued with. Texture, seams, weight and a hard edge against the wrist are experienced as intolerable rather than as mildly annoying, and the response is to take the thing off. An engraved steel plate on a woven strap is close to the worst possible object to hand someone in that position.",
    consequence:
      "The band is removed in the first hour and never goes back on. The purchase already happened, so the sale looks fine and the protection does not exist.",
    implication:
      "Make the object soft. Silicone, no metal, no seam, nothing with an edge. This is the reason the spec says no metal rather than better metal.",
    ref: 8,
  },
  stigma: {
    label: "It looks medical",
    icon: EyeOff,
    finding:
      "Visible assistive and medical devices mark the wearer as different, and people refuse them for exactly that reason.",
    mechanism:
      "Shinohara and Wobbrock found that the social meaning of an assistive device drives adoption more than its function does. A medical ID is read by everyone in the room, not only by a responder, and it announces a diagnosis before the wearer has said anything.",
    consequence:
      "Older kids in particular will not wear something that marks them out at school. The object becomes a thing done to them rather than a thing they own.",
    implication:
      "Let them choose the design. A band a child picked is theirs; a band they were issued is a label. That difference is most of the adherence.",
    ref: 6,
  },
  phone: {
    label: "A phone isn't there",
    icon: PhoneOff,
    finding:
      "A toddler does not carry a phone, and neither does a person with dementia who has walked out of the house.",
    mechanism:
      "Every app-based and tracker-based answer assumes a charged, carried, unlocked device on the person who is lost. For this population that assumption fails in the normal case rather than the edge case, and a tracker with a flat battery is indistinguishable from no tracker.",
    consequence:
      "The category's digital answers protect the people least likely to need them, and miss the people most likely to wander.",
    implication:
      "Put the information on the body, in something passive. No battery to go flat, no account to lapse, no signal to lose.",
  },
};

const TAB_ORDER = Object.keys(MECHANISMS);
const SECTION_IDS = SECTIONS.map((s) => s.id);

// Pitch 2.0, slide 7.
const STEPS = [
  {
    n: "1",
    title: "Set it up",
    body: "A caregiver writes the name, the condition and who to call. It is written to the band itself, not to an account on our server.",
  },
  {
    n: "2",
    title: "Wear it",
    body: "Soft silicone, no metal, in a design they picked. Comfortable enough to stay on all day, which is the only test that matters.",
  },
  {
    n: "3",
    title: "Tap or scan",
    body: "Whoever finds them holds a phone near the band, or points a camera at the QR code inside it. The information opens in seconds with nothing to install.",
  },
  {
    n: "4",
    title: "Get alerted",
    body: "Optional, and the only part that costs anything ongoing: the caregiver hears the moment the band is scanned. Still to be tested.",
  },
];

const FALSIFIERS = [
  "Caregivers in the survey say the reason their child goes without an ID is cost or awareness rather than comfort or stigma. The sensory and identity argument would then be the wrong diagnosis, and a cheaper conventional band would do.",
  "A multi-week wear test shows no higher wear rate for the soft band than for an engraved one. Comfort would not be the binding constraint, and the whole design premise falls.",
  "Responders in timed testing do not recognise the band as carrying medical information, or reach the payload more slowly than they read an engraving. Discretion would then be bought at the cost of the function.",
  "Clinics decline to hand bands to families at diagnosis. The give-one channel is the distribution thesis, and without it this is a direct-to-consumer product competing on price with Road ID.",
];

export default function VividaEducational() {
  const [activeTab, setActiveTab] = useState("sensory");
  const [colorway, setColorway] = useState(SPECIES[0].key);
  const heroRef = useRef(null);

  const active = MECHANISMS[activeTab];
  const species = SPECIES.find((s) => s.key === colorway) ?? SPECIES[0];
  const activeSection = useActiveSection(SECTION_IDS);

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const skinY = useTransform(scrollYProgress, [0, 1], [0, 90]);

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

  const onTabKeyDown = (event) => {
    const step =
      event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    event.preventDefault();
    const next =
      (TAB_ORDER.indexOf(activeTab) + step + TAB_ORDER.length) %
      TAB_ORDER.length;
    setActiveTab(TAB_ORDER[next]);
    document.getElementById(`tab-${TAB_ORDER[next]}`)?.focus();
  };

  const onColorwayKeyDown = (event) => {
    const step =
      event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    event.preventDefault();
    const idx = SPECIES.findIndex((s) => s.key === colorway);
    const next = (idx + step + SPECIES.length) % SPECIES.length;
    setColorway(SPECIES[next].key);
    document.getElementById(`colorway-${SPECIES[next].key}`)?.focus();
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-bone-100 font-serif text-ink-800 selection:bg-gold-600/40">
        <ScrollProgress />
        <SectionRail active={activeSection} onJump={jumpTo} />

        <nav className="fixed top-0 z-50 w-full border-b border-bone-200 bg-bone-100/85 backdrop-blur-md">
          <div className="mx-auto flex h-16 max-w-4xl items-center justify-between px-6 font-sans">
            <Link to="/" className="flex items-center gap-3">
              <span className="text-sm font-semibold tracking-widest uppercase">
                Vivida
              </span>
              <span className="text-gold-800">/</span>
              <span className="text-sm tracking-wide text-ash-600">
                Evidence
              </span>
            </Link>
            <div className="flex items-center gap-4">
              <Link
                to="/consumer"
                className="text-xs tracking-widest text-ash-600 uppercase transition-colors hover:text-ink-800"
              >
                The band
              </Link>
              <MotionToggle />
              <ContentsMenu active={activeSection} onJump={jumpTo} />
            </div>
          </div>
        </nav>

        <section
          id="top"
          ref={heroRef}
          className="relative overflow-hidden px-6 pt-40 pb-20"
        >
          <motion.div
            style={{ y: skinY }}
            className="pointer-events-none absolute inset-x-0 -top-20 h-[140%]"
          >
            <AsciiSkin
              color="#57527a"
              opacity={0.1}
              snakeColor="#2bb5a0"
              snakeOpacity={0.5}
              snakes={4}
              cell={11}
            />
          </motion.div>

          <div className="relative mx-auto grid max-w-4xl gap-12 md:grid-cols-[1fr_auto] md:items-center">
            <div className="space-y-8">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 1 }}
                className="inline-flex items-center gap-2 border border-bone-200 bg-bone-50 px-3 py-1 font-sans text-xs tracking-widest text-ink-600 uppercase"
              >
                <Activity size={14} />
                <span>The evidence</span>
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.2 }}
                className="text-5xl leading-[1.1] font-light tracking-tight text-ink-900 md:text-6xl"
              >
                An ID only works
                <br />
                <span className="text-ash-500">if it stays on.</span>
              </motion.h1>

              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.8, delay: 0.4 }}
                className="max-w-xl text-xl leading-relaxed text-ash-600"
              >
                The people most likely to wander are the least able to say who
                they are. Most of them wear nothing, and the reasons are not
                cost or ignorance. They are comfort, stigma, and the fact that a
                phone is never where it is needed.
              </motion.p>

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
              initial={{ opacity: 0, scale: 0.9, rotate: -8 }}
              animate={{ opacity: 1, scale: 1, rotate: 0 }}
              transition={{
                duration: 1.1,
                delay: 0.35,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="mx-auto w-48 md:w-60"
            >
              <Band species={SPECIES[0]} />
            </motion.div>
          </div>
        </section>

        <section
          id="wandering"
          className="border-y border-bone-200 bg-bone-50 px-6 py-24 relative isolate overflow-hidden"
        >
          <AsciiSkin
            className="-z-10"
            color="#57527a"
            opacity={0.1}
            snakeColor="#2bb5a0"
            snakeOpacity={0.7}
            snakes={4}
            cell={11}
          />

          <div className="mx-auto max-w-4xl">
            <Reveal>
              <SectionLabel>I. Wandering</SectionLabel>
            </Reveal>

            <div className="mt-12 grid items-start gap-16 md:grid-cols-2">
              <Reveal>
                <div className="space-y-6">
                  <p className="text-3xl leading-snug font-light text-ink-900">
                    About 1 in 2 autistic children try to wander from safety.
                  </p>
                  <p className="text-lg leading-relaxed text-ash-600">
                    Anderson and colleagues put attempted elopement after age
                    four at 49%.
                    <Ref n={1} /> Among the children who actually went missing,
                    65% had a close call with traffic and 24% with drowning.
                    <Ref n={2} /> These are not rare outcomes at the tail of a
                    distribution. They are the ordinary consequence of a child
                    who cannot be asked where they live.
                  </p>
                  <div className="border border-bone-200 bg-bone-100 p-6">
                    <ShieldAlert className="mb-3 text-coral-700" size={22} />
                    <h3 className="font-sans text-base font-semibold">
                      What the finder has to work with
                    </h3>
                    <p className="mt-2 font-sans text-sm leading-relaxed text-ash-600">
                      A child who is found and cannot speak gives a stranger
                      nothing to act on. No name, no condition, no number to
                      call. The gap is not in the emergency response, it is in
                      the ten seconds before anyone knows who they are.
                    </p>
                  </div>
                </div>
              </Reveal>

              <Reveal>
                <div className="space-y-3">
                  <p className="font-sans text-xs tracking-widest text-ash-600 uppercase">
                    Every 100 autistic children
                  </p>
                  <DotGrid />
                  <p className="max-w-xs font-sans text-xs leading-relaxed text-ash-600">
                    24% of caregivers surveyed use an ID bracelet or shoe tag,
                    7% MedicAlert, 6% a GPS tracker.
                    <Ref n={3} /> The rest wear nothing.
                  </p>
                </div>
              </Reveal>
            </div>
          </div>
        </section>

        <section
          id="dementia"
          className="px-6 py-24 relative isolate overflow-hidden"
        >
          <AsciiSkin
            className="-z-10"
            color="#57527a"
            opacity={0.1}
            snakeColor="#ff6a4d"
            snakeOpacity={0.65}
            snakes={4}
            cell={11}
          />

          <div className="mx-auto max-w-4xl space-y-10">
            <Reveal>
              <SectionLabel>II. It doesn't stop with kids</SectionLabel>
              <h3 className="mt-8 max-w-2xl text-3xl leading-snug font-light text-ink-900">
                7.4 million Americans live with Alzheimer's, and many of them
                wander too.
              </h3>
              <p className="mt-6 max-w-2xl text-lg leading-relaxed text-ash-600">
                <Ref n={4} /> Rowe and colleagues studied 325 people with
                dementia who went missing. About 30% were found dead.
                <Ref n={5} /> Their conclusion was not that the search needed
                better technology.
              </p>
            </Reveal>
            <Reveal>
              <blockquote className="max-w-2xl border-l-2 border-coral pl-6">
                <p className="text-2xl leading-snug font-light text-ink-900">
                  "Even a bracelet with essential information would be helpful."
                </p>
                <footer className="mt-3 font-sans text-xs text-ash-600 relative isolate overflow-hidden">
                  <AsciiSkin
                    className="-z-10"
                    color="#57527a"
                    opacity={0.1}
                    snakeColor="#4257f5"
                    snakeOpacity={0.6}
                    snakes={4}
                    cell={11}
                  />
                  Rowe et al., BMC Geriatrics, 2011. The sample was drawn from
                  news reports, which over-represents severe outcomes.
                </footer>
              </blockquote>
            </Reveal>
          </div>
        </section>

        <section
          id="comes-off"
          className="border-y border-bone-200 bg-bone-50 px-6 py-24 relative isolate overflow-hidden"
        >
          <AsciiSkin
            className="-z-10"
            color="#57527a"
            opacity={0.1}
            snakeColor="#2bb5a0"
            snakeOpacity={0.7}
            snakes={4}
            cell={11}
          />

          <div className="mx-auto max-w-4xl space-y-12">
            <Reveal>
              <SectionLabel>III. Why IDs come off</SectionLabel>
              <h3 className="mt-8 max-w-2xl text-3xl leading-snug font-light text-ink-900">
                Three reasons, and not one of them is that the caregiver didn't
                know.
              </h3>
              <p className="mt-6 max-w-2xl text-lg leading-relaxed text-ash-600">
                This is why awareness campaigns have never moved the number. The
                family already bought one.
              </p>
            </Reveal>

            <Reveal>
              <div className="font-sans">
                <div
                  role="tablist"
                  aria-label="Why medical IDs are removed"
                  className="flex flex-wrap gap-2 border-b border-bone-200 pb-px"
                  onKeyDown={onTabKeyDown}
                >
                  {TAB_ORDER.map((key) => {
                    const tab = MECHANISMS[key];
                    const isActive = key === activeTab;
                    const TabIcon = tab.icon;
                    return (
                      <button
                        key={key}
                        id={`tab-${key}`}
                        role="tab"
                        type="button"
                        aria-selected={isActive}
                        aria-controls="mechanism-panel"
                        tabIndex={isActive ? 0 : -1}
                        onClick={() => setActiveTab(key)}
                        className={`relative -mb-px flex items-center gap-2 px-4 py-3 text-sm tracking-wide transition-colors ${
                          isActive
                            ? "font-medium text-ink-900"
                            : "text-ash-600 hover:text-ink-800"
                        }`}
                      >
                        <TabIcon size={16} />
                        {tab.label}
                        {isActive && (
                          <motion.span
                            layoutId="tab-underline"
                            className="absolute inset-x-0 -bottom-px h-0.5 bg-coral"
                            transition={{
                              type: "spring",
                              stiffness: 420,
                              damping: 34,
                            }}
                          />
                        )}
                      </button>
                    );
                  })}
                </div>

                <motion.div
                  key={activeTab}
                  id="mechanism-panel"
                  role="tabpanel"
                  aria-labelledby={`tab-${activeTab}`}
                  variants={stagger(0.07)}
                  initial="hidden"
                  animate="show"
                  className="grid gap-8 pt-10 md:grid-cols-[auto_1fr]"
                >
                  <motion.div
                    variants={item}
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-bone-200 text-ink-700"
                  >
                    <active.icon size={20} />
                  </motion.div>

                  <div className="space-y-8">
                    <motion.p
                      variants={item}
                      className="font-serif text-2xl leading-snug font-light text-ink-900"
                    >
                      {active.finding}
                      {active.ref && <Ref n={active.ref} />}
                    </motion.p>

                    <div className="grid gap-8 text-sm leading-relaxed sm:grid-cols-3">
                      <motion.div variants={item} className="space-y-2">
                        <span className="block text-xs tracking-widest text-ash-600 uppercase">
                          Mechanism
                        </span>
                        <p className="text-ash-600">{active.mechanism}</p>
                      </motion.div>
                      <motion.div variants={item} className="space-y-2">
                        <span className="block text-xs tracking-widest text-ash-600 uppercase">
                          How it shows up
                        </span>
                        <p className="text-ash-600">{active.consequence}</p>
                      </motion.div>
                      <motion.div variants={item} className="space-y-2">
                        <span className="block text-xs tracking-widest text-gold-800 uppercase">
                          Design implication
                        </span>
                        <p className="text-ink-600">{active.implication}</p>
                      </motion.div>
                    </div>

                    {activeTab === "sensory" && (
                      <motion.div
                        variants={item}
                        className="border-t border-bone-200 pt-8"
                      >
                        <PresentBiasChart />
                      </motion.div>
                    )}
                  </div>
                </motion.div>
              </div>
            </Reveal>
          </div>
        </section>

        <section
          id="loop"
          className="px-6 py-24 relative isolate overflow-hidden"
        >
          <AsciiSkin
            className="-z-10"
            color="#57527a"
            opacity={0.1}
            snakeColor="#ff6a4d"
            snakeOpacity={0.65}
            snakes={4}
            cell={11}
          />

          <div className="mx-auto max-w-4xl space-y-12">
            <Reveal>
              <SectionLabel>IV. The loop it creates</SectionLabel>
              <h3 className="mt-8 max-w-2xl text-3xl leading-snug font-light text-ink-900">
                The purchase is never the failure point. The failure happens in
                the first hour, on the wrist.
              </h3>
            </Reveal>
            <Reveal>
              <div className="overflow-x-auto border border-bone-200 bg-bone-50 p-6 md:p-10">
                <div className="min-w-[680px]">
                  <ParadoxDiagram />
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        <section
          id="band"
          className="relative overflow-hidden border-y border-bone-200 bg-bone-50 px-6 py-28"
        >
          <AsciiSkin
            color="#57527a"
            opacity={0.1}
            snakeColor="#4257f5"
            snakeOpacity={0.4}
            snakes={3}
            cell={11}
          />
          <div className="relative mx-auto max-w-4xl space-y-14">
            <Reveal variants={revealSlow}>
              <SectionLabel>V. The band</SectionLabel>
              <h3 className="mt-8 max-w-3xl text-4xl leading-[1.15] font-light text-ink-900 md:text-5xl">
                Soft enough to forget.
                <br />
                <span className="text-coral-700">
                  Theirs enough to keep on.
                </span>
              </h3>
            </Reveal>

            <div className="grid items-center gap-12 md:grid-cols-[auto_1fr]">
              <motion.div
                key={species.key}
                initial={{ opacity: 0, scale: 0.94 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                className="mx-auto w-52 md:w-60"
              >
                <Band species={species} />
              </motion.div>

              <div className="space-y-6 font-sans">
                <div
                  role="radiogroup"
                  aria-label="Design"
                  className="flex flex-wrap gap-3"
                  onKeyDown={onColorwayKeyDown}
                >
                  {SPECIES.map((s) => {
                    const on = s.key === colorway;
                    return (
                      <button
                        key={s.key}
                        id={`colorway-${s.key}`}
                        type="button"
                        role="radio"
                        aria-checked={on}
                        tabIndex={on ? 0 : -1}
                        onClick={() => setColorway(s.key)}
                        className={`h-9 w-9 rounded-full border transition-transform ${
                          on
                            ? "scale-110 border-coral ring-2 ring-coral/35"
                            : "border-bone-200 hover:scale-105"
                        }`}
                        style={{ backgroundColor: s.color }}
                      >
                        <span className="sr-only">{s.name}</span>
                      </button>
                    );
                  })}
                </div>
                <motion.div
                  key={`${species.key}-copy`}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35 }}
                  className="space-y-2"
                >
                  <h4 className="font-serif text-2xl font-light text-ink-900">
                    {species.name}
                  </h4>
                  <p className="max-w-sm text-sm leading-relaxed text-ash-600">
                    {species.note}
                  </p>
                </motion.div>
              </div>
            </div>

            <Reveal>
              <div className="relative overflow-hidden bg-ink-800 p-8 font-sans">
                <AsciiSkin
                  color="#ffc940"
                  opacity={0.16}
                  snakeColor="#ffc940"
                  snakeOpacity={0.6}
                  snakes={3}
                  cell={10}
                  tone="dark"
                />
                <span className="relative block text-xs tracking-widest text-gold-600 uppercase">
                  What it deliberately is not
                </span>
                <p className="relative mt-4 max-w-3xl text-sm leading-relaxed text-bone-100/80">
                  Not a tracker. There is no live location, no battery and no
                  subscription required to make the band work at all. We cannot
                  see where anyone is, which also means nobody else can. The
                  only optional paid feature is an alert to the caregiver at the
                  moment the band is scanned, and that is still to be tested.
                </p>
              </div>
            </Reveal>
          </div>
        </section>

        <section
          id="how"
          className="border-b border-bone-200 bg-bone-50 px-6 py-24 relative isolate overflow-hidden"
        >
          <AsciiSkin
            className="-z-10"
            color="#57527a"
            opacity={0.1}
            snakeColor="#4257f5"
            snakeOpacity={0.6}
            snakes={4}
            cell={11}
          />

          <div className="mx-auto max-w-4xl space-y-12">
            <Reveal>
              <SectionLabel>VI. How it works</SectionLabel>
              <h3 className="mt-8 max-w-2xl text-3xl leading-snug font-light text-ink-900">
                Four steps, and zero apps for the person who finds them.
              </h3>
            </Reveal>
            <Stagger gap={0.1} className="grid gap-8 font-sans sm:grid-cols-2">
              {STEPS.map((s) => (
                <motion.div
                  key={s.n}
                  variants={item}
                  className="flex gap-5 border border-bone-200 bg-bone-100 p-6"
                >
                  <span className="font-serif text-2xl leading-none font-light text-coral-700">
                    {s.n}
                  </span>
                  <div className="space-y-2">
                    <h4 className="font-semibold">{s.title}</h4>
                    <p className="text-sm leading-relaxed text-ash-600">
                      {s.body}
                    </p>
                  </div>
                </motion.div>
              ))}
            </Stagger>
            <Reveal>
              <div className="grid gap-8 font-sans md:grid-cols-2">
                <div className="h-full space-y-4 border border-bone-200 bg-bone-100 p-8">
                  <Nfc className="text-coral-700" size={24} />
                  <h4 className="text-lg font-semibold">NFC tap, primary</h4>
                  <p className="text-sm leading-relaxed text-ash-600">
                    A passive tag, read on contact with no application installed
                    and no network available. It draws power from the reader's
                    phone, so it works in a stairwell with no signal. Behaviour
                    varies across handsets, which is precisely why it is not the
                    only path.
                    <Ref n={10} />
                  </p>
                </div>
                <div className="h-full space-y-4 border border-bone-200 bg-bone-100 p-8">
                  <QrCode className="text-coral-700" size={24} />
                  <h4 className="text-lg font-semibold">
                    Interior QR, fallback
                  </h4>
                  <p className="text-sm leading-relaxed text-ash-600">
                    Printed on the inner face and kept deliberately large rather
                    than shrunk for the sake of appearance. Any camera resolves
                    it, including on phones where NFC is switched off or
                    unsupported.
                  </p>
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        <section
          id="falsify"
          className="px-6 py-24 relative isolate overflow-hidden"
        >
          <AsciiSkin
            className="-z-10"
            color="#57527a"
            opacity={0.1}
            snakeColor="#2bb5a0"
            snakeOpacity={0.7}
            snakes={4}
            cell={11}
          />

          <div className="mx-auto max-w-4xl space-y-10">
            <Reveal>
              <SectionLabel>VII. What would falsify this</SectionLabel>
              <p className="mt-8 max-w-2xl text-lg leading-relaxed text-ash-600">
                The evidence above is published and solid. The design thesis
                built on top of it is a hypothesis, so it is worth saying what
                would defeat it.
              </p>
            </Reveal>

            <Stagger
              gap={0.1}
              as="ol"
              className="max-w-2xl space-y-6 font-sans"
            >
              {FALSIFIERS.map((text, i) => (
                <motion.li key={i} variants={item} className="flex gap-5">
                  <span className="shrink-0 pt-1.5 text-xs tracking-widest text-coral-700">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <p className="text-sm leading-relaxed text-ash-600">{text}</p>
                </motion.li>
              ))}
            </Stagger>

            <Reveal>
              <div className="flex max-w-2xl gap-4 border border-coral/40 bg-coral/5 p-6 font-sans">
                <TriangleAlert
                  className="mt-0.5 shrink-0 text-coral-700"
                  size={18}
                />
                <p className="text-sm leading-relaxed text-ink-600">
                  The wandering and dementia figures are published research. The
                  claim that comfort and stigma are what drive removal rests on
                  30+ interviews and a caregiver survey that is still in
                  progress, and it is marked as pending in the notes below until
                  that survey runs.
                </p>
              </div>
            </Reveal>
          </div>
        </section>

        <section
          id="notes"
          className="px-6 py-24 relative isolate overflow-hidden"
        >
          <AsciiSkin
            className="-z-10"
            color="#57527a"
            opacity={0.1}
            snakeColor="#ff6a4d"
            snakeOpacity={0.65}
            snakes={4}
            cell={11}
          />

          <div className="mx-auto max-w-4xl space-y-10">
            <Reveal>
              <SectionLabel>Notes &amp; Sources</SectionLabel>
            </Reveal>
            <Stagger
              gap={0.06}
              as="ol"
              className="max-w-3xl space-y-5 font-sans"
            >
              {NOTES.map((note) => (
                <motion.li
                  key={note.id}
                  variants={item}
                  id={`note-${note.id}`}
                  className="grid grid-cols-[2rem_1fr] gap-3"
                >
                  <span className="pt-1 text-xs text-gold-800">
                    [{note.id}]
                  </span>
                  <div className="space-y-1.5">
                    <p className="text-sm leading-relaxed text-ink-600">
                      {note.claim}
                    </p>
                    <p className="text-xs leading-relaxed text-ash-600">
                      {note.source}
                      {note.status === "pending" && (
                        <span className="ml-2 inline-block bg-coral/10 px-1.5 py-0.5 align-middle text-[10px] tracking-widest text-coral-700 uppercase">
                          survey in progress
                        </span>
                      )}
                      {note.status === "internal" && (
                        <span className="ml-2 inline-block bg-bone-200 px-1.5 py-0.5 align-middle text-[10px] tracking-widest text-ash-600 uppercase">
                          internal data
                        </span>
                      )}
                    </p>
                  </div>
                </motion.li>
              ))}
            </Stagger>
          </div>
        </section>

        <footer className="relative overflow-hidden bg-ink-900 px-6 py-14 text-center font-sans">
          <AsciiSkin
            color="#ffc940"
            opacity={0.16}
            snakeColor="#ffc940"
            snakeOpacity={0.6}
            snakes={3}
            cell={10}
            tone="dark"
          />
          <div className="relative space-y-4">
            <p className="font-serif text-2xl font-light text-white">
              Every band sold gives one.
            </p>
            <p className="text-xs tracking-widest text-gold-600 uppercase">
              Vivida / Carnegie Mellon
            </p>
            <p className="mx-auto max-w-lg text-[10px] leading-relaxed text-ash-400">
              Vivida stores caregiver-entered emergency information on the band
              and makes it available through NFC or QR. It is a passive
              information carrier. It does not diagnose, treat, monitor or
              manage any condition, it transmits nothing, it does not track
              location, and it makes no FDA clearance claim.
            </p>
          </div>
        </footer>
      </div>
    </MotionConfig>
  );
}
