"""Seen-post state and the lead log."""

import csv
import json
import os
from datetime import datetime, timezone

STATE_PATH = os.environ.get("VIVIDA_STATE", "state/seen.json")
LEADS_PATH = os.environ.get("VIVIDA_LEADS", "state/leads.csv")
MAX_SEEN = 5000

LEAD_FIELDS = [
    "first_seen_utc", "subreddit", "permission", "angle", "score",
    "post_id", "author", "title", "url", "replied", "dm_sent", "outcome",
]


def _ensure_dir(path):
    parent = os.path.dirname(path)
    if parent:
        os.makedirs(parent, exist_ok=True)


def load_seen():
    try:
        with open(STATE_PATH, encoding="utf-8") as fh:
            return set(json.load(fh).get("ids", []))
    except (FileNotFoundError, json.JSONDecodeError):
        return set()


def save_seen(ids):
    _ensure_dir(STATE_PATH)
    trimmed = list(ids)[-MAX_SEEN:]
    with open(STATE_PATH, "w", encoding="utf-8") as fh:
        json.dump(
            {"updated_utc": datetime.now(timezone.utc).isoformat(),
             "ids": trimmed},
            fh, indent=1,
        )


def log_lead(post, hit, permission):
    """
    Append a matched post to leads.csv. The trailing columns (replied, dm_sent,
    outcome) are yours to fill in by hand — this is the funnel record the plan's
    metrics table asks for, and nothing else is going to populate it for you.
    """
    _ensure_dir(LEADS_PATH)
    is_new = not os.path.exists(LEADS_PATH)
    with open(LEADS_PATH, "a", newline="", encoding="utf-8") as fh:
        writer = csv.DictWriter(fh, fieldnames=LEAD_FIELDS)
        if is_new:
            writer.writeheader()
        writer.writerow({
            "first_seen_utc": datetime.now(timezone.utc).isoformat(timespec="seconds"),
            "subreddit": post["subreddit"],
            "permission": permission,
            "angle": hit["angle"],
            "score": hit["score"],
            "post_id": post["id"],
            "author": post["author"],
            "title": post["title"][:180],
            "url": post["url"],
            "replied": "",
            "dm_sent": "",
            "outcome": "",
        })
