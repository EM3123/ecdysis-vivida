// Writes sitemap.xml, robots.txt and llms.txt from the route table, so the
// files cannot disagree with the routes. Runs before every build.
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  llmsTxt,
  robotsTxt,
  sitemapXml,
} from "../src/lib/pageMeta.js";
import { FAQ } from "../src/data/faq.js";

const here = dirname(fileURLToPath(import.meta.url));
const publicDir = join(here, "..", "public");

writeFileSync(join(publicDir, "sitemap.xml"), sitemapXml());
writeFileSync(join(publicDir, "robots.txt"), robotsTxt());
writeFileSync(join(publicDir, "llms.txt"), llmsTxt(FAQ));

console.log("wrote sitemap.xml, robots.txt and llms.txt");
