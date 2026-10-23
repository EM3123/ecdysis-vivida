"""Discord and Telegram delivery. Either, both, or neither (console only)."""

import os
import textwrap

import requests

DISCORD_URL = os.environ.get("DISCORD_WEBHOOK_URL", "").strip()
TG_TOKEN = os.environ.get("TELEGRAM_BOT_TOKEN", "").strip()
TG_CHAT = os.environ.get("TELEGRAM_CHAT_ID", "").strip()
TIMEOUT = 15

ANGLE_LABEL = {
    "aesthetic": "Aesthetic / stigma",
    "parent": "Parent — child removes it",
    "athletic": "Athletic / comfort",
    "alternatives": "Shopping for alternatives",
    "abandonment": "Already abandoned it",
}

PERMISSION_COLOR = {
    "open": 0x3BA55D,            # green — reply when you have something to say
    "ask_mods_first": 0xE8A33D,  # amber — stop and ask
    "read_only": 0xED4245,       # red — do not reply
}

PERMISSION_FLAG = {
    "open": "OPEN",
    "ask_mods_first": "ASK MODS FIRST",
    "read_only": "DO NOT REPLY",
}


def _trim(text, limit):
    text = text or ""
    return text if len(text) <= limit else text[: limit - 1] + "…"


def to_discord(post, hit, permission, draft):
    if not DISCORD_URL:
        return False
    payload = {
        "username": "Vivida listener",
        "embeds": [{
            "title": _trim(post["title"], 240),
            "url": post["url"],
            "color": PERMISSION_COLOR.get(permission, 0x5865F2),
            "description": _trim(
                "\n".join(f"> {e}" for e in hit["evidence"]), 1200
            ),
            "fields": [
                {"name": "Subreddit", "value": f"r/{post['subreddit']}", "inline": True},
                {"name": "Author", "value": f"u/{post['author']}", "inline": True},
                {"name": "Score", "value": str(post["score"]), "inline": True},
                {"name": "Angle", "value": ANGLE_LABEL.get(hit["angle"], hit["angle"]), "inline": True},
                {"name": "Match strength", "value": str(hit["score"]), "inline": True},
                {"name": "Permission", "value": PERMISSION_FLAG.get(permission, permission), "inline": True},
                {"name": "Draft (edit before posting)", "value": _trim(draft, 1020)},
            ],
            "footer": {"text": "Read-only listener. Nothing was posted on your behalf."},
        }],
    }
    r = requests.post(DISCORD_URL, json=payload, timeout=TIMEOUT)
    r.raise_for_status()
    return True


def to_telegram(post, hit, permission, draft):
    if not (TG_TOKEN and TG_CHAT):
        return False
    body = textwrap.dedent(f"""\
        *{PERMISSION_FLAG.get(permission, permission)}* · r/{post['subreddit']}
        *{_trim(post['title'], 200)}*
        u/{post['author']} · {post['score']} pts · {ANGLE_LABEL.get(hit['angle'], hit['angle'])}

        {_trim(hit['evidence'][0] if hit['evidence'] else '', 400)}

        {post['url']}

        — draft, edit before posting —
        {_trim(draft, 2000)}
    """)
    r = requests.post(
        f"https://api.telegram.org/bot{TG_TOKEN}/sendMessage",
        json={
            "chat_id": TG_CHAT,
            "text": body,
            "parse_mode": "Markdown",
            "disable_web_page_preview": False,
        },
        timeout=TIMEOUT,
    )
    r.raise_for_status()
    return True


def dispatch(post, hit, permission, draft):
    """Send to whatever is configured. Returns a list of channels that took it."""
    sent = []
    for name, fn in (("discord", to_discord), ("telegram", to_telegram)):
        try:
            if fn(post, hit, permission, draft):
                sent.append(name)
        except requests.RequestException as exc:
            print(f"  ! {name} delivery failed: {exc}")
    return sent


def configured():
    return bool(DISCORD_URL) or bool(TG_TOKEN and TG_CHAT)
