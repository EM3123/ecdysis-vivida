# Vivida

The website for Vivida, a soft medical ID band for kids and adults who can't say
who they are. Live at https://ecdysis-vivida.vercel.app. Pushing `main` publishes it.

The band isn't made yet and nothing is for sale. The site says so, and has to keep
saying so until it changes.

**The idea:** the band is a character that speaks for the kid. "He won't tell you
his name. I will." It talks in the first person, except where a page says what is
and isn't real yet. Pink page, coral band, cherry ink. Dela Gothic One for
headlines, Familjen Grotesk for reading, Martian Mono in the band's scales.
`src/home/README.md` covers the 3D scenes.

```bash
npm install
npm run dev         # http://localhost:5173
npm run check       # lint, tests and build, in order
npm run test:snake  # 15 simulated minutes of the snake game, three seeds
```

## Pages

| Address | In search | What it is |
| --- | --- | --- |
| `/` | yes | The band, a phone to hold to it, and the email signup. `/t` and `/i` are the same page, for the TikTok and Instagram bios. |
| `/consumer` | yes | The five designs, what's real so far, and the questions. `/band` leads here. |
| `/store` | yes | Closed. `src/data/store.js` says how to open it. Preview builds show it open. |
| `/research` | yes | The evidence. `/evidence` leads here. |
| `/whisper` | yes | The care worker demo, with a made-up person. |
| `/privacy` | yes | What the site keeps, and a form to be taken off the list. |
| `/how` | yes | How the chip works, who can read it, and when it fails. |
| `/write` | yes | Type a card and put it on a chip. `/card` goes here. |
| `/c` | no | The card a chip opens. Not part of the app: see below. |
| `/system` | no | The design tokens, with live contrast. |
| `/investors` | no | The investor brief. |

`src/lib/pageMeta.js` is the one table of pages: titles, descriptions, link previews,
`sitemap.xml`, `robots.txt` and `llms.txt` all come from it. `src/routes.js` says
which file draws each page. A new page needs a line in both.

**Unlisted isn't private.** Anyone with the link can read `/investors`, so nothing
that would do harm belongs on it.

## How a page is served

`npm run build` runs `scripts/prerender.mjs`, which writes every page as its own HTML
file with its words, title and link preview already in it. Link previews and most AI
crawlers don't run JavaScript, so this is all they see. React then loads and takes
over. Unlisted pages get a noindex tag and no content.

- Anything a page draws first must work without a browser: check for `window` before
  using it outside an effect. A test draws every public page this way.
- `vercel.json` has no catch-all, so a wrong address gets `404.html` and a real 404.
- Built files are kept by browsers for a day, not forever. Vercel puts the same rule on
  a missing file's 404, and a year-long one would outlast a rollback.
- Its content policy blocks inline and outside scripts, fonts and embeds. Add new ones
  there first.

## The signup list

The form posts to `api/waitlist.js`, which saves one file per address in a private
Vercel Blob store: `signups/` for the live site, `test/` for previews. The same
address takes a `DELETE`, used by the form on `/privacy`. The form also works
without JavaScript.

To save the whole list as a spreadsheet:

```bash
npx vercel link && npx vercel env pull   # once
npm run signups                          # writes signups.csv
```

This repository is public. `signups.csv` and `.env` files are ignored by git; keep it so.

Changing what the site stores or sends means changing `src/pages/Privacy.jsx` and its
date.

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

## The ASCII field, and the game in it

The footer (`src/home/SnakePit.jsx`) and a few inner pages carry an `AsciiSkin`
field. A field is a stack of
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

## Motion, and switching it off

The snakes and the 3D bands run continuously, so WCAG 2.2.2 applies: motion that
starts by itself and lasts over five seconds needs a way to pause it. The Pause
button in the header writes `<html data-motion>` and `localStorage`, every scene
follows that one attribute (`src/home/useStill.js`), and `public/early.js` applies
the stored choice before first paint. `prefers-reduced-motion` stops everything
independently.

## The chip

A chip holds one web link: `/c#name=Sam&call=Mom&phone=4125550142&...`. A link is the
only kind of tag an iPhone opens without an app. The card is after the `#`, which
browsers don't send to servers, so it never reaches Vivida.

- `src/lib/card.js`: the fields, the link and reading it back. **A written chip can't be
  recalled**, so never rename a field's `key`, and keep `/c` working for good. If the
  domain changes, the old one has to keep redirecting (browsers carry the `#` part across).
- `c.html` and `src/finder/`: the page a chip opens. It has no React, 3D or visit counter,
  because the reader may be on a weak signal and in a hurry. What's on a card can come
  from anyone, so it's only ever drawn as text.
- `src/chip/` and `src/pages/Write.jsx`: the writer. Chrome on Android writes from the
  page (`src/lib/nfc.js`), an iPhone goes through the NFC Tools app, and a computer
  shows a QR code to move the card to a phone. It also prints a paper card with a QR code.
- `src/lib/ndef.js`: counts the bytes. An NTAG215 has 504 bytes but tells phones it
  holds 496, so 496 is the limit.

Chips aren't locked after writing. Locking can't be undone, and the address on them is
still the vercel.app one. The cost is that anyone holding a chip can rewrite it.

None of this has been tried on a real chip yet.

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
