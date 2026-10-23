#!/usr/bin/env python3
"""
Vivida listener - finds conversations about medical-ID non-wear and drafts a
reply for you to edit and post yourself.

What this does NOT do, by design:
  - It never posts, comments, votes, or sends a DM. The Reddit client is opened
    in read-only mode and asserts that before it starts.
  - It does not try to look human or evade moderation. The alert carries each
    subreddit's permission state so you follow the rule instead of testing it.

Usage:
    python listen.py --sample            # offline: test matching, no credentials
    python listen.py --dry-run           # live read, print only, no webhooks
    python listen.py                     # one pass, send alerts
    python listen.py --loop              # keep running at LOOP_INTERVAL_MINUTES
    python listen.py --backfill 300      # deeper first sweep
"""

import argparse
import os
import sys
import time
from datetime import datetime, timezone

import config
import drafts
import matcher
import notify
import store

if hasattr(sys.stdout, "reconfigure"):          # Windows console is cp1252
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")

SAMPLE_POSTS = [
    ("Type1Diabetes", "I hate wearing my medical ID",
     "Diagnosed at 9, I am 24 now. The steel bracelet makes me feel like a "
     "patient every time I look down at it so it lives in my nightstand."),
    ("Parenting", "Son refuses to wear his medical alert bracelet",
     "He is 12 and started middle school in August. Says the other kids asked "
     "what it was. Now it is in his backpack and I am terrified."),
    ("FoodAllergies", "EpiPen bracelet recommendations?",
     "Looking for medical ID alternatives that do not look clinical. My "
     "daughter has a peanut allergy and will not wear the one we bought."),
    ("diabetes", "Anyone else stop wearing theirs during sports?",
     "The clasp caught on a barbell at the gym and snapped. Stopped wearing it "
     "after that, it sits in a drawer now."),
    ("Parenting", "Best lunchbox for kindergarten?",
     "Totally unrelated post that should not match anything."),
]


def _age_hours(created_utc):
    return (datetime.now(timezone.utc).timestamp() - created_utc) / 3600.0


def build_client():
    import praw

    missing = [
        k for k in ("REDDIT_CLIENT_ID", "REDDIT_CLIENT_SECRET", "REDDIT_USER_AGENT")
        if not os.environ.get(k)
    ]
    if missing:
        sys.exit(
            "Missing credentials: " + ", ".join(missing) +
            "\nCopy .env.example to .env and fill it in, or set them in the "
            "environment. See README.md."
        )

    reddit = praw.Reddit(
        client_id=os.environ["REDDIT_CLIENT_ID"],
        client_secret=os.environ["REDDIT_CLIENT_SECRET"],
        user_agent=os.environ["REDDIT_USER_AGENT"],
        ratelimit_seconds=600,
    )
    reddit.read_only = True
    assert reddit.read_only, "refusing to run with a writable Reddit client"
    return reddit


def fetch(reddit, name, limit):
    """Yield normalized post dicts from r/<name>/new."""
    for s in reddit.subreddit(name).new(limit=limit):
        yield {
            "id": s.id,
            "subreddit": name,
            "title": s.title or "",
            "body": s.selftext or "",
            "author": str(s.author) if s.author else "[deleted]",
            "score": s.score,
            "created_utc": s.created_utc,
            "url": "https://reddit.com" + s.permalink,
        }


def fetch_sample():
    for i, (sub, title, body) in enumerate(SAMPLE_POSTS):
        yield {
            "id": "sample%d" % i,
            "subreddit": sub,
            "title": title,
            "body": body,
            "author": "sample_user_%d" % i,
            "score": 12,
            "created_utc": datetime.now(timezone.utc).timestamp() - 3600,
            "url": "https://reddit.com/r/example/comments/sample",
        }


def permission_for(name):
    for entry in config.SUBREDDITS:
        if entry["name"].lower() == name.lower():
            return entry.get("permission", "open")
    return "open"


