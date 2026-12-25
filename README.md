# Vivida

**The medical ID that speaks for them.**

Built to Vivida Pitch 2.0 (Dec 2026). The earlier version of this site argued
fashion-led adherence for adults with Type 1 diabetes; that thesis is gone. The
audience is now autistic and nonverbal kids, little kids, and people with
dementia — and the buyer is the caregiver. Snake designs survive, but as
something a child picks rather than as collectible drops.

Palette and type come from the deck: Fredoka rounded sans, indigo `#1c1a3a` on
warm cream `#fef7ee`, with amber, coral, lavender and teal. Token _names_ were
kept from the old system (`bone-*`, `ink-*`, `gold-*`) so the re-skin was one
file; only the values moved. `gold` is amber now, `bone` is cream.

Product spec changed with it: **silicone, no metal.** The stainless armature and
the brushed-gold inlay are gone, so nothing in the band has an edge or a seam.

Four routes, built to an attention budget.

| Route        | Audience           | Job                                                                   |
| ------------ | ------------------ | --------------------------------------------------------------------- |
| `/`          | everyone           | The 10-second triage page. One claim, one number, the object, a fork. |
| `/consumer`  | buyers and wearers | The object, the five species, and the waitlist.                       |
| `/research`  | judges, clinicians | The full case study on adherence.                                     |
| `/investors` | **unlisted**       | Burn, runway, the 24-month plan, the evidence ladder.                 |

## The attention budget

Nielsen (NN/g), built on Liu, White and Dumais's Weibull analysis of over two
billion dwell times across 205,873 pages: the first 10 seconds are ruthless
triage, users stay highly likely to leave through the next 20, and the curve only
flattens around 30 seconds. Survive that and you often get two minutes or more.

So `/` carries one claim and a fork and does not scroll on a laptop. Explaining is
the next page's job, and the next page has a far more generous budget. Do not add
sections to the landing page without taking something else off it.

## The unlisted investor route

`/investors` is not linked from any nav, is disallowed in `public/robots.txt`, and
gets a `noindex,nofollow` meta tag from `RobotsPolicy`, which owns that tag for the
whole app from inside the router. An earlier version created the tag inside the
investor page and removed it on unmount; under StrictMode's mount/cleanup/mount
cycle the stale element reference leaked `noindex` onto `/research` and dropped it
from `/investors`. Reconciling from the live DOM on every location change has one
owner and no race.

**This is obscurity, not security.** Anyone with the link can read the page, and
the `noindex` tag is injected by JavaScript, so it only reaches crawlers that
execute JS. `robots.txt` is the stronger of the two. Do not put anything on this
route that would genuinely harm you if a stranger read it.

## Financial model

`src/data/financials.js` holds every input, and all of them start `null`. Nothing
is estimated, inferred from the deck, or borrowed from a comparable company. The
model returns `ready: false` when it cannot compute honestly, and the page renders
a marker rather than a zero — a chart showing $0 burn and infinite runway is worse
than a chart showing nothing. Fill in the nulls and the curve draws itself.

## Measuring contrast in this codebase

Tailwind v4 emits `oklab()` / `oklch()` colours, and `getComputedStyle` returns
them in that space. A contrast checker that parses the computed string with a
naive `/[\d.]+/g` regex will read `oklab(0.979 0.0005 0.0098 / 0.85)` as a
near-black RGB triple and report wild false failures. Convert through a canvas
instead — set `ctx.fillStyle` to the colour and read the pixel back — which
handles every colour space and alpha exactly.

# The Adherence Paradox

An educational case-study page on the behavioral research behind Vivida, the
medical-ID line of the Ecdysis platform. It argues the adherence problem rather
than pitching the product, and it builds to the nudge: desirability as the
intervention, not as decoration.

```bash
npm install
npm run dev      # http://localhost:5173
npm run build
npm run lint
```

## Structure

