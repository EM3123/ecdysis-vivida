// Saves the whole signup list as one spreadsheet file, signups.csv.
//
//   npx vercel link        (once)
//   npx vercel env pull    (once; saves the storage key in .env.local)
//   npm run signups
//
// Both files are ignored by git, because this repository is public.
import { writeFileSync } from "node:fs";
import { get, list } from "@vercel/blob";
import { toCsv } from "../src/lib/signup.js";

const rows = [];
let cursor;
do {
  const found = await list({ prefix: "signups/", cursor });
  for (const blob of found.blobs) {
    const file = await get(blob.pathname, { access: "private" });
    if (file) rows.push(await new Response(file.stream).json());
  }
  cursor = found.hasMore ? found.cursor : undefined;
} while (cursor);

writeFileSync("signups.csv", toCsv(rows));
console.log(`Saved ${rows.length} signups to signups.csv`);
