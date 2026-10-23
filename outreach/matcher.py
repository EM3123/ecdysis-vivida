"""Proximity matching of post text against the config's term buckets."""

import re

import config


def _compile(pattern):
    return re.compile(pattern, re.IGNORECASE | re.VERBOSE)


_OBJECTS = _compile(config.OBJECT_TERMS.replace("\n", ""))
_EXCLUDE = _compile(config.EXCLUDE_TERMS.replace("\n", ""))
_PAINS = {
    angle: _compile(pattern.replace("\n", ""))
    for angle, pattern in config.PAIN_TERMS.items()
}
_PHRASES = {
    angle: [re.compile(re.escape(p).replace(r"\ ", r"\s+"), re.IGNORECASE)
            for p in phrases]
    for angle, phrases in config.EXACT_PHRASES.items()
}


def _snippet(text, start, end, pad=60):
    a = max(0, start - pad)
    b = min(len(text), end + pad)
    out = text[a:b].replace("\n", " ")
    out = re.sub(r"\s+", " ", out).strip()
    return ("..." if a > 0 else "") + out + ("..." if b < len(text) else "")


def match(title, body):
    """
    Score a post and pick its angle.

    Returns None for no match, else:
        {"angle": str, "score": int, "evidence": [str, ...]}

    An exact phrase scores 5. An object term and a pain term within
    config.PROXIMITY characters of each other, in either order, scores 2 and
    names the angle from the pain bucket that hit.
    """
    text = f"{title}\n\n{body or ''}"

    if _EXCLUDE.search(text):
        return None

    hits = []          # (angle, score, evidence)

    for angle, patterns in _PHRASES.items():
        for pat in patterns:
            m = pat.search(text)
            if m:
                hits.append((angle, 5, _snippet(text, m.start(), m.end())))
                break

    objects = list(_OBJECTS.finditer(text))
    if objects:
        for angle, pain in _PAINS.items():
            for pm in pain.finditer(text):
                near = min(
                    objects,
                    key=lambda om: min(
                        abs(om.start() - pm.end()), abs(pm.start() - om.end())
                    ),
                )
                gap = min(
                    abs(near.start() - pm.end()), abs(pm.start() - near.end())
                )
                if gap <= config.PROXIMITY:
                    lo = min(near.start(), pm.start())
                    hi = max(near.end(), pm.end())
                    hits.append((angle, 2, _snippet(text, lo, hi)))
                    break

    if not hits:
        return None

    total = sum(h[1] for h in hits)
    best = max(hits, key=lambda h: h[1])
    evidence = []
    for h in hits:
        if h[2] not in evidence:
            evidence.append(h[2])

    return {"angle": best[0], "score": total, "evidence": evidence[:3]}
