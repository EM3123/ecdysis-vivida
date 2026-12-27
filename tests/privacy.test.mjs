import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

// /privacy and /how promise that a card is never sent anywhere. These keep it true.

test("the page a chip opens has no visit counter, and sends nothing", () => {
  assert.doesNotMatch(read("c.html"), /_vercel|early\.js|https?:/);
  for (const f of ["src/finder/finder.js", "src/finder/drawCard.js", "src/lib/card.js"])
    assert.doesNotMatch(read(f), /fetch\(|sendBeacon|XMLHttpRequest|innerHTML|WebSocket/, f);
});

test("the chip writer sends nothing, and its visits aren't counted", () => {
  for (const f of ["src/pages/Write.jsx", "src/chip/WriteChip.jsx", "src/chip/CardPreview.jsx", "src/chip/Qr.jsx", "src/lib/nfc.js"])
    assert.doesNotMatch(read(f), /fetch\(|sendBeacon|XMLHttpRequest|innerHTML|WebSocket/, f);

  let filter;
  const window = { va: (name, fn) => name === "beforeSend" && (filter = fn) };
  new Function("window", "localStorage", "document", read("public/early.js"))(window, { getItem: () => null }, {});
  assert.equal(filter({ url: "https://x.co/write#name=Sam" }), null);
  assert.ok(filter({ url: "https://x.co/how" }));
});
