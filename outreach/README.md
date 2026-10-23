# Vivida outreach listener

Finds conversations about medical-ID non-wear, alerts you, and drafts a reply
you edit and post yourself. Runs free on your laptop or on GitHub Actions.

**It never posts anything.** The Reddit client runs in read-only mode and
asserts that before it starts. Every message that reaches a human was typed or
approved by you.

---

## What this is and is not

The automation here is **discovery and drafting**. That part is genuinely
automatable and this does it well: thirty minutes of manual subreddit-scrolling
per day collapses to a webhook that fires when someone describes your exact
problem in their own words.

The sending is not automated, and not because of a technical limit. Automated
comments and bulk DMs into Type 1 diabetes and food-allergy communities would
get the account banned within days, and would deserve to. These communities are
protective because their members have been repeatedly marketed to while
vulnerable. The approach that works there is the slow one.

Three content rules are enforced in the code and templates rather than left to
your discretion at 1am:

**1. The commercial interest is disclosed first.** You are a student founder
with a product, not a neutral researcher. Every draft says so in its opening
sentence. A funnel where the public comment is "pure academic research" and the
DM turns out to be a deposit ask is a bait-and-switch; it is also the single
thing most likely to get you posted about by name. Disclosure reads as
credibility to this audience, and it survives a moderator checking your history.

**2. The 58% figure is cited as published, with no cause attached.** The real
claim: in the BETTER registry (*Diabetes Care*, 2025), 58% of 2,302 adults with
Type 1 diabetes reported not wearing a medical ID. The study does **not**
quantify why. Writing "58% stopped because it looks clinical" invents a finding,
and someone in r/Type1Diabetes has read that paper. The missing "why" is the
thing you are asking about — that is the whole reason the question is worth
asking, so do not answer it for them.

**3. No product claim that is not validated.** Per the v1 spec, the NFC read is
not proven on hardware yet. The snippets lead with the QR fallback, which works
today, and describe NFC as in testing. Telling a parent of a child with
anaphylaxis that a responder can tap the band is the most damaging thing on this
list to get wrong.

**On moderation:** several target subreddits are marked `ask_mods_first` in
`config.py`, and the alert shows that flag at the moment you decide whether to
reply. Message the mods, disclose, ask. Many will say yes to a plain question
from a disclosed student project. A yes is durable and a guess costs you the
account — and you only get one account with usable history.

---

## Setup

### 1. Reddit credentials

Go to <https://www.reddit.com/prefs/apps> → **create another app** → type
**script** → redirect URI `http://localhost:8080`. Copy the client id (under the
app name) and the secret.

```bash
cp .env.example .env
```

Fill in `REDDIT_CLIENT_ID`, `REDDIT_CLIENT_SECRET`, and set `REDDIT_USER_AGENT`
to something like `windows:vivida-listener:0.1 (by /u/your_username)`. Reddit
asks for a descriptive user agent and throttles generic ones.

### 2. A notifier

**Discord** (richer alerts, recommended): Server Settings → Integrations →
Webhooks → New Webhook → Copy URL → paste as `DISCORD_WEBHOOK_URL`.

