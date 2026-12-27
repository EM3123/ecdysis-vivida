import { test } from "node:test";
import assert from "node:assert/strict";
import { canUseNfc, nfcProblem, readLink, wipe, writeLink } from "../src/lib/nfc.js";

const chip = (records) => {
  const seen = { writes: [], stopped: false };
  class Reader {
    async write(message, options) {
      seen.writes.push({ message, options });
    }
    async scan({ signal }) {
      signal.addEventListener("abort", () => (seen.stopped = true));
      if (records) setTimeout(() => this.onreading({ message: { records } }));
    }
  }
  return { Reader, seen };
};
const url = (s) => ({ recordType: "url", data: new DataView(new TextEncoder().encode(s).buffer) });

test("a card is written as one link record", async () => {
  const { Reader, seen } = chip();
  await writeLink("https://a.co/c#name=Sam", { Reader });
  await wipe({ Reader });
  assert.deepEqual(seen.writes.map((w) => w.message.records), [
    [{ recordType: "url", data: "https://a.co/c#name=Sam" }],
    [{ recordType: "empty" }],
  ]);
});

test("reading gives the first link, stops listening, and gives null for a blank chip", async () => {
  const full = chip([{ recordType: "text" }, url("https://a.co/c#name=Sam")]);
  assert.equal(await readLink(full), "https://a.co/c#name=Sam");
  assert.ok(full.seen.stopped);
  assert.equal(await readLink(chip([])), null);
});

test("giving up stops the wait", async () => {
  const c = chip(null);
  const stop = new AbortController();
  const wait = readLink({ Reader: c.Reader, signal: stop.signal });
  stop.abort();
  await assert.rejects(wait, { name: "AbortError" });
  assert.ok(c.seen.stopped);
});

test("a refused scan is reported, and every problem says what to do", async () => {
  class Reader {
    scan() {
      return Promise.reject(new DOMException("", "NotReadableError"));
    }
  }
  await assert.rejects(readLink({ Reader }), { name: "NotReadableError" });
  for (const name of ["NotAllowedError", "NotSupportedError", "NotReadableError", "NetworkError", "Other"])
    assert.match(nfcProblem({ name }), /\.$/);
  assert.equal(canUseNfc({}), false);
});
