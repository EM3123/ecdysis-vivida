import assert from "node:assert/strict";
import { test } from "node:test";
import { reloadOnce } from "../src/lib/freshen.js";

test("a page with missing files reloads once, not in a loop", () => {
  const kept = {};
  let reloads = 0;
  const env = {
    sessionStorage: { getItem: (k) => kept[k] ?? null, setItem: (k, v) => (kept[k] = v) },
    location: { reload: () => (reloads += 1) },
  };
  const now = 1_800_000_000_000;
  assert.equal(reloadOnce(env, now), true);
  assert.equal(reloadOnce(env, now + 5000), false);
  assert.equal(reloadOnce(env, now + 3_600_000), true);
  assert.equal(reloads, 2);
});

test("with storage refused it doesn't risk a loop", () => {
  const env = { get sessionStorage() { throw new Error("refused"); }, location: { reload: () => assert.fail() } };
  assert.equal(reloadOnce(env), false);
});
