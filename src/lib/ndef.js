// NDEF encoding for the NTAG215 tag in the band.
//
// The tag has 504 bytes of user memory. Everything the finder's phone reads is
// a single NDEF message, so the size of that message is the hard limit on what
// the band can carry. This module computes that size exactly, byte for byte,
// so a card that will not fit is caught on the screen, not on a production run.
//
// Spec references: NFC Forum NDEF 1.0 (record header, SR and long forms, the
// Text well-known type "T", its status byte) and the NFC Forum Type 2 Tag TLV
// wrapper (0x03 message TLV, 0xFE terminator).

/** Usable user memory on an NTAG215, in bytes. */
export const NTAG215_USER_BYTES = 504;

const TLV_NDEF_MESSAGE = 0x03;
const TLV_TERMINATOR = 0xfe;

// Record header flags. MB and ME mark the first and last record of a message.
const MB = 0x80;
const ME = 0x40;
const SR = 0x10; // short record: payload length fits in one byte
const IL = 0x08; // an ID length field is present (we never set it)
const TNF_WELL_KNOWN = 0x01;

const encoder = new TextEncoder();

/** Encode a Text (type "T") payload: status byte, language code, UTF-8 text. */
export function textPayload(text, lang = "en") {
  const langBytes = encoder.encode(lang);
  if (langBytes.length > 63) {
    throw new RangeError("NDEF language codes are at most 63 bytes");
  }
  const textBytes = encoder.encode(text);
  // Status byte: bit 7 is 0 for UTF-8, bits 0-5 are the language length.
  const payload = new Uint8Array(1 + langBytes.length + textBytes.length);
  payload[0] = langBytes.length;
  payload.set(langBytes, 1);
  payload.set(textBytes, 1 + langBytes.length);
  return payload;
}

/**
 * One NDEF record. The short form is used when the payload fits in a single
 * length byte; otherwise the long form takes a 4-byte big-endian length.
 */
export function encodeRecord(
  payload,
  { type = "T", first = true, last = true } = {},
) {
  const typeBytes = encoder.encode(type);
  const short = payload.length <= 255;

  let flags = TNF_WELL_KNOWN;
  if (first) flags |= MB;
  if (last) flags |= ME;
  if (short) flags |= SR;

  const lengthBytes = short ? 1 : 4;
  const header = 1 + 1 + lengthBytes + typeBytes.length;
  const out = new Uint8Array(header + payload.length);
  out[0] = flags;
  out[1] = typeBytes.length;
  if (short) {
    out[2] = payload.length;
  } else {
    out[2] = (payload.length >>> 24) & 0xff;
    out[3] = (payload.length >>> 16) & 0xff;
    out[4] = (payload.length >>> 8) & 0xff;
    out[5] = payload.length & 0xff;
  }
  out.set(typeBytes, 2 + lengthBytes);
  out.set(payload, header);
  return out;
}

/**
 * Wrap an NDEF message in the Type 2 Tag TLV. A message longer than 254 bytes
 * uses the three-byte length form (0xFF followed by a 2-byte length).
 */
export function wrapTlv(message) {
  const lenBytes = message.length < 0xff ? 1 : 3;
  const out = new Uint8Array(1 + lenBytes + message.length + 1);
  out[0] = TLV_NDEF_MESSAGE;
  if (lenBytes === 1) {
    out[1] = message.length;
  } else {
    out[1] = 0xff;
    out[2] = (message.length >>> 8) & 0xff;
    out[3] = message.length & 0xff;
  }
  out.set(message, 1 + lenBytes);
  out[out.length - 1] = TLV_TERMINATOR;
  return out;
}

/** The complete bytes that would be written to the tag for a text message. */
export function encodeTextTag(text, lang = "en") {
  const record = encodeRecord(textPayload(text, lang));
  return wrapTlv(record);
}

/**
 * How much of the tag a text message would use. `fits` is false when the
 * message is larger than the user memory, and `percent` may exceed 100 so the
 * caller can show by how much it is over.
 */
export function capacityReport(text, lang = "en") {
  const bytes = encodeTextTag(text, lang).length;
  return {
    bytes,
    capacity: NTAG215_USER_BYTES,
    free: NTAG215_USER_BYTES - bytes,
    percent: (bytes / NTAG215_USER_BYTES) * 100,
    fits: bytes <= NTAG215_USER_BYTES,
  };
}

/** Parse a TLV-wrapped single text record back to its text. Used to prove round trips. */
export function decodeTextTag(bytes) {
  if (bytes[0] !== TLV_NDEF_MESSAGE) throw new Error("not an NDEF message TLV");
  let offset = 1;
  let length = bytes[offset];
  offset += 1;
  if (length === 0xff) {
    length = (bytes[offset] << 8) | bytes[offset + 1];
    offset += 2;
  }
  const message = bytes.subarray(offset, offset + length);
  const flags = message[0];
  const typeLen = message[1];
  let payloadLen;
  let headerLen;
  if (flags & SR) {
    payloadLen = message[2];
    headerLen = 3;
  } else {
    payloadLen =
      ((message[2] << 24) |
        (message[3] << 16) |
        (message[4] << 8) |
        message[5]) >>>
      0;
    headerLen = 6;
  }
  if (flags & IL) throw new Error("ID fields are not supported");
  const typeStart = headerLen;
  const payloadStart = typeStart + typeLen;
  const type = new TextDecoder().decode(
    message.subarray(typeStart, payloadStart),
  );
  if (type !== "T") throw new Error(`unexpected record type ${type}`);
  const payload = message.subarray(payloadStart, payloadStart + payloadLen);
  const langLen = payload[0] & 0x3f;
  return new TextDecoder().decode(payload.subarray(1 + langLen));
}
