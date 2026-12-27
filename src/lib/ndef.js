// The bytes on the chip, counted exactly, so a card that won't fit is caught on
// the screen and not at the chip.
//
// The band is planned around an NTAG215. It has 504 bytes of user memory, but
// the chip leaves the factory telling phones it has 496 (capability container
// E1 10 3E 00, and 0x3E x 8 = 496; NXP data sheet NTAG213/215/216, section 8.5).
// Phones go by that number, so it is the limit.
//
// Spec references: NFC Forum NDEF 1.0 (record header, short and long forms), the
// URI record type "U" and its prefix byte, and the Type 2 Tag TLV wrapper (0x03
// message, 0xFE terminator).

/** What an NTAG215 lets a phone write, in bytes, wrapper included. */
export const NTAG215_NDEF_BYTES = 496;

const TLV_NDEF_MESSAGE = 0x03;
const TLV_TERMINATOR = 0xfe;

// Record header flags. MB and ME mark the first and last record of a message.
const MB = 0x80;
const ME = 0x40;
const SR = 0x10; // short record: payload length fits in one byte
const TNF_WELL_KNOWN = 0x01;

// One byte stands for the start of the address.
const PREFIXES = [
  [0x01, "http://www."],
  [0x02, "https://www."],
  [0x03, "http://"],
  [0x04, "https://"],
];

const encoder = new TextEncoder();

/** A link's payload: the prefix byte, then the rest of the address. */
export function urlPayload(url) {
  const [code, prefix] = PREFIXES.find(([, p]) => url.startsWith(p)) ?? [0, ""];
  return Uint8Array.from([code, ...encoder.encode(url.slice(prefix.length))]);
}

/**
 * One NDEF record. The short form is used when the payload fits in a single
 * length byte; otherwise the long form takes a 4-byte big-endian length.
 */
export function encodeRecord(payload, { type = "U", first = true, last = true } = {}) {
  const typeBytes = encoder.encode(type);
  const short = payload.length <= 255;
  const flags = TNF_WELL_KNOWN | (first ? MB : 0) | (last ? ME : 0) | (short ? SR : 0);
  const n = payload.length;
  const length = short ? [n] : [(n >>> 24) & 0xff, (n >>> 16) & 0xff, (n >>> 8) & 0xff, n & 0xff];
  return Uint8Array.from([flags, typeBytes.length, ...length, ...typeBytes, ...payload]);
}

/**
 * Wrap an NDEF message in the Type 2 Tag TLV. A message longer than 254 bytes
 * uses the three-byte length form (0xFF followed by a 2-byte length).
 */
export function wrapTlv(message) {
  const n = message.length;
  const length = n < 0xff ? [n] : [0xff, (n >>> 8) & 0xff, n & 0xff];
  return Uint8Array.from([TLV_NDEF_MESSAGE, ...length, ...message, TLV_TERMINATOR]);
}

/** How much of the chip a link uses. `free` is negative when it is too long. */
export function linkReport(url) {
  const bytes = wrapTlv(encodeRecord(urlPayload(url))).length;
  return { bytes, capacity: NTAG215_NDEF_BYTES, free: NTAG215_NDEF_BYTES - bytes, fits: bytes <= NTAG215_NDEF_BYTES };
}
