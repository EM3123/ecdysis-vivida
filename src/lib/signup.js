// Checks a waitlist signup before it is stored. Shared by the API route and its
// tests. The address becomes a file name, so the pattern allows no slashes.

const EMAIL = /^[a-z0-9._%+'-]{1,64}@[a-z0-9-]+(\.[a-z0-9-]+)+$/;

const text = (value) =>
  typeof value === "string" ? value.trim().slice(0, 40) : "";

export function readSignup(body) {
  if (!body || typeof body !== "object") return { error: "bad_request" };
  // People never see the "website" field, so only a bot fills it in.
  if (text(body.website)) return { bot: true };
  const email =
    typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  if (email.length > 254 || !EMAIL.test(email) || email.includes(".."))
    return { error: "bad_email" };
  return { email, species: text(body.species), source: text(body.source) };
}
