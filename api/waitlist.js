// Stores one waitlist signup in the project's private Vercel Blob store.
//
// Each signup is one small JSON file named after the address, so the list can be
// read in the Vercel dashboard (Storage > vivida-waitlist) and signing up twice
// can't create a duplicate. Production and preview signups sit in separate
// folders, so test entries never mix with real ones.
//
// The reply never says whether an address was already on the list.

import { head, put } from "@vercel/blob";
import { readSignup } from "../src/lib/signup.js";

const reply = (status, body) =>
  Response.json(body, { status, headers: { "Cache-Control": "no-store" } });

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return reply(400, { error: "bad_request" });
  }

  const signup = readSignup(body);
  if (signup.bot) return reply(200, { ok: true });
  if (signup.error) return reply(400, { error: signup.error });

  const folder = process.env.VERCEL_ENV === "production" ? "signups" : "test";
  const path = `${folder}/${signup.email}.json`;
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
