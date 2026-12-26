// Runs after `vite build`. Writes one HTML file per page, with that page's own
// title, link preview and words in it, so a reader that doesn't run JavaScript
// (most AI crawlers, link previews) gets the page it asked for. An address with
// no file gets 404.html and a real 404 from Vercel.
import { readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dist = join(root, "dist");
const template = readFileSync(join(dist, "index.html"), "utf8");
const manifest = JSON.parse(readFileSync(join(dist, "manifest.json"), "utf8"));
// The two typefaces on every first screen. Asking for them early keeps the words
// from jumping when they arrive.
const fonts = ["dela-gothic-one-latin-400", "familjen-grotesk-latin-wght"]
  .map((name) => {
    const file = readdirSync(join(dist, "assets")).find((f) => f.startsWith(name) && f.endsWith(".woff2"));
    if (!file) throw new Error(`no font file for ${name}`);
    return `    <link rel="preload" href="/assets/${file}" as="font" type="font/woff2" crossorigin>\n`;
  })
  .join("");
const HEAD = /<!-- head:start[\s\S]*?head:end -->/;
const ROOT = '<div id="root"></div>';
if (!HEAD.test(template) || !template.includes(ROOT))
  throw new Error("index.html lost the places prerender.mjs writes to");

const server = await createServer({
  root,
  mode: "production",
  logLevel: "error",
  appType: "custom",
  server: { middlewareMode: true, hmr: false, ws: false },
  optimizeDeps: { noDiscovery: true, include: [] },
});
try {
  const { FILES, renderFile } = await server.ssrLoadModule("/src/prerender.jsx");
  for (const f of FILES) {
    const { head, body } = await renderFile(f);
    const styles = (f.source ? manifest[f.source].css : [])
      .map((href) => `    <link rel="stylesheet" crossorigin href="/${href}">\n`)
      .join("");
    writeFileSync(
      join(dist, f.file),
      template
        .replace(HEAD, () => head)
        .replace("  </head>", () => `${fonts}${styles}  </head>`)
        .replace(ROOT, () => `<div id="root">${body}</div>`),
    );
  }
  rmSync(join(dist, "manifest.json"));
  console.log(`wrote ${FILES.length} pages`);
} finally {
  await server.close();
}