def run_pass(reddit, args):
    seen = store.load_seen()
    alerts = 0
    scanned = 0
    skipped = {"seen": 0, "old": 0, "low_score": 0, "no_match": 0}

    if args.sample:
        sources = [("sample", list(fetch_sample()))]
    else:
        sources = [(e["name"], None) for e in config.SUBREDDITS]

    for i, (name, preloaded) in enumerate(sources):
        if args.sample:
            posts = preloaded
        else:
            print("r/%s ..." % name, flush=True)
            try:
                limit = args.backfill or config.POSTS_PER_SUBREDDIT
                posts = list(fetch(reddit, name, limit))
            except Exception as exc:                      # noqa: BLE001
                print("  ! could not read r/%s: %s" % (name, exc))
                continue

        for post in posts:
            scanned += 1

            if post["id"] in seen:
                skipped["seen"] += 1
                continue
            if _age_hours(post["created_utc"]) > config.MAX_POST_AGE_HOURS:
                skipped["old"] += 1
                continue
            if post["score"] < config.MIN_SCORE:
                skipped["low_score"] += 1
                continue

            hit = matcher.match(post["title"], post["body"])
            if not hit:
                skipped["no_match"] += 1
                seen.add(post["id"])
                continue

            permission = permission_for(post["subreddit"])
            draft = drafts.generate(hit["angle"], permission, seed=post["id"])

            angle_label = notify.ANGLE_LABEL.get(hit["angle"], hit["angle"])
            print()
            print("-" * 78)
            print("  r/%s  |  %s  |  %s  |  strength %d" % (
                post["subreddit"],
                notify.PERMISSION_FLAG.get(permission, permission),
                angle_label,
                hit["score"],
            ))
            print("  %s" % post["title"])
            print("  u/%s | %d pts | %s" % (
                post["author"], post["score"], post["url"]))
            print()
            print(drafts.wrap(draft, 74))
            print("-" * 78)

            seen.add(post["id"])
            store.log_lead(post, hit, permission)
            alerts += 1

            if not args.dry_run:
                sent = notify.dispatch(post, hit, permission, draft)
                if sent:
                    print("  -> alerted via %s" % ", ".join(sent))
                elif not notify.configured():
                    print("  -> no notifier configured; console only")

            if alerts >= config.MAX_ALERTS_PER_RUN:
                print("\n! hit the %d-alert cap for this run. That usually means "
                      "a pattern is too loose, not that you found a goldmine. "
                      "Check config.py before the next pass."
                      % config.MAX_ALERTS_PER_RUN)
                break

        if alerts >= config.MAX_ALERTS_PER_RUN:
            break
        if not args.sample and i < len(sources) - 1:
            time.sleep(config.SLEEP_BETWEEN_SUBS)

    store.save_seen(seen)
    print("\nScanned %d posts | %d alerts | skipped %d seen, %d stale, "
          "%d low-score, %d unmatched" % (
              scanned, alerts, skipped["seen"], skipped["old"],
              skipped["low_score"], skipped["no_match"]))
    return alerts


def main():
    ap = argparse.ArgumentParser(
        description=__doc__,
        formatter_class=argparse.RawDescriptionHelpFormatter,
    )
    ap.add_argument("--dry-run", action="store_true",
                    help="read and print, but send no webhooks")
    ap.add_argument("--sample", action="store_true",
                    help="use built-in fixtures; needs no credentials")
    ap.add_argument("--loop", action="store_true",
                    help="run forever at LOOP_INTERVAL_MINUTES")
    ap.add_argument("--backfill", type=int, default=0,
                    help="posts per subreddit for a deeper sweep")
    args = ap.parse_args()

    reddit = None if args.sample else build_client()

    if not args.loop:
        run_pass(reddit, args)
        return

    print("Looping every %d min. Ctrl-C to stop." % config.LOOP_INTERVAL_MINUTES)
    while True:
        try:
            run_pass(reddit, args)
        except KeyboardInterrupt:
            print("\nStopped.")
            return
        except Exception as exc:                          # noqa: BLE001
            print("! pass failed, retrying next interval: %s" % exc)
        time.sleep(config.LOOP_INTERVAL_MINUTES * 60)


if __name__ == "__main__":
    main()