| Path                                           | What it holds                                                                              |
| ---------------------------------------------- | ------------------------------------------------------------------------------------------ |
| `src/components/VividaEducational.jsx`         | The page. All copy lives here.                                                             |
| `src/components/graphics/`                     | The explaining pictures: the labelled band, the two made-up months and the counts of 100.  |
| `src/components/PhoneFilm.jsx`                 | The film of a phone reading the band.                                                      |
| `src/components/TextSnake.jsx`, `textSnake.js` | The snake a visitor can lead and feed. The second file is its movement, with no DOM in it. |
| `src/components/Band.jsx`                      | The object itself: open armature form, scale relief, gold line, medical cue.               |
| `src/components/motion.js`                     | The motion vocabulary: what moves, why, and the scroll entrances.                          |
| `src/components/sections.js`                   | The jump-target registry, in document order.                                               |
| `src/components/SectionRail.jsx`               | The right-margin jump rail (lg and up).                                                    |
| `src/components/ContentsMenu.jsx`              | The same jump list, in the nav, below lg.                                                  |
| `src/components/ScrollProgress.jsx`            | Reading progress, drawn on the nav's bottom edge.                                          |
| `src/components/useActiveSection.js`           | Scroll-spy. Passive listener, rAF-coalesced.                                               |
| `src/components/SnakeSkin.jsx`                 | The scale motif: background field, colorway swatch, section rule.                          |
| `src/components/species.js`                    | The five colorway drops and their hex values.                                              |
| `src/components/notes.js`                      | Every empirical claim, with its citation and status.                                       |

## Palette

Tokens in `src/index.css` are taken from the Vivida pitch deck so the page and
the deck read as one system: brushed gold `#c6a15b`, bone paper `#ede6d6`, warm
near-blacks, and one hex per snake species.

Two tokens need care. `gold-600` is the accent on dark backgrounds only — on
paper it falls to about 2:1, so light backgrounds use `gold-800`. The deck's
warm grey `ash-400` behaves the same way: fine on ink, display-size only on
paper, where labels use `ash-600`. The page currently passes WCAG AA on every
text node at 375px and at desktop width.

## Before this page goes public

`src/components/notes.js` drives the footnotes. Notes 1 through 5 carry the
deck's primary sources. Note 6 (buyer and wearer are different people) is marked
`pending` and renders a red **citation pending** badge until the discovery
interviews back it; note 7 is flagged `internal data` pending stage-2 device
testing. Nothing unsourced can ship silently.

## Navigation and chrome

Reading progress is a 2px bar drawn along the **bottom edge of the fixed nav**, so
it doubles as that bar's border rather than adding a second band to the top of the
screen. Nothing is pinned to the bottom of the viewport at all. The jump-to control
lives in the right page margin as a rail of dashes with labels on hover, and
collapses into a Contents menu inside the existing nav below `lg`, where the margin
is too narrow for a rail.

`scroll-padding-top: 5.5rem` on `<html>` clears the nav for every jump, including
the footnote anchors — so no element should carry its own `scroll-mt-*`, or the two
stack and overshoot.

The scroll-spy measures section offsets once and re-measures only on resize and on
`document.fonts.ready`. Its scroll handler is passive, coalesced into one rAF, and
reads no layout, which is what keeps it off the critical path.

## The ASCII field, and the game in it

Every section carries an `AsciiSkin` field, layered behind its content (`-z-10`
inside an `isolate` section, so text is never covered). A field is a stack of
`<pre>` layers, each a different colour:

1. **the skin**: a scale texture, structure-based ASCII, with a molt wave passing
   down it. Ecdysis is the shedding of an outer skin, so the molt is the point.
2. **the frame**: a bordered board, with the score written into its top edge
   (`SNAKE 0042`), so it is obvious a game is being played.
