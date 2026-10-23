#!/usr/bin/env python3
"""
Source of truth for the DM and comment snippets. Edit here, then run:

    python build_snippets.py

which writes snippets.json, textexpander.csv and magical.csv next to this file.
One file to edit instead of three to keep in sync.

── What is deliberately absent from every snippet below ─────────────────────

No claim that the NFC read works. Per the v1 spec the read is not validated on
hardware yet. The QR fallback is real today, so the snippets lead with the QR
and describe NFC as in testing. Telling a parent of a child with anaphylaxis
that an EMT can tap the band and get data is the single most damaging thing you
could get wrong here, and it is also the easiest to avoid.

No invented statistics. One number is real and citable: the BETTER registry in
Diabetes Care, 2025 — 58% of 2,302 adults with Type 1 diabetes reported not
wearing a medical ID. That paper does not say why. Nothing here attaches a
cause to it.

No "academic research" framing. You are a student founder with a product
interest. Every snippet says so before it says anything else. The first DM is
not where someone should discover that the research conversation had a product
behind it.

No invented commitments. {{batch_size}}, {{reservation_cap}} and
{{ship_window}} are placeholders. Fill them only with numbers you have actually
committed to with a supplier. The site's financials.js refuses to invent a
number it does not have; so does this.

── Placeholders ─────────────────────────────────────────────────────────────

  {{first_name}}       their first name
  {{their_detail}}     the specific thing THEY said, in their words. Required.
                       A snippet you can fire without typing anything specific
                       is a snippet that gets pasted lazily and read as a form
                       letter. This field is the whole difference.
  {{deposit_amount}}   e.g. $10
  {{unit_price}}       planned price of one band, e.g. $80
  {{batch_size}}       pilot batch size, only if committed
  {{reservation_cap}}  how many reservations you are taking, only if decided
  {{ship_window}}      honest window, e.g. "spring 2027"
  {{site_url}}         ecdysis-vivida.vercel.app/consumer#reserve
  {{contact_email}}    the address you will actually answer
"""

import csv
import json
import os

