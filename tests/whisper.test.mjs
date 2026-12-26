import { test } from "node:test";
import assert from "node:assert/strict";
import { lock, newKey, unlock } from "../src/care/lock.js";
import { CARE_KEY, LOCKED } from "../src/care/sam.js";
import { letterAt, ROW_LETTERS, ROWS, rowsFrom, sentence, tipAt, tipOfRow, TIPS } from "../src/care/whispers.js";
import { cardText, emptyCard } from "../src/lib/card.js";
import { capacityReport, encodeRecord, NTAG215_USER_BYTES, wrapTlv } from "../src/lib/ndef.js";

test("the care worker's key opens the whispers, and they fit the scales", async () => {
  const text = await unlock(LOCKED, CARE_KEY);
  const lines = text.split("\n");
  assert.equal(lines.length, TIPS * 2);
  for (const l of lines) assert.ok(l.length > 0 && l.length <= ROW_LETTERS, l);
  assert.equal(sentence(rowsFrom(text, true), 0), lines.slice(0, 2).join(" "));
});

test("another key, or a changed byte, opens nothing", async () => {
  await assert.rejects(unlock(LOCKED, newKey()));
  const swapped = LOCKED.slice(0, 40) + (LOCKED[40] === "A" ? "B" : "A") + LOCKED.slice(41);
  await assert.rejects(unlock(swapped, CARE_KEY));
});

test("the same words lock differently every time", async () => {
  const key = newKey();
  assert.notEqual(await lock("HELLO", key), await lock("HELLO", key));
});

test("a stranger's phone shows the locked text exactly as it was given", () => {
  const rows = rowsFrom(LOCKED, false);
  assert.equal(rows.join(""), LOCKED.slice(0, TIPS * 2 * ROW_LETTERS));
  assert.equal(letterAt(rows, 1, 1), LOCKED[0]);
});

test("every height on the scales opens one whisper, and each can be reached", () => {
  const seen = new Set();
  for (let y = -0.2; y <= 1.2; y += 0.01) seen.add(tipAt(y));
  assert.deepEqual([...seen].sort(), [0, 1, 2, 3, 4, 5]);
  for (let r = 1; r < ROWS - 1; r += 1) assert.equal(tipAt((r + 0.5) / ROWS), tipOfRow(r));
});

test("the card and the locked whispers fit on the tag together", () => {
  const card = cardText({ ...emptyCard(), name: "Sam", contact: "Mom", phone: "(412) 555-0142", notes: "Six. Hears you, won't answer. Likes trains." });
  assert.ok(capacityReport(`${card}\nLOCKED: ${LOCKED}`).fits);
});

test("they still fit as a web link, the only kind of tag an iPhone reads without an app", () => {
  const card = "Sam|6|Hears you, won't answer. No penicillin.|Mom|4125550142";
  const link = `ecdysis-vivida.vercel.app/w#${encodeURIComponent(card)}.${LOCKED}`;
  // 0x04 stands for "https://" in an NDEF link record.
  const record = encodeRecord(Uint8Array.from([4, ...new TextEncoder().encode(link)]), { type: "U" });
  assert.ok(wrapTlv(record).length <= NTAG215_USER_BYTES, `${wrapTlv(record).length} bytes`);
});
