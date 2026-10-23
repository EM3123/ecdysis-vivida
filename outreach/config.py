"""
Tunables for the Vivida listener. Edit this file; leave the rest alone.

Two rules encoded here rather than left to memory:

  1. Every subreddit carries a `permission` field. Patient communities differ on
     whether someone with a commercial interest may post at all. The alert shows
     this field so the rule is in front of you at the moment you decide to reply,
     not buried in a sidebar you read once in October.

  2. Matching is proximity-based, not keyword-based. "hate" and "bracelet" in the
     same sentence is a lead; "hate" and "bracelet" four paragraphs apart is not.
"""

# ─── Where to listen ─────────────────────────────────────────────────────────
#
# permission values:
#   "open"            — self-promo rules permit disclosed, non-link replies.
#   "ask_mods_first"   — message the mods before your first reply here. Several
#                        of these subs will say yes to a disclosed student
#                        project and ban you for guessing. Asking costs a day.
#   "read_only"        — listen for language and pain points, do not reply.
#
# Verify each one yourself against the current sidebar before you rely on it.
# These are starting assumptions from October 2026, not standing permissions.

SUBREDDITS = [
    {"name": "Type1Diabetes", "permission": "ask_mods_first"},
    {"name": "diabetes", "permission": "ask_mods_first"},
    {"name": "diabetes_t1", "permission": "ask_mods_first"},
    {"name": "FoodAllergies", "permission": "ask_mods_first"},
    {"name": "Parenting", "permission": "open"},
    {"name": "Mommit", "permission": "open"},
    {"name": "keto", "permission": "read_only"},
    {"name": "CMU", "permission": "open"},
    {"name": "Pittsburgh", "permission": "open"},
]

# ─── What counts as a lead ───────────────────────────────────────────────────

# The object under discussion. A post must mention one of these.
OBJECT_TERMS = r"""
    medical \s? (id|alert|bracelet|tag|jewel\w*)
  | med(ic|ical)? \s? (id|alert)
  | alert \s? bracelet
  | id \s? bracelet
  | dog \s? tags?
  | road \s? id
  | medicalert
  | epi[\s-]?pen \s? (bracelet|band|holder|case|jewelry)
  | (bracelet|wristband|wrist \s? band|band|necklace|anklet|charm|pendant)
"""

# Pain language, bucketed by the positioning angle it implies. The bucket that
# matches picks which draft you get.
PAIN_TERMS = {
    "aesthetic": r"""
        hate | hated | embarrass\w* | ugly | hideous | fugly | clunky | bulky
      | stigma\w* | looks? \s like \s a \s (patient|hospital|medical) \w*
      | feel \s like \s a \s patient | self[\s-]?conscious | ashamed
      | don'?t \s want \s to \s look | too \s clinical | medical[\s-]?looking
      | labels? \s me | advertis\w* \s my
    """,
    "parent": r"""
        (son|daughter|kid|kiddo|child|teen|teenager|toddler|he|she|they)
          \s (refuses?|won'?t|wont|will \s not|keeps? \s (taking|tak\w+)|hates?|rips?|pulls?)
      | refuses? \s to \s wear | won'?t \s (wear|keep) | keeps? \s taking \s it \s off
      | takes? \s it \s off | loses? \s (it|them) | middle \s school | peer \s pressure
      | made \s fun \s of | teased
    """,
    "athletic": r"""
        (catch\w*|snag\w*|caught) \s (on|in) | clasp | chain \s (break|broke|snap\w*)
      | sweat\w* | chafe\w* | chafing | rash | irritat\w* | sensory
      | during \s (practice|games?|sports?|running|lifting|swimming|climbing)
      | gym | barbell | basketball | soccer | swim\w* | wrestl\w* | climb\w*
      | pool | shower | clank\w* | jingl\w* | too \s tight | too \s loose
    """,
    "alternatives": r"""
        alternativ\w* | instead \s of | any \s(one|body) \s (use|wear|tried|recommend)
      | recommend\w* | looking \s for | better \s option | what \s do \s you \s (use|wear)
      | worth \s it | should \s i \s (get|wear|buy) | tattoo
      | wondering \s what \s (people|others|you|everyone) \s (use|wear|got|have)
      | what \s (do|does) \s (people|everyone|you \s guys) \s (use|wear|have)
      | (want|need|looking) \s to \s (get|buy|find) \s a? \s?(new|better|nicer)
      | (new|nicer|better) \s (one|medical|bracelet|necklace|id)
      | phone \s (is|was|should \s be) \s enough | medical \s id \s on \s my \s phone
      | apple \s watch | smart \s?watch
    """,
    "abandonment": r"""
        stopped \s wearing | quit \s wearing | gave \s up \s (on|wearing)
      | in \s (a|my|the) \s drawer | sits? \s in \s a \s drawer | never \s wear\w*
      | haven'?t \s worn | don'?t \s wear | burnout | fatigue | forgot \s to \s wear
    """,
}

# High-intent exact phrases. These match on their own, no proximity needed, and
# score higher because the person has already named the problem for you.
EXACT_PHRASES = {
    "aesthetic": [
        "hate wearing medical id", "hate my medical id", "hate medical alert",
        "ugly medical alert", "ugly medical id", "ugly bracelet",
        "medical id burnout",
    ],
    "parent": [
        "son refuses to wear", "daughter refuses to wear",
        "refuses to wear his medical", "refuses to wear her medical",
        "won't wear his medical id", "won't wear her medical id",
    ],
    "alternatives": [
        "medical id alternatives", "medical alert alternatives",
        "epipen bracelet", "epipen jewelry",
    ],
    "abandonment": [
        "stop wearing medical id", "stopped wearing my medical id",
        "stop wearing bracelet", "stopped wearing my bracelet",
        "stopped wearing my medical alert", "stopped wearing my medical",
        "stopped wearing it", "never wear my medical id",
        "sits in a drawer", "in a drawer for",
    ],
}

# Characters allowed between the object term and the pain term, in either order.
PROXIMITY = 120

# Obvious noise. A hit here drops the post regardless of score.
EXCLUDE_TERMS = r"""
    \[removed\] | \[deleted\]
  | (my|our) \s (company|startup|brand|shop|store|etsy)
  | (we|i) \s (just \s)? (launched|released|are \s selling|sell)
  | discount \s code | coupon | affiliate | giveaway
  | survey \s for \s (my|a) \s (class|course|marketing)
  | dropship\w*
"""

# ─── Pacing ──────────────────────────────────────────────────────────────────

POSTS_PER_SUBREDDIT = 60      # how deep into /new to look each pass
SLEEP_BETWEEN_SUBS = 2.0      # seconds, courtesy pause between subreddits
MAX_POST_AGE_HOURS = 72       # older than this is a cold thread, skip it
MIN_SCORE = 2                 # a 1-point post is usually not a live conversation
LOOP_INTERVAL_MINUTES = 30    # only used by --loop
MAX_ALERTS_PER_RUN = 12       # a burst past this means a bad pattern, not a bonanza
