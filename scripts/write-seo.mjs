// Writes public/sitemap.xml and public/robots.txt from the route table, so the
// files cannot disagree with the routes. Runs before every build.
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  llmsTxt,
  robotsTxt,
  sitemapXml,
  staticFallbackHtml,
} from "../src/lib/pageMeta.js";
import { FAQ } from "../src/data/faq.js";

const here = dirname(fileURLToPath(import.meta.url));
const publicDir = join(here, "..", "public");

writeFileSync(join(publicDir, "sitemap.xml"), sitemapXml());
writeFileSync(join(publicDir, "robots.txt"), robotsTxt());
writeFileSync(join(publicDir, "llms.txt"), llmsTxt(FAQ));

// The plain-HTML copy of the page, between two markers inside #root.
const indexPath = join(here, "..", "index.html");
const index = readFileSync(indexPath, "utf8");
const START = "<!-- static:start -->";
const END = "<!-- static:end -->";
const a = index.indexOf(START);
const b = index.indexOf(END);
if (a === -1 || b === -1) throw new Error("index.html lost its static markers");
writeFileSync(
  indexPath,
  index.slice(0, a + START.length) +
    "\n    " +
    staticFallbackHtml(FAQ) +
    "\n    " +
    index.slice(b),
);
console.log("wrote sitemap.xml, robots.txt, llms.txt and the static page text");
