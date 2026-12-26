import assert from "node:assert/strict";
import { test } from "node:test";
import { readFileSync } from "node:fs";
import { DELETE, POST } from "../api/waitlist.js";
import { likelyMeant, readSignup, sameSite, toCsv, tryLimiter } from "../src/lib/signup.js";

test("keeps a normal signup and lowercases the address", () => {
  assert.deepEqual(
    readSignup({ email: " Jane.Doe+kids@Example.com ", species: "Boa", source: "consumer-page" }),
    { email: "jane.doe+kids@example.com", species: "Boa", source: "consumer-page" },
  );
});

test("refuses addresses that aren't addresses or could escape the folder", () => {
  for (const email of [undefined, 7, "", "jane", "jane@", "a/b@example.com", "../x@example.com", "a@b..com", "a@example.com/x", "x".repeat(65) + "@example.com"])
    assert.equal(readSignup({ email }).error, "bad_email", String(email));
  assert.equal(readSignup(null).error, "bad_request");
});

test("a filled hidden field marks a bot", () => {
  assert.deepEqual(readSignup({ email: "a@example.com", website: "http://x" }), { bot: true });
});

test("extra fields are dropped and long ones are cut", () => {
  const s = readSignup({ email: "a@example.com", species: "x".repeat(500), admin: true });
  assert.equal(s.species.length, 40);
  assert.equal("admin" in s, false);
});

test("labels lose markup and spreadsheet formulas", () => {
  const s = readSignup({ email: "a@example.com", species: "<b>Boa</b>", source: "=HYPERLINK(1)" });
  assert.equal(s.species, "bBoab");
  assert.equal(s.source, "HYPERLINK1");
  assert.equal(readSignup({ email: "a@example.com", source: "-1+1" }).source, "11");
});

test("only pages on the same site count as same-site", () => {
  const h = (origin) => new Headers({ host: "vivida.test", ...(origin && { origin }) });
  assert.equal(sameSite(h("https://vivida.test")), true);
  for (const o of ["https://evil.test", "https://vivida.test.evil.test", "null", undefined])
    assert.equal(sameSite(h(o)), false, String(o));
});

test("the limiter stops one address, not others, and lets it back in later", () => {
  const allow = tryLimiter({ limit: 2, windowMs: 1000, maxKeys: 2 });
  assert.deepEqual([allow("a", 0), allow("a", 1), allow("a", 2), allow("b", 3)], [true, true, false, true]);
  assert.equal(allow("a", 1001), true);
});

test("the route refuses bad requests before it reaches storage", async () => {
  const send = (headers, body, ip) =>
    POST(new Request("https://vivida.test/api/waitlist", {
      method: "POST",
      headers: { host: "vivida.test", origin: "https://vivida.test", "content-type": "application/json", "x-real-ip": ip, ...headers },
      body,
    })).then((r) => r.status);
  assert.equal(await send({ origin: "https://evil.test" }, "{}", "1"), 403);
  assert.equal(await send({ "content-type": "text/plain" }, "{}", "1"), 415);
  assert.equal(await send({}, JSON.stringify({ email: "x".repeat(3000) }), "1"), 413);
  assert.equal(await send({}, "{nope", "1"), 400);
  assert.equal(await send({}, '{"email":"nope"}', "1"), 400);
  const many = [];
  for (let i = 0; i < 11; i++) many.push(await send({}, '{"email":"nope"}', "2"));
  assert.deepEqual([many[9], many[10]], [400, 429]);
});

test("the page has no inline scripts, which the content security policy would block", () => {
  const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
  assert.equal(/<script(?![^>]*\bsrc=)/.test(html), false);
});

test("a slip in a common mail address is caught, and a right one is left alone", () => {
  assert.equal(likelyMeant("sam.lee@gmial.com "), "sam.lee@gmail.com");
  assert.equal(likelyMeant("Sam@YAHOO.CON"), "Sam@yahoo.com");
  for (const ok of ["a@gmail.com", "a@andrew.cmu.edu", "a@ymail.com", "a@yahoo.co.uk", "", "gmial.com", "@gmial.com"])
    assert.equal(likelyMeant(ok), null, ok);
});

test("a form sent without the page's code gets a page back", async () => {
  const send = (body, ip) =>
    POST(new Request("https://vivida.test/api/waitlist", {
      method: "POST",
      headers: { host: "vivida.test", origin: "https://vivida.test", "content-type": "application/x-www-form-urlencoded", "x-real-ip": ip },
      body,
    }));
  const bad = await send("email=nope&website=", "form-1");
  assert.equal(bad.status, 400);
  assert.match(bad.headers.get("content-type"), /text\/html/);
  assert.match(await bad.text(), /looks wrong/);
  const bot = await send("email=a%40example.com&website=x", "form-2");
  assert.equal(bot.status, 200);
});

test("taking an address off the list is guarded like joining it", async () => {
  const send = (headers, body, ip = "del-1") =>
    DELETE(new Request("https://vivida.test/api/waitlist", {
      method: "DELETE",
      headers: { host: "vivida.test", origin: "https://vivida.test", "content-type": "application/json", "x-real-ip": ip, ...headers },
      body,
    })).then((r) => r.status);
  assert.equal(await send({ origin: "https://evil.test" }, "{}"), 403);
  assert.equal(await send({}, JSON.stringify({ email: "../signups/x" })), 400);
  for (let i = 0; i < 10; i += 1) await send({}, "{}", "del-2");
  assert.equal(await send({}, "{}", "del-2"), 429);
});

test("the spreadsheet is in order, quoted, and runs no formulas", () => {
  const csv = toCsv([
    { email: "+b@example.com", joinedAt: "2026-12-02", source: 'a "b"', species: "Boa" },
    { email: "a@example.com", joinedAt: "2026-12-01" },
  ]);
  assert.equal(csv, '"email","joinedAt","source","species"\n"a@example.com","2026-12-01","",""\n"\'+b@example.com","2026-12-02","a ""b""","Boa"\n');
});