SNIPPETS = [
    # ─── Permission requests. These go FIRST, before any outreach. ───────────
    {
        "id": "mod-permission-reddit",
        "trigger": ";vmod",
        "label": "Reddit — mod permission request",
        "channel": "reddit-modmail",
        "angle": "permission",
        "note": "Send this before your first reply in any sub flagged "
                "ask_mods_first. Several will say yes. Guessing is what gets "
                "the account burned, and you only get one account.",
        "body": """Hi mods,

I'm a first-year student at Carnegie Mellon designing a medical ID band, and I
want to be upfront that it's a commercial project rather than a class
assignment.

I'd like to ask members one question: why medical IDs end up unworn. No link, no
survey, no signup, no product mentioned unless someone asks me directly. If a
plain disclosed question in a comment isn't something you allow, I'll respect
that and keep reading without replying.

Is there a version of this you'd be willing to permit?

Thanks for the work you do keeping this place usable.
Edmund Michalski""",
    },
    {
        "id": "group-permission-facebook",
        "trigger": ";vadmin",
        "label": "Facebook — group admin permission request",
        "channel": "facebook-dm",
        "angle": "permission",
        "note": "Admins of allergy and T1D parent groups field commercial "
                "approaches constantly. Asking puts you in the small category "
                "that asked.",
        "body": """Hi — I'm Edmund, a first-year student at Carnegie Mellon. I'm designing a
medical ID band, so I'll say plainly that I have a commercial interest and I'm
not going to pretend otherwise.

I'd like to ask the group one question about why medical IDs end up unworn, with
no link and nothing to sign up for. I know that's exactly the kind of post
groups like this have to be careful about, so I'd rather ask you first than
post and get removed.

Would you be open to it, or is there a format you'd prefer?

Thanks either way.""",
    },

    # ─── Facebook group research post ───────────────────────────────────────
    {
        "id": "fb-group-post",
        "trigger": ";vpost",
        "label": "Facebook — group post (disclosed, no link)",
        "channel": "facebook-post",
        "angle": "all",
        "note": "One group at a time. Post only after an admin says yes. No "
                "link in the post body — if people ask, send it in replies.",
        "body": """I'm a first-year student at Carnegie Mellon and I'm designing a medical ID
band, so my interest here isn't neutral and I'd rather say that up front than
have you find out later.

The number that started this for me: in the BETTER registry published in
Diabetes Care last year, 58% of 2,302 adults with Type 1 reported not wearing a
medical ID. The study doesn't say why. That "why" is the part I can't get from a
paper, and it's the part that decides whether anything I build is worth owning.

If your child has stopped wearing theirs, or you've stopped wearing your own —
what was the actual reason? Was it how it looked, how it felt, something someone
said, or did it just quietly stop being a habit?

Nothing to sign up for and no link. I'm trying to find out whether this is a
design problem or a habit problem, because those have different answers and I
don't want to solve the wrong one.""",
    },

    # ─── Public comment replies, by angle ───────────────────────────────────
    {
        "id": "comment-aesthetic",
        "trigger": ";vca",
        "label": "Comment — aesthetic / stigma angle",
        "channel": "comment",
        "angle": "aesthetic",
        "note": "Tests whether the pain is how the object LOOKS.",
        "body": """{{their_detail}} — that's the thing I keep running into.

Disclosure: I'm a CMU student designing a medical ID band, so I'm not a neutral
party. The registry number I keep coming back to is 58% of adults with Type 1
not wearing one (Diabetes Care, 2025), and the study doesn't say why.

Was it closest to how it looked, how it felt to wear all day, or a sense that
your phone already covers it? No link and nothing to sign up for.""",
    },
    {
        "id": "comment-athletic",
        "trigger": ";vct",
        "label": "Comment — athletic / comfort angle",
        "channel": "comment",
        "angle": "athletic",
        "note": "Tests whether the pain is mechanical rather than social. "
                "Aligns with the active-T1D communities (Connected in Motion, "
                "Type One Run) where clinical branding lands badly.",
        "body": """{{their_detail}} — this is the failure mode I understand least from the
outside.

Flagging bias: I'm a CMU student designing a medical ID band. My working guess
is that a lot of abandonment is mechanical rather than emotional — clasps that
catch, chains that snag, something that gets damp and stays damp. But a guess
from a desk is worth very little.

What fails first for you: the clasp, catching on equipment, sweat and
irritation, or just not wanting one more thing on during a workout?""",
    },
    {
        "id": "comment-parent",
        "trigger": ";vcp",
        "label": "Comment — parent / child safety angle",
        "channel": "comment",
        "angle": "parent",
        "note": "Tests whether the parent's problem is the object or the "
                "routine. Do not reassure them. Ask.",
        "body": """{{their_detail}} — the pattern I keep hearing is that younger kids wear
whatever you give them, and then somewhere around middle school it ends up in a
backpack.

Saying up front that I'm a CMU student designing a medical ID band, so I have a
stake in the answer.

Was there a specific trigger at your house — something said at school, sports,
or did it just stop being a habit? I'm trying to work out whether this is an
object problem or a routine problem.""",
    },

    # ─── DM openers. Only after a public exchange. ───────────────────────────
    {
        "id": "dm-open-aesthetic",
        "trigger": ";vda",
        "label": "DM 1 — opener, aesthetic angle",
        "channel": "dm",
        "angle": "aesthetic",
        "note": "TIMING: only after they replied to you in public. A DM to "
                "someone who has not engaged is the thing that gets you "
                "reported, and it deserves to be.",
        "body": """Hi {{first_name}} — thanks for answering on the thread earlier, I know you
didn't owe me that.

{{their_detail}} is the part I want to understand properly rather than guess at.

I'm a first-year at Carnegie Mellon and I'm building a medical ID band, which
I said on the thread but I'll repeat here so it's unambiguous in a private
message. Two things I'd value, and you can say no to both:

1. Twenty minutes on a call, where I ask questions and don't pitch you.
2. If you'd rather just type — what would an ID have to look like before you'd
   put it on without thinking about it?

Either is genuinely useful. Neither costs you anything.""",
    },
    {
        "id": "dm-open-parent",
        "trigger": ";vdp",
        "label": "DM 1 — opener, parent angle",
        "channel": "dm",
        "angle": "parent",
        "note": "TIMING: public reply first, then wait a couple of hours.",
        "body": """Hi {{first_name}} — thank you for sharing what you did about {{their_detail}}.
That's the exact situation I'm trying to design for.

To be clear in a private message as well as a public one: I'm a first-year at
Carnegie Mellon and I'm building a medical ID band, so I have a commercial
interest in your answer.

What would help me most is twenty minutes on a call — me asking, not pitching.
I'm specifically trying to learn whether a band your kid would actually choose
to wear is a real thing or a founder's fantasy, and the only people who can
tell me that are parents who've watched one come off.

Would you be open to it? A no is a completely fine answer.""",
    },
    {
        "id": "dm-open-athletic",
        "trigger": ";vdt",
        "label": "DM 1 — opener, athletic angle",
        "channel": "dm",
        "angle": "athletic",
        "note": "For the active-T1D communities. These groups reject clinical "
                "framing, so do not use clinical framing.",
        "body": """Hi {{first_name}} — following up on {{their_detail}} from the thread.

Context so there's no ambiguity: I'm a first-year at CMU building a medical ID
band, so I'm not asking as a neutral researcher.

What I'm trying to pin down is whether the real problem with existing IDs is
mechanical — clasp, snag, sweat, bulk — or whether that's me over-indexing on
hardware because it's the part I can change.

Would you be up for twenty minutes on a call? I ask questions, I don't pitch.
Happy to take a typed answer instead if that's easier.""",
    },

    # ─── Follow-up and the deposit ask ──────────────────────────────────────
    {
        "id": "dm-followup",
        "trigger": ";vdf",
        "label": "DM 2 — one follow-up, then stop",
        "channel": "dm",
        "angle": "all",
        "note": "ONE follow-up. If there's no answer to this, they've "
                "answered. A third message is harassment, not persistence.",
        "body": """Hi {{first_name}} — one nudge and then I'll leave it, I promise.

Still interested in your take on {{their_detail}} if you have ten minutes any
time this week. And if now isn't the moment, that's completely fine — no need
to reply at all.

Thanks either way.""",
    },
    {
        "id": "dm-deposit-ask",
        "trigger": ";vdep",
        "label": "DM 3 — reservation ask (only after a real conversation)",
        "channel": "dm",
        "angle": "all",
        "note": "The page now has a reservation section (src/pages/Consumer.jsx, "
                "#reserve) but it stays disabled until Edmund fills in "
                "src/data/reservations.js: Stripe Payment Link, deposit, "
                "refund email. Do not send this until the button on the live "
                "site says 'Reserve', not 'Reservations open shortly'. Also: "
                "do not send cold, and not at all unless they have described a "
                "problem this band addresses. Fill every placeholder with a "
                "number you have genuinely committed to; if you have not "
                "committed to a batch size, delete that sentence rather than "
                "inventing one.",
        "body": """{{first_name}} — thanks for the conversation, it changed what I'm building
more than you'd expect.

Here's where the band actually is, stated accurately because I'd rather you
trust me later than buy now:

· A moldable steel-core band in textured silicone. It bends and holds its
  shape, wraps a wrist, watch strap or bag strap, and has no clasp to catch.
· Emergency info two ways: a QR code on the inner face that any phone camera
  reads, and an NFC tag you tap. The QR works today. The NFC read is still
  being validated across different phones — I'm not going to claim it works
  until I've proven it on hardware, and I'll tell you if it doesn't.
· The info lives on the band itself. No app, no account, no battery, no signal.
· It is not a medical device and it doesn't monitor anything. It carries
  information you enter.

The planned price is {{unit_price}} per band. I'm taking {{reservation_cap}} reservations at {{deposit_amount}} to show a
manufacturer there's real demand before I commit to tooling. Expected shipping
is {{ship_window}}, and if that slips I'll email you rather than go quiet.

The deposit is fully refundable any time before shipping, for any reason or
none. Reply here or email {{contact_email}} and it's back same day.

Design preview and the reservation page: {{site_url}}

No pressure at all — and if you'd rather just stay on the list and see photos
when the prototype is done, say the word and I'll do that instead.

Edmund Michalski""",
    },
    {
        "id": "dm-interview-only",
        "trigger": ";vint",
        "label": "DM — interview ask, no commercial ask attached",
        "channel": "dm",
        "angle": "all",
        "note": "Often the better instrument. Discovery interviews are the "
                "named validation gap for McGinnis, and this version can be "
                "sent to people the deposit ask should never go near.",
        "body": """Hi {{first_name}} — you mentioned {{their_detail}}, which is exactly the thing
I'm trying to understand.

I'm a first-year at Carnegie Mellon designing a medical ID band. This message
has no ask attached beyond your time: twenty minutes, me asking questions, and
I won't pitch you or put you on a list. If something I'm building ends up being
relevant to you I'll mention it at the end and you can ignore it.

Any chance you'd be up for that in the next couple of weeks?""",
    },
    {
        "id": "dm-graceful-no",
        "trigger": ";vno",
        "label": "DM — accept a no cleanly",
        "channel": "dm",
        "angle": "all",
        "note": "Send this and then actually stop. People talk to each other "
                "in these communities, and how you take a no travels.",
        "body": """Completely understood, {{first_name}} — thanks for telling me rather than just
leaving it. I won't follow up again.

If it's ever useful, I'm happy to send what I learn from the other
conversations, since the aggregate picture might be more interesting than my
product. Either way, thanks for the time you already gave me.""",
    },
    {
        "id": "dm-refund-terms",
        "trigger": ";vref",
        "label": "Fragment — refund terms, drop into any reservation reply",
        "channel": "dm",
        "angle": "all",
        "note": "Keep this verbatim wherever money is mentioned. If you take "
                "deposits you need the terms stated plainly in writing, in "
                "the same message as the ask — not on a page they might read.",
        "body": """On the {{deposit_amount}}: it's fully refundable any time before the band
ships, for any reason or none, and you don't have to explain. Reply here or
email {{contact_email}} and I'll return it the same day. It exists so I can
show a manufacturer real demand, not to lock you into anything. If the project
doesn't reach production, every deposit comes back automatically and I'll say
so publicly.""",
    },
]