3. **one layer per snake**, each in one of the five band designs (indigo, teal,
   blue, yellow, coral). The body is scale ribbing, `/\` and `\/`, so a snake
   reads as a band.
4. **the accent**: heads (`@>`, `<@`, `^^`, `vv`), apples `()` and crashes `XX`,
   in the band gold.

The game itself is `src/components/snakeGame.js`, pure logic with no DOM. The
board has walls, as Snake does. The bots hunt apples, refuse dead ends, and keep
away from each other while they are careful. Each one then gets a growing chance
per step to stop checking other snakes, so they start running into each other
after about 8 to 50 seconds. A crash shows as an `XX` for one step, and the dead
leave apples where they were.

Each playable cell is two characters wide and the game text is 21px, so a snake
is a chunky block you can read from across a room. The skin and the game use
different font sizes, so they have separate grids.

The rules are tested. Run them with:

```bash
npm run test:snake
```

The test plays 15 simulated minutes on three seeds and checks that bots eat, the
board never goes empty, no snake ever leaves the walls, every body stays a
connected chain, crashes wait for the grace period, and an `XX` is drawn when one
happens.

Three things that look right in the code and were wrong in practice:

- The apple search is bounded to the nearest food, not run across the whole
  board. A full-board search per bot was about 8 ms a tick, and a page holds a
  dozen of these. Bounded, it is about 0.4 ms. Re-profile before changing it.
- Array destructuring inside a hot loop allocates an iterator per step. It cost
  about 18 ms a tick. Use index loops in anything that runs per cell.
- A snake's trail has to be long in points for its body to be long in cells,
  because one tick moves well under one cell. And the slither amplitude has to
  stay under half a cell, or neighbouring segments land a cell apart in opposite
  directions and the body breaks into dots.

The fields are visible but deliberately quiet on paper: the skin at about 0.1
opacity, the snakes at about 0.6 on the light sections and 0.6 on ink. Those are
the dials. `snakes`, `snakeOpacity` and `opacity` are props on each call site.

## Motion, and switching it off

Because the snakes run continuously, WCAG 2.2.2 applies: motion that starts
automatically and lasts over five seconds needs a way to pause it. Every route
carries a `MotionToggle`, including the landing page, which has no nav of its
own. It writes `<html data-motion>` and `localStorage`, `AsciiSkin` watches that
one attribute with a `MutationObserver`, and an inline script in `index.html`
applies the stored choice before first paint so someone who turned it off never
sees a frame. `prefers-reduced-motion` stops the snakes independently.

Three other things move:

- **The text snake follows the pointer** (`TextSnake.jsx`). A click or tap drops
  an apple. It takes the colours of the design that is picked. It stops when it is
  offscreen, and holds still when motion is paused or reduced.
- **The phone film plays while it is in view** (`PhoneFilm.jsx`). When motion is
  paused or reduced it is a still of the open card.
- **The explaining sections play once as they scroll in** (`useEntrance` in
  `motion.js`, styles at the end of `index.css`). The calendar fills day by day,
  and the people are counted out one at a time.

With motion paused or reduced, without scripts and on paper, every
picture is simply there in its final state.

## The scale field

`AsciiSkin.jsx` renders the snakeskin motif as text, and it sheds. Ecdysis is the
shedding of an outer skin, so a soft band travels down the field on a ~29 second
cycle and the scales behind it are newer than the scales ahead. That is the only
reason it moves: Tversky's congruence test asks whether the motion's structure
matches the concept's structure, and here it does.

It is **structure-based** ASCII (Xu, Zhang & Wong, ACM TOG 2010), not tone-based.
Characters trace the parabolic arc of each scale rather than filling it by
brightness, which is why a five-character ramp is enough where a tone ramp would
need ten times the grid. A circle here closes into a ring and reads as a grid of
beads; the arc has to be open at the bottom, matching the `Q` curve in the SVG
tile the motif comes from.

Three things that are easy to get wrong and are already handled: monospace cells
are about 1.67x taller than wide, so the scale geometry corrects for that or the
pattern comes out squashed; per-frame quantisation makes cells flicker, so a cell
only changes glyph once its value clears a hysteresis margin; and the field runs
at 12fps, not 60, because it is texture. It also pauses offscreen, renders a
single static frame under `prefers-reduced-motion`, and sits inside
`aria-hidden`.

Opacity is the whole game. On paper it is grain (~0.10 to 0.13) and must stay
under the body copy; on ink it can carry (~0.26 to 0.34) and is the one place the
motif gets to be loud. The investor page gets grain on the hero only — the
financial tables stay undecorated, because retro texture over numbers reads as
costume.

## Motion and graphics

The reveal viewport box is **expanded** past the screen (`margin: "320px 0px 420px
0px"`, `amount: 0`) rather than shrunk. An earlier version used `-60px`, which
required 60px of an element to be visible before it began animating — that is
exactly what makes text appear to trail the scroll. Throws are short (8px, 0.34s)
for the same reason: anything longer reads as lag on a fast scroll.

Motion carries intent rather than decorating every block: sections `reveal`, lists
`stagger` their own children, the hero skin parallaxes on scroll, and the tab
underline is a shared `layoutId`. Everything sits under `MotionConfig
reducedMotion="user"`, and the SMIL pulse in the loop diagram is gated on
`useReducedMotion()` separately, since `MotionConfig` does not reach SMIL.

Chart colors are an accent-plus-ink pair (`#d2533a` against `#151513`) rather than
two hues. The brand palette is entirely warm earth tones, and any two of them fail
CVD separation as a categorical pair — coral against emerald scores ΔE 4.2 for
protanopia. Separating by lightness instead scores 33.7, and both curves are
direct-labeled so identity never rests on color at all. If you add a series, run
the dataviz validator before picking its color.

