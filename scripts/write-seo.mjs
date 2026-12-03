// Writes public/sitemap.xml and public/robots.txt from the route table, so the
// files cannot disagree with the routes. Runs before every build.
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { robotsTxt, sitemapXml } from "../src/lib/pageMeta.js";

const here = dirname(fileURLToPath(import.meta.url));
const publicDir = join(here, "..", "public");

writeFileSync(join(publicDir, "sitemap.xml"), sitemapXml());
writeFileSync(join(publicDir, "robots.txt"), robotsTxt());
console.log("wrote public/sitemap.xml and public/robots.txt");
