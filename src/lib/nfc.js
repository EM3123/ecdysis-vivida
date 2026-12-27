// Writing and reading a chip from the page, with Web NFC. Only Chrome and the
// browsers built on it have this, and only on Android. The reader is passed in
// so the tests can use a pretend one.

export const canUseNfc = (env = globalThis) => "NDEFReader" in env;

/** Put a link on the chip. Resolves once a chip has been held to the phone. */
export const writeLink = (url, { signal, Reader = globalThis.NDEFReader } = {}) =>
  new Reader().write({ records: [{ recordType: "url", data: url }] }, { signal });

/** Take everything off the chip. */
export const wipe = ({ signal, Reader = globalThis.NDEFReader } = {}) =>
  new Reader().write({ records: [{ recordType: "empty" }] }, { signal });

/** Wait for a chip and return the first link on it, or null if it has none. */
export async function readLink({ signal, Reader = globalThis.NDEFReader } = {}) {
  const reader = new Reader();
  // Stops listening once a chip has been read, or when the caller gives up.
  const done = new AbortController();
  const stop = () => done.abort();
  signal?.addEventListener("abort", stop);
  try {
    return await new Promise((resolve, reject) => {
      done.signal.addEventListener("abort", () => reject(new DOMException("Stopped", "AbortError")));
      reader.onreading = ({ message }) => {
        const link = message.records.find((r) => r.recordType === "url" || r.recordType === "absolute-url");
        resolve(link ? new TextDecoder().decode(link.data) : null);
      };
      reader.onreadingerror = () => reject(new DOMException("Unreadable", "NetworkError"));
      reader.scan({ signal: done.signal }).catch(reject);
      if (signal?.aborted) stop();
    });
  } finally {
    signal?.removeEventListener("abort", stop);
    stop();
  }
}

/** What went wrong, and what to do about it. */
export function nfcProblem(error) {
  switch (error?.name) {
    case "NotAllowedError":
      return "Chrome wasn’t allowed to use NFC. Press the button again and choose Allow. If it doesn’t ask, open the site settings from the icon beside the address and allow NFC there.";
    case "NotSupportedError":
      return "This phone or this chip can’t do it. Check that the phone has NFC and that the chip is an NTAG215 or NTAG216.";
    case "NotReadableError":
      return "NFC is turned off. Turn it on in your phone’s settings and try again.";
    case "NetworkError":
      return "I lost the chip partway, so don’t trust what’s on it. Hold it still against the back of the phone and try again. If it keeps failing, the chip may be locked or too small.";
    default:
      return "That didn’t work. Hold the chip still against the back of the phone and try again.";
  }
}
