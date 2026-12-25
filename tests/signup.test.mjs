import assert from "node:assert/strict";
import { test } from "node:test";
import { readSignup } from "../src/lib/signup.js";

test("keeps a normal signup and lowercases the address", () => {
  assert.deepEqual(
    readSignup({
      email: " Jane.Doe+kids@Example.com ",
      species: "Boa",
      source: "consumer-page",
    }),
    {
      email: "jane.doe+kids@example.com",
      species: "Boa",
      source: "consumer-page",
    },
  );
});

test("refuses addresses that aren't addresses or could escape the folder", () => {
  for (const email of [
    undefined,
    7,
    "",
    "jane",
    "jane@",
    "a/b@example.com",
    "../x@example.com",
    "a@b..com",
    "a@example.com/x",
    "x".repeat(65) + "@example.com",
  ])
    assert.equal(readSignup({ email }).error, "bad_email", String(email));
  assert.equal(readSignup(null).error, "bad_request");
});

test("a filled hidden field marks a bot", () => {
  assert.deepEqual(
    readSignup({ email: "a@example.com", website: "http://x" }),
    { bot: true },
  );
});

test("extra fields are dropped and long ones are cut", () => {
  const s = readSignup({
    email: "a@example.com",
    species: "x".repeat(500),
    admin: true,
  });
  assert.equal(s.species.length, 40);
  assert.equal("admin" in s, false);
});
