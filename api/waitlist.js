// The waitlist. POST puts an address on it, DELETE takes one off. Each signup is
// a file in the project's private Vercel Blob store.
//
// Each signup is one small JSON file named after the address, so the list can be
// read in the Vercel dashboard (Storage > vivida-waitlist) and signing up twice
// can't create a duplicate. Production and preview signups sit in separate
// folders, so test entries never mix with real ones.
//
// No reply ever says whether an address was on the list.

import { del, head, put } from "@vercel/blob";
import { MAX_BODY, readSignup, sameSite, tryLimiter } from "../src/lib/signup.js";

const reply = (status, body) =>
  Response.json(body, { status, headers: { "Cache-Control": "no-store" } });

const allow = tryLimiter();

const pathFor = (email) =>
  `${process.env.VERCEL_ENV === "production" ? "signups" : "test"}/${email}.json`;

const isForm = (request) =>
  request.headers.get("content-type")?.startsWith("application/x-www-form-urlencoded");

/** The signup in a request, or the reply that refuses it. */
async function read(request) {
  const { headers } = request;
  const refuse = (status, error) => ({ refused: reply(status, { error }) });
  if (!sameSite(headers)) return refuse(403, "forbidden");
  // Vercel sets this header itself, so a visitor can't fake it.
  if (!allow(headers.get("x-real-ip") ?? "unknown")) return refuse(429, "slow_down");
  const form = isForm(request);
  if (!form && !headers.get("content-type")?.startsWith("application/json"))
    return refuse(415, "bad_request");
  if (Number(headers.get("content-length")) > MAX_BODY) return refuse(413, "bad_request");

  let body;
  try {
    const raw = await request.text();
    if (raw.length > MAX_BODY) return refuse(413, "bad_request");
    body = form ? Object.fromEntries(new URLSearchParams(raw)) : JSON.parse(raw);
  } catch {
    return refuse(400, "bad_request");
  }
  const signup = readSignup(body);
  if (signup.bot) return { refused: reply(200, { ok: true }) };
  if (signup.error) return refuse(400, signup.error);
  return { signup };
}

async function join(request) {
  const { signup, refused } = await read(request);
  if (refused) return refused;

  const path = pathFor(signup.email);
  const record = { ...signup, joinedAt: new Date().toISOString() };
  try {
    await put(path, JSON.stringify(record, null, 2), {
      access: "private",
      contentType: "application/json",
      addRandomSuffix: false,
      allowOverwrite: false,
    });
  } catch (err) {
    // A second signup from the same address is refused by the store. That is a
    // success for the visitor. Anything else is a real failure.
    const exists = await head(path).then(
      () => true,
      () => false,
    );
    if (!exists) {
      console.error("waitlist: signup not saved", err?.name);
      return reply(500, { error: "not_saved" });
    }
  }
  return reply(200, { ok: true });
}

// The form works before the page's code has loaded, or if it never does. The
// browser then sends it the old way and needs a page back, not data.
const page = (status, title, text) =>
  new Response(
    `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta name="robots" content="noindex"><title>${title} | Vivida</title><body style="margin:0;padding:12vh 6vw;background:#f9b4c6;color:#4a0716;font:500 1.25rem/1.45 system-ui,sans-serif"><h1 style="font-size:3rem;line-height:1">${title}</h1><p>${text}</p><p><a href="/" style="color:inherit">Back to Vivida</a></p>`,
    { status, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } },
  );

export async function POST(request) {
  const wantsPage = isForm(request);
  const res = await join(request);
  if (!wantsPage) return res;
  if (res.ok) return page(200, "Got it.", "We’ll write to you when the band is real.");
  if (res.status === 400) return page(400, "That address looks wrong.", "Go back, check it and try again.");
  return page(res.status, "That didn’t save.", "Go back and try again in a few minutes.");
}

export async function DELETE(request) {
  const { signup, refused } = await read(request);
  if (refused) return refused;
  try {
    // Deleting an address that isn't there is not an error.
    await del(pathFor(signup.email));
  } catch (err) {
    console.error("waitlist: address not removed", err?.name);
    return reply(500, { error: "not_removed" });
  }
  return reply(200, { ok: true });
}
