// Locks the made-up whispers for the demo at /whisper and writes them with a
// fresh key to src/care/sam.js. Run it after changing a line:
//   node scripts/lock-whispers.mjs
// Sam is made up. Never put a real person's details in here: this repo is public.
import { writeFileSync } from "node:fs";
import { lock, newKey } from "../src/care/lock.js";
import { ROW_LETTERS, TIPS } from "../src/care/whispers.js";

// Two rows each, at most 18 letters a row.
const WHISPERS = [
  "COME IN FROM THE", "FRONT. SIT LOW.",
  "HANDS ON HIS EARS", "MEANS TOO LOUD.",
  "DON'T TAKE HIS", "ARM. OFFER YOURS.",
  "SAY: FIRST COAT,", "THEN TRAINS.",
  "IF HE RUNS, CHECK", "WATER FIRST.",
  "NO PENICILLIN.", "ASK MOM FOR MORE.",
];
if (WHISPERS.length !== TIPS * 2) throw new Error(`need ${TIPS * 2} rows`);
for (const w of WHISPERS)
  if (w.length > ROW_LETTERS) throw new Error(`too long for the scales: ${w}`);

const key = newKey();
const locked = await lock(WHISPERS.join("\n"), key);
writeFileSync(
  new URL("../src/care/sam.js", import.meta.url),
  `// Written by scripts/lock-whispers.mjs. Sam is made up.
//
// LOCKED is what every phone gets from the band. CARE_KEY opens it. On a real
// band the key would live only on a care worker's own phone. This page plays
// both phones, so it has to hold both, and the page says so.

export const LOCKED =
  "${locked}";

export const CARE_KEY = "${key}";
`,
);
console.log(`wrote src/care/sam.js, ${locked.length} locked characters`);