Stack: Vite, React 19, Tailwind v4, framer-motion, lucide-react. Type is
Atkinson Hyperlegible Next, drawn by the Braille Institute so letters aren't mixed
up, and served from the site itself. Its zero has a slash that made prices read
like code, so `scripts/make-plain-zero.py` makes one without it. The mono version
is only for the text snakes. Both are under the SIL Open Font License.

## Platform

| Route         | Indexed | What it is                                                                      |
| ------------- | ------- | ------------------------------------------------------------------------------- |
| `/`           | yes     | The landing page. The only page with structured data.                           |
| `/consumer`   | yes     | The band, the designs, the FAQ and the waitlist.                                |
| `/research`   | yes     | The evidence, with copy, download and share for the sources.                    |
| `/card`       | no      | The emergency card simulator: what a finder reads, and whether it fits the tag. |
| `/system`     | no      | The design system, with live contrast for every token.                          |
| `/investors`  | no      | The investor brief: scenarios, unit economics, roadmap, print view.             |
| anything else | no      | A real 404, not a redirect to the home page.                                    |

`src/lib/pageMeta.js` is the one route table. The router, the document head,
`public/sitemap.xml` and `public/robots.txt` all read from it. `npm run build`
regenerates the two static files before every build, and a test fails if the
committed copies have drifted.

Routes other than the landing page are split into their own chunks and load on
demand. The landing page stays in the main bundle, so the first paint is light.

## Checks

```bash
npm run lint      # oxlint
npm test          # 78 unit tests, node:test, no dependencies
npm run test:snake  # 15 simulated minutes of the snake game, three seeds
npm run build     # regenerates SEO files, then the production bundle
npm run check     # lint, unit tests and build, in order
```

CI runs lint, the tests, the snake simulation and the build on every push and
pull request (`.github/workflows/ci.yml`). It also fails if the generated SEO
files were not committed.

## The card simulator

`src/lib/ndef.js` encodes the text the tag would carry, byte for byte, to the NFC
Forum NDEF specification: the short and long record forms, the Text type's status
byte, and the Type 2 TLV wrapper. The tests check the encoder against bytes
worked out by hand from the spec, not against itself.

The NTAG215 has 504 bytes of user memory. The simulator shows how much of it a
card uses before anything is written. The field limits in `src/lib/card.js` are
drafts for the v1 schema, which belongs to the clinical-data lead. Change them in
one place and the meter moves.

Nothing typed on `/card` is stored or sent.

## Investor model

`src/lib/scenarios.js` runs the same inputs through three scenarios: base,
downside (burn 25% higher, half the inflows), and stress (burn 50% higher, no
inflows, launch two months late). It also computes unit margin and the break-even
band count. Every function takes an inputs object, so the tests use fixtures and
the page uses `src/data/financials.js`, and neither touches the other.

The sensitivity grid on the investor page is labelled as a sensitivity, not a
forecast. It shows how margin moves at four landed costs so the quotes can be read
against it.

## Evidence tools

The copy, download and share buttons on `/research` all run in the browser. The
source list is built from `src/components/notes.js`, the same data the page
renders, so the two cannot disagree. Pending and internal items are labelled in
the export and are never presented as published sources.

Share uses the system share sheet where the browser has one, and falls back to
copying the link.

## Design system

Tokens live in `src/index.css`, and `src/data/tokens.js` describes them for
people. `tests/tokens.test.mjs` parses the `@theme` block and fails if the page
and the stylesheet disagree on a name or a value, or if any text token falls
below the contrast its use requires. `/system` shows the same numbers the tests
check.

## Content rules

`tests/content.test.mjs` scans every FAQ answer, roadmap item and note for claims
the product cannot make: HIPAA compliance, FDA approval or clearance, guarantees,
clinical proof. It also checks that an answer about an unfinished feature says it
is unfinished. A failure there means a sentence has drifted past the evidence.

## Where the pictures come from

The bands in `public/images/band-*.webp` are ray-traced in Blender from the same
path, width and thickness as the CAD model. The scales are finer than on the
current mold, so the mold has to be updated before the two match.

`public/film/` is the same band with a 3D phone. The phone is `iphone.glb` from
[hyperframes](https://github.com/heygen-com/hyperframes) (Apache License 2.0),
with the logo removed. The screen is a page we made and recorded, and Sam is made
up.