def build():
    here = os.path.dirname(os.path.abspath(__file__))

    with open(os.path.join(here, "snippets.json"), "w", encoding="utf-8") as fh:
        json.dump(
            {
                "name": "Vivida outreach snippets",
                "version": "1.0",
                "placeholders": [
                    "{{first_name}}", "{{their_detail}}", "{{deposit_amount}}", "{{unit_price}}",
                    "{{batch_size}}", "{{reservation_cap}}", "{{ship_window}}",
                    "{{site_url}}", "{{contact_email}}",
                ],
                "rules": [
                    "Disclose the commercial interest before anything else.",
                    "No link in a public comment or group post.",
                    "No DM to anyone who has not engaged with you publicly.",
                    "One follow-up maximum, then stop.",
                    "Never claim the NFC read works until it is validated.",
                    "Never attach a cause to the 58% figure.",
                ],
                "snippets": SNIPPETS,
            },
            fh,
            indent=2,
            ensure_ascii=False,
        )

    # TextExpander CSV import: abbreviation, content, label
    te = os.path.join(here, "textexpander.csv")
    with open(te, "w", newline="", encoding="utf-8") as fh:
        w = csv.writer(fh)
        w.writerow(["abbreviation", "content", "label"])
        for s in SNIPPETS:
            w.writerow([s["trigger"], s["body"], s["label"]])

    # Magical CSV: Name, Shortcut, Expansion
    mg = os.path.join(here, "magical.csv")
    with open(mg, "w", newline="", encoding="utf-8") as fh:
        w = csv.writer(fh)
        w.writerow(["Name", "Shortcut", "Expansion"])
        for s in SNIPPETS:
            w.writerow([s["label"], s["trigger"].lstrip(";"), s["body"]])

    print("wrote snippets.json, textexpander.csv, magical.csv (%d snippets)"
          % len(SNIPPETS))


if __name__ == "__main__":
    build()
