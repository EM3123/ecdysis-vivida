// The lock on the whispers: AES-256-GCM, through the browser's own Web Crypto.
//
// The locked text is what the band would carry beside the public card. Every
// phone that reads the band gets it. Only a phone with the key can open it, and
// a wrong key fails outright. No DOM in here, so it is tested in Node.

const IV_BYTES = 12;

const toBytes = (b64) => Uint8Array.from(atob(b64), (ch) => ch.charCodeAt(0));
const toText = (bytes) => btoa(String.fromCharCode(...bytes));

const importKey = (key, use) =>
  crypto.subtle.importKey("raw", toBytes(key), "AES-GCM", false, [use]);

export const newKey = () => toText(crypto.getRandomValues(new Uint8Array(32)));

export async function lock(text, key) {
  const iv = crypto.getRandomValues(new Uint8Array(IV_BYTES));
  const body = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv },
    await importKey(key, "encrypt"),
    new TextEncoder().encode(text),
  );
  return toText(new Uint8Array([...iv, ...new Uint8Array(body)]));
}

/** The text, or an error if the key is wrong or the locked text was changed. */
export async function unlock(locked, key) {
  const bytes = toBytes(locked);
  const body = await crypto.subtle.decrypt(
    { name: "AES-GCM", iv: bytes.subarray(0, IV_BYTES) },
    await importKey(key, "decrypt"),
    bytes.subarray(IV_BYTES),
  );
  return new TextDecoder().decode(body);
}
