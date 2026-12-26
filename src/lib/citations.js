// The source list, built from the same notes the page renders. A reader who
// wants to check a claim can copy or download the list, and it always matches
// what is on the page, because both come from src/components/notes.js.
//
// Internal and pending items are never presented as published sources. An
// internal figure is labelled as such, and a pending one says what it is waiting
// on. Nothing here invents a citation the notes do not already contain.

const LABEL = {
  cited: "",
  pending: " [pending]",
  internal: " [internal data]",
};

/** One numbered line per note, in note order. */
export function bibliographyLines(notes, { includeInternal = true } = {}) {
  return notes
    .filter((n) => includeInternal || n.status !== "internal")
    .map((n) => `[${n.id}] ${n.source}${n.url ? ` ${n.url}` : ""}${LABEL[n.status] ?? ""}`);
}

/** The text a reader copies or downloads: a header, the numbered list, and a rule about what it is. */
export function bibliographyText(
  notes,
  { title = "Vivida: sources for the evidence page" } = {},
) {
  const counts = sourceCounts(notes);
  const header = [
    title,
    `${counts.cited} published sources, ${counts.pending} pending, ${counts.internal} internal.`,
    "Internal figures come from Vivida's own testing and are not published research.",
    "",
  ];
  return [...header, ...bibliographyLines(notes)].join("\n") + "\n";
}

/** How many notes sit in each status. Used in headings and in the export header. */
export function sourceCounts(notes) {
  const counts = { cited: 0, pending: 0, internal: 0 };
  for (const n of notes) {
    if (n.status in counts) counts[n.status] += 1;
  }
  return counts;
}

/** The notes a reader should be warned about before quoting them. */
export function unresolved(notes) {
  return notes.filter((n) => n.status !== "cited");
}

/** Suggested filename for a download, with the date so copies do not overwrite each other. */
export function sourcesFilename(date = new Date()) {
  const iso = date.toISOString().slice(0, 10);
  return `vivida-sources-${iso}.txt`;
}

/**
 * Share the page. Uses the system share sheet where it exists, and otherwise
 * copies the link. Returns what happened, so the caller can say so.
 */
export async function sharePage({ url, title, text }, env = globalThis) {
  const nav = env.navigator;
  if (nav?.share) {
    try {
      await nav.share({ url, title, text });
      return "shared";
    } catch (err) {
      // The visitor dismissed the sheet. That is not a failure to report.
      if (err?.name === "AbortError") return "cancelled";
    }
  }
  if (nav?.clipboard?.writeText) {
    try {
      await nav.clipboard.writeText(url);
      return "copied";
    } catch {
      return "failed";
    }
  }
  return "failed";
}
