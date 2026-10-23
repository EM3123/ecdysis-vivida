"""
Draft generator for public replies.

Every draft here obeys four rules. They are not stylistic:

  1. The commercial interest is disclosed in the first two sentences. You are a
     student with a product, not a neutral researcher. Saying so is what
     survives a moderator reading your post history, and this audience has been
     burned often enough that disclosure reads as credibility rather than as a
     disclaimer.

  2. No links. Not to the site, not to a form. The thread is the thread.

  3. The one statistic available is cited as it was actually published: the
     BETTER registry (Diabetes Care, 2025) found 58% of 2,302 adults with Type 1
     diabetes reported not wearing a medical ID. The paper does not say why.
     Do not add a cause to it. The cause is the thing you are asking about, and
     someone in r/Type1Diabetes has read the paper.

  4. No product claims. The NFC read is not validated yet, so a public comment
     does not describe a band an EMT can tap. It describes a question.

A draft is a starting point you edit, not a thing you paste. If a draft fits a
post so well that it needs no edit, re-read the post.
"""

import random
import textwrap

# ── Opening disclosure. One of these leads every draft. ──────────────────────

DISCLOSURES = [
    "Flagging my bias up front: I'm a first-year student at Carnegie Mellon and "
    "I'm designing a medical ID band, so I'm not a neutral party here.",

    "Worth saying before anything else — I'm a CMU student working on a medical "
    "ID band of my own, so I have a stake in the answer.",

    "Disclosure first: I'm a student at Carnegie Mellon and I'm building a "
    "medical ID band, so take my interest in this with that in mind.",
]

THE_STAT = (
    "The number that got me started: in the BETTER registry published in "
    "Diabetes Care last year, 58% of 2,302 adults with Type 1 said they don't "
    "wear a medical ID. The study doesn't say why, which is the part I can't "
    "get from a paper."
)

CLOSERS = [
    "No link and nothing to sign up for — I'd rather have the real reason than a "
    "polite one.",
    "Not pitching anything in this thread. Happy to be told the premise is wrong.",
    "No ask attached. If the answer is \"the object is fine, I just forget,\" "
    "that's genuinely useful to know.",
]

# ── Per-angle body and question. ─────────────────────────────────────────────

BODIES = {
    "aesthetic": {
        "body": THE_STAT,
        "question": (
            "If you've stopped wearing one, which was it closest to: how it "
            "looked, how it felt on your wrist all day, or a sense that your "
            "phone already covers it?"
        ),
    },
    "parent": {
        "body": (
            "The pattern I keep hearing from parents is that younger kids wear "
            "whatever you put on them, and then somewhere around middle school "
            "the band ends up in a backpack or a drawer. What I can't tell from "
            "the outside is whether that's the object failing or the routine "
            "failing."
        ),
        "question": (
            "If that's roughly what happened at your house — was there a "
            "specific trigger? Something said at school, sports, or did it just "
            "quietly stop being a habit?"
        ),
    },
    "athletic": {
        "body": (
            "My working guess is that a lot of medical ID abandonment is "
            "mechanical rather than emotional: clasps that catch, chains that "
            "snag on equipment, something that gets damp and stays damp. But a "
            "guess from a desk is worth very little."
        ),
        "question": (
            "For you, what actually fails first — the clasp, catching on "
            "something, sweat and irritation, or just not wanting one more "
            "thing on your wrist during a workout?"
        ),
    },
    "alternatives": {
        "body": (
            "I've been reading a lot of threads like this one and the honest "
            "summary seems to be that every option trades away something: metal "
            "tags are durable and look clinical, silicone is comfortable and "
            "looks juvenile, phone lock screens are elegant and nobody can "
            "count on a responder checking one."
        ),
        "question": (
            "What did you end up choosing, and what's the thing about it you've "
            "made peace with rather than actually liking?"
        ),
    },
    "abandonment": {
        "body": THE_STAT,
        "question": (
            "When yours went in the drawer, do you remember whether it was a "
            "decision or a drift? I'm trying to work out whether this is a "
            "design problem or a habit problem, and those need different answers."
        ),
    },
}

PERMISSION_NOTES = {
    "ask_mods_first": (
        "HOLD — message this subreddit's mods before your first reply here. "
        "Send them who you are, that you have a commercial interest, and what "
        "you want to ask. A yes is durable; a guess is a ban."
    ),
    "read_only": (
        "DO NOT REPLY — this sub is on the listen-only list. Useful for language "
        "and pain points, not for engagement."
    ),
    "open": (
        "Disclosed, link-free replies are within this sub's rules as last "
        "checked. Re-read the sidebar if it's been a while."
    ),
}


def generate(angle, permission="open", seed=None):
    """Return a draft reply for a matched post."""
    rng = random.Random(seed)
    spec = BODIES.get(angle, BODIES["alternatives"])

    draft = "\n\n".join([
        rng.choice(DISCLOSURES),
        spec["body"],
        spec["question"],
        rng.choice(CLOSERS),
    ])

    if permission in ("ask_mods_first", "read_only"):
        return f"[{PERMISSION_NOTES[permission]}]\n\n{draft}"
    return draft


def wrap(text, width=78):
    return "\n\n".join(
        textwrap.fill(p, width=width) for p in text.split("\n\n")
    )


MOD_MESSAGE = """\
Subject: Permission to ask a research question (student, disclosed commercial interest)

Hi mods,

I'm a first-year student at Carnegie Mellon designing a medical ID band, and I
want to be upfront that this is a commercial project, not a class assignment.

I'd like to ask members one question: why medical IDs end up unworn. I'm not
asking to post a link, a survey, a signup, or a product. If a plain, disclosed
question in a comment isn't something you allow, I'll respect that and keep
reading without replying.

Is there a form of this you'd be willing to permit?

Thanks for the work you do keeping this place usable.
Edmund Michalski
"""
