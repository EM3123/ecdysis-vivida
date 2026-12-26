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

// Slips that send mail to nowhere, or to a stranger's server.
const SLIPS = {
  "gmail.com": ["gmial.com", "gmai.com", "gmal.com", "gamil.com", "gnail.com", "gmail.con", "gmail.co", "gmail.cm", "gmaill.com"],
  "yahoo.com": ["yaho.com", "yahooo.com", "yahoo.con", "yhoo.com"],
  "hotmail.com": ["hotmial.com", "hotmai.com", "hotmal.com", "hotmail.con"],
  "outlook.com": ["outlok.com", "outloo.com", "outlook.con"],
  "icloud.com": ["iclod.com", "icloud.con", "iclould.com", "icoud.com"],
};

/** The address someone probably meant, or null if theirs looks fine. */
export function likelyMeant(email) {
  const at = email.trim().lastIndexOf("@");
  if (at < 1) return null;
  const host = email.trim().slice(at + 1).toLowerCase();
  const right = Object.keys(SLIPS).find((h) => SLIPS[h].includes(host));
  return right ? `${email.trim().slice(0, at)}@${right}` : null;
}

/** The signups as a spreadsheet file, oldest first. */
export function toCsv(rows) {
  const columns = ["email", "joinedAt", "source", "species"];
  // A cell that starts with one of these is run as a formula by a spreadsheet.
  const cell = (v) => `"${String(v ?? "").replace(/^[=+@-]/, "'$&").replaceAll('"', '""')}"`;
  const sorted = [...rows].sort((a, b) => String(a.joinedAt).localeCompare(String(b.joinedAt)));
  return [columns, ...sorted.map((r) => columns.map((c) => r[c]))]
    .map((r) => r.map(cell).join(","))
    .join("\n") + "\n";
}
