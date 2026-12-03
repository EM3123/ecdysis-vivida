import { test } from "node:test";
import assert from "node:assert/strict";
import { NOTES } from "../src/components/notes.js";
import {
  bibliographyLines,
  bibliographyText,
  sharePage,
  sourceCounts,
  sourcesFilename,
  unresolved,
} from "../src/lib/citations.js";

const fixture = [
  { id: 1, claim: "a", source: "Smith, 2020.", status: "cited" },
  { id: 2, claim: "b", source: "Jones, 2021.", status: "pending" },
  { id: 3, claim: "c", source: "Vivida testing.", status: "internal" },
];

test("each note becomes one numbered line, labelled by its status", () => {
  assert.deepEqual(bibliographyLines(fixture), [
    "[1] Smith, 2020.",
    "[2] Jones, 2021. [pending]",
    "[3] Vivida testing. [internal data]",
  ]);
});

test("internal figures can be left out of a published list", () => {
  const lines = bibliographyLines(fixture, { includeInternal: false });
  assert.equal(lines.length, 2);
  assert.ok(lines.every((l) => !l.includes("internal")));
});

test("the counts match the statuses, and every note is counted once", () => {
  assert.deepEqual(sourceCounts(fixture), {
    cited: 1,
    pending: 1,
    internal: 1,
  });
  const real = sourceCounts(NOTES);
  assert.equal(real.cited + real.pending + real.internal, NOTES.length);
});

test("the export header states what is published and what is not", () => {
  const text = bibliographyText(fixture);
  assert.match(text, /1 published sources, 1 pending, 1 internal\./);
  assert.match(text, /not published research/);
  assert.ok(text.endsWith("\n"));
});

test("unresolved notes are the ones a reader should be warned about", () => {
  assert.deepEqual(
    unresolved(fixture).map((n) => n.id),
    [2, 3],
  );
});

test("the real notes never present a pending or internal item as published", () => {
  for (const n of NOTES) {
    if (n.status !== "cited") {
      assert.match(
        bibliographyText([n]),
        /\[(pending|internal data)\]/,
        `note ${n.id} must carry a label`,
      );
    }
  }
});

test("the download filename carries the date and is a .txt", () => {
  assert.equal(
    sourcesFilename(new Date("2026-12-03T10:00:00Z")),
    "vivida-sources-2026-12-03.txt",
  );
});

test("sharing uses the system sheet when it exists", async () => {
  const calls = [];
  const env = { navigator: { share: async (data) => calls.push(data) } };
  const outcome = await sharePage(
    { url: "https://x", title: "t", text: "x" },
    env,
  );
  assert.equal(outcome, "shared");
  assert.equal(calls[0].url, "https://x");
});

test("a dismissed share sheet is reported as cancelled, not as a failure", async () => {
  const abort = Object.assign(new Error("dismissed"), { name: "AbortError" });
  const env = {
    navigator: {
      share: async () => {
        throw abort;
      },
    },
  };
  assert.equal(await sharePage({ url: "https://x" }, env), "cancelled");
});

test("without a share sheet, the link is copied", async () => {
  const copied = [];
  const env = {
    navigator: { clipboard: { writeText: async (t) => copied.push(t) } },
  };
  assert.equal(await sharePage({ url: "https://x" }, env), "copied");
  assert.deepEqual(copied, ["https://x"]);
});

test("with neither, the share reports failure rather than pretending", async () => {
  assert.equal(
    await sharePage({ url: "https://x" }, { navigator: {} }),
    "failed",
  );
});