**Telegram**: message [@BotFather](https://t.me/botfather) → `/newbot` → copy the
token. Message your new bot once, then open
`https://api.telegram.org/bot<TOKEN>/getUpdates` and read your numeric chat id.
Set `TELEGRAM_BOT_TOKEN` and `TELEGRAM_CHAT_ID`.

Either, both, or neither — with no notifier it prints to the console.

### 3. Install and test

```bash
pip install -r requirements.txt
python listen.py --sample --dry-run
```

`--sample` uses built-in fixture posts and needs no credentials. It is how you
check that matching and drafting behave before pointing anything at Reddit.

Then a real read with nothing sent:

```bash
python listen.py --dry-run
```

And the live version:

```bash
python listen.py
```

---

## Running it continuously

### On your laptop

```bash
python listen.py --loop
```

Runs every 30 minutes (`LOOP_INTERVAL_MINUTES` in `config.py`) until you stop
it. Costs nothing, requires the machine to be awake.

### On GitHub Actions (free, no machine required)

`.github/workflows/outreach-listen.yml` is ready. Add each value from your
`.env` as a repository secret: **Settings → Secrets and variables → Actions →
New repository secret**.

Then **Actions → Vivida outreach listener → Run workflow** to test it by hand
before trusting the schedule. The workflow accepts a `dry_run` toggle for
exactly that.

Honest limitations, all noted in the workflow file: GitHub delays scheduled runs
under load (sometimes 10–20 minutes, so this is not a real-time alerter),
disables cron in repos with 60 days of no commits, and gives private repos 2,000
minutes a month — this job uses about 1 minute per run, so every-30-minutes
fits but does not leave much headroom.

State lives in the Actions cache, so the workflow never pushes commits to your
repo.

---

## Tuning

Everything adjustable is in `config.py`:

| Setting | What it does |
| --- | --- |
| `SUBREDDITS` | Where to listen, and each one's `permission` state |
| `OBJECT_TERMS` | The thing being discussed (bracelet, medical ID, dog tags…) |
| `PAIN_TERMS` | Pain language, bucketed by positioning angle |
| `EXACT_PHRASES` | High-intent phrases that match on their own |
| `PROXIMITY` | How close object and pain must be — 120 chars default |
| `EXCLUDE_TERMS` | Obvious noise and other people's marketing |
| `MIN_SCORE` / `MAX_POST_AGE_HOURS` | Skip dead threads |
| `MAX_ALERTS_PER_RUN` | Circuit breaker, default 12 |

Matching is **proximity-based**: "hate" and "bracelet" in the same sentence is a
lead, four paragraphs apart is not. The bucket that matches picks which draft
you get.

If you blow through `MAX_ALERTS_PER_RUN`, a pattern is too loose. That is
almost never a goldmine.

**Start narrow.** Run for a few days with the default patterns, read what comes
through, and only then widen. A listener that cries wolf twelve times a day gets
ignored by its owner inside a week, which is the actual failure mode here.

---

## The snippets

`snippets/` holds the 1-to-1 DM and comment expansions, testing the three
positioning angles: **aesthetic stigma**, **athletic comfort**, **parent
safety**.

`snippets/build_snippets.py` is the source of truth. Edit it and run:

```bash
python snippets/build_snippets.py
```

which regenerates:

- `snippets.json` — full records with angle, channel, timing notes
- `textexpander.csv` — columns `abbreviation, content, label`
- `magical.csv` — columns `Name, Shortcut, Expansion`

Both importers occasionally want you to map columns by hand on import; the
headers are named to make that obvious. TextExpander: **File → Import**.
Magical paste-import from CSV, or create a folder and paste each.

14 snippets, triggers `;vmod` through `;vref`. A few that matter:

| Trigger | What it is |
| --- | --- |
| `;vmod` / `;vadmin` | Permission requests. **Send these before any outreach.** |
| `;vpost` | Facebook group research post, disclosed, no link |
| `;vca` / `;vct` / `;vcp` | Comments by angle: aesthetic / athletic / parent |
| `;vda` / `;vdt` / `;vdp` | DM openers by angle |
| `;vint` | Interview ask with no commercial ask attached |
| `;vdep` | The reservation ask |
| `;vref` | Refund terms — keep verbatim wherever money is mentioned |
| `;vno` | Accept a no cleanly, then actually stop |

`{{their_detail}}` appears in most of them and is **required**. It is the
specific thing *they* said, in their words. A snippet you can fire without
typing anything specific is one that gets pasted lazily and reads as a form
letter, which is worse than not sending it.

Fill `{{reservation_cap}}`, `{{ship_window}}` and `{{batch_size}}` only with
numbers you have actually committed to. If you have not committed to a batch
size, delete the sentence rather than inventing one — the same rule
`src/data/financials.js` already follows on the site.

### Sequence

1. `;vmod` or `;vadmin` — get permission. Wait for the answer.
2. Public reply (`;vca` / `;vct` / `;vcp`), disclosed, no link.
3. They reply. **Only then**, and after a couple of hours, a DM opener.
4. `;vint` for an interview, or `;vdep` if they have described a problem this
   band genuinely addresses.
5. One follow-up (`;vdf`) maximum. No answer is an answer.

A DM to someone who has not engaged with you publicly is what gets you reported,
and it is also the lowest-converting message in the set.

---

## Privacy

`state/leads.csv` pairs Reddit usernames with an inferred health condition.
That is sensitive personal data about identifiable people. It is gitignored,
kept out of commits, and retained for 7 days as a workflow artifact. Keep it
that way, do not paste it into anything shared, and delete it once a lead is
resolved.

The `replied`, `dm_sent` and `outcome` columns are yours to fill in by hand —
that is the funnel record the outreach plan's metrics table asks for, and
nothing else is going to populate it.

---

## Files

```
outreach/
├── listen.py              entry point; read-only, never posts
├── config.py              subreddits, keywords, pacing — edit this
├── matcher.py             proximity matching, angle classification
├── drafts.py              public reply drafts + the mod-permission message
├── notify.py              Discord / Telegram delivery
├── store.py               seen-post state and the lead log
├── requirements.txt
├── .env.example
└── snippets/
    ├── build_snippets.py  source of truth — edit, then run
    ├── snippets.json
    ├── textexpander.csv
    └── magical.csv
```

---

## Reservation path (wired, needs your Stripe link)

The consumer page now has a `#reserve` section: honest status, refund terms, and
a button that goes to a Stripe-hosted Payment Link, so card details never touch
the site. It ships **disabled** ("Reservations open shortly") because the values
only you can supply are `null` in `src/data/reservations.js`.

To turn it on:

1. Stripe dashboard -> Payment links -> create a one-time USD price for the
   deposit. Paste `REFUND_TERMS` from `reservations.js` into its description.
2. Set its post-payment redirect to `https://<your-site>/consumer#reserved`.
3. Fill `checkoutUrl`, `depositUsd` and `refundEmail` in `reservations.js`.
   Leave `reservationCap` and `shipWindow` null unless a supplier has committed.
4. Create a free Formspree form and paste its URL into `WAITLIST_ENDPOINT` in
   `src/data/waitlist.js`.

Do not send `;vdep` until the live button reads "Reserve", not "Reservations
open shortly". `;vint` (interview ask, no commercial ask) and the listener have
no dependency on any of this.
