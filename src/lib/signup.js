// Checks a waitlist signup before it is stored. Shared by the API route and its
// tests. The address becomes a file name, so the pattern allows no slashes.

const EMAIL = /^[a-z0-9._%+'-]{1,64}@[a-z0-9-]+(\.[a-z0-9-]+)+$/;

const text = (value) =>
  typeof value === "string" ? value.trim().slice(0, 40) : "";

// Labels come from our own pages, so letters, digits, spaces and dashes cover
// them. Dropping the rest keeps markup and spreadsheet formulas out of the list.
const label = (value) => text(value).replace(/[^\p{L}\p{N} _-]/gu, "").replace(/^[\s-]+/, "");

// Longest body the form can honestly send, with room to spare.
export const MAX_BODY = 2000;

/** Whether a request came from a page on this same site. */
export function sameSite(headers) {
  try {
    return new URL(headers.get("origin")).host === headers.get("host");
  } catch {
    return false;
  }
}

/**
 * Counts tries per visitor address and says when one has had enough. The count
 * lives in the running server's memory, so it slows a flood down but is not a
 * hard guarantee across servers. The table is capped so it can't grow forever.
 */
export function tryLimiter({ limit = 10, windowMs = 600_000, maxKeys = 5000 } = {}) {
  const seen = new Map();
  return (key, now = Date.now()) => {
    const entry = seen.get(key);
    if (entry && now - entry.start < windowMs) return ++entry.count <= limit;
    seen.delete(key);
    if (seen.size >= maxKeys) seen.delete(seen.keys().next().value);
    seen.set(key, { start: now, count: 1 });
    return true;
  };
}

export function readSignup(body) {
  if (!body || typeof body !== "object") return { error: "bad_request" };
  // People never see the "website" field, so only a bot fills it in.
  if (text(body.website)) return { bot: true };
  const email =
    typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  if (email.length > 254 || !EMAIL.test(email) || email.includes(".."))
    return { error: "bad_email" };
  return { email, species: label(body.species), source: label(body.source) };
}
