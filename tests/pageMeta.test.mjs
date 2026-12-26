import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  canonicalUrl,
  headFor,
  jsonLdFor,
  normalizePath,
  ROUTES,
  robotsFor,
  robotsTxt,
  routeFor,
  SITE_ORIGIN,
  sitemapXml,
  AI_SEARCH_BOTS,
  llmsTxt,
  headHtml,
  SHARE_IMAGE,
} from "../src/lib/pageMeta.js";

import { FAQ } from "../src/data/faq.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

test("trailing slashes are the same page, and the root stays the root", () => {
  assert.equal(normalizePath("/consumer/"), "/consumer");
  assert.equal(normalizePath("/consumer///"), "/consumer");
  assert.equal(normalizePath("/"), "/");
  assert.equal(normalizePath(""), "/");
});

test("every route has a unique path, a title and a description", () => {
  const paths = ROUTES.map((r) => r.path);
  assert.equal(new Set(paths).size, paths.length);
  for (const r of ROUTES) {
    assert.ok(
      r.title.length > 0 && r.title.length <= 70,
      `${r.path} title length`,
    );
    assert.ok(
      r.description.length > 40 && r.description.length <= 170,
      `${r.path} description length`,
    );
  }
});

test("an unknown path resolves to the not-found entry, marked unindexed", () => {
  const r = routeFor("/no-such-page");
  assert.equal(r.path, "/no-such-page");
  assert.equal(r.indexed, false);
  assert.match(r.title, /Page not found/);
});

test("indexed routes say so, and unlisted routes are kept out of search", () => {
  assert.equal(robotsFor(routeFor("/research")), "index,follow");
  assert.equal(robotsFor(routeFor("/investors")), "noindex,nofollow");
  assert.equal(robotsFor(routeFor("/card")), "noindex,nofollow");
});

test("the canonical URL is absolute and has no trailing slash except at the root", () => {
  assert.equal(canonicalUrl("/"), `${SITE_ORIGIN}/`);
  assert.equal(canonicalUrl("/consumer/"), `${SITE_ORIGIN}/consumer`);
});

test("the head for a page carries its title, description, canonical and robots", () => {
  const h = headFor("/research");
  assert.match(h.title, /the evidence/i);
  assert.equal(h.canonical, `${SITE_ORIGIN}/research`);
  assert.equal(h.ogUrl, h.canonical);
  assert.equal(h.robots, "index,follow");
});

test("structured data is for the landing page only, and makes no medical claim", () => {
  const ld = jsonLdFor("/");
  const types = ld["@graph"].map((n) => n["@type"]);
  assert.deepEqual(types, ["WebSite", "Organization", "Product"]);
  assert.ok(!JSON.stringify(ld).includes("offers"), "nothing is for sale yet");
  assert.equal(jsonLdFor("/consumer"), null);
  const text = JSON.stringify(ld).toLowerCase();
  for (const word of ["diagnos", "treat", "cure", "fda", "hipaa"]) {
    assert.ok(
      !text.includes(word),
      `structured data must not mention "${word}"`,
    );
  }
});

test("the sitemap lists exactly the sitemap routes, with their priorities", () => {
  const xml = sitemapXml();
  const expected = ROUTES.filter((r) => r.sitemap);
  const locs = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
  assert.equal(locs.length, expected.length);
  for (const r of expected) assert.ok(locs.includes(canonicalUrl(r.path)));
  assert.ok(
    !xml.includes("/investors"),
    "unlisted routes stay out of the sitemap",
  );
});

test("robots.txt blocks nothing, so crawlers can read the noindex tags, and names no unlisted page", () => {
  const txt = robotsTxt();
  assert.ok(!txt.includes("Disallow"));
  for (const r of ROUTES.filter((x) => !x.indexed))
    assert.ok(!txt.includes(r.path), `${r.path} is not published here`);
  assert.ok(txt.includes(`Sitemap: ${SITE_ORIGIN}/sitemap.xml`));
});

test("the committed sitemap and robots.txt match what the route table generates", () => {
  // scripts/write-seo.mjs regenerates these on every build. If this fails, run
  // `npm run build` or `node scripts/write-seo.mjs` and commit the result.
  assert.equal(
    readFileSync(join(root, "public/sitemap.xml"), "utf8"),
    sitemapXml(),
  );
  assert.equal(
    readFileSync(join(root, "public/robots.txt"), "utf8"),
    robotsTxt(),
  );
});

test("AI search crawlers are named in robots.txt", () => {
  const txt = robotsTxt();
  for (const bot of AI_SEARCH_BOTS)
    assert.ok(txt.includes(`User-agent: ${bot}`), `${bot} is named`);
});


test("llms.txt matches the route table and the FAQ", () => {
  assert.equal(readFileSync(join(root, "public/llms.txt"), "utf8"), llmsTxt(FAQ));
});

test("the plain text never says calming and never quotes a survey number", () => {
  const text = llmsTxt(FAQ).toLowerCase();
  for (const bad of ["calming", "survey", "% of"])
    assert.ok(!text.includes(bad), `"${bad}" must not appear`);
});

test("bio links show the home page and name where a signup came from", async () => {
  const { headFor: head, signupSource } = await import("../src/lib/pageMeta.js");
  assert.deepEqual(head("/t"), head("/"));
  assert.deepEqual(head("/i/"), head("/"));
  assert.deepEqual(["/t", "/i", "/"].map(signupSource), ["tiktok", "instagram", "home"]);
});

test("each page's head carries its own title, link preview and indexing rule", () => {
  const research = headHtml("/research");
  assert.match(research, /<title>The evidence/);
  assert.ok(research.includes(`<link rel="canonical" href="${SITE_ORIGIN}/research" />`));
  assert.ok(research.includes(`content="${SITE_ORIGIN}${SHARE_IMAGE.path}"`));
  for (const path of ["/investors", "/404"]) {
    assert.match(headHtml(path), /content="noindex,nofollow"/);
    assert.ok(!headHtml(path).includes("canonical"));
  }
  const ld = headHtml("/").match(/ld\+json"[^>]*>(.*?)<\/script>/)[1];
  assert.deepEqual(JSON.parse(ld), jsonLdFor("/"));
});

test("every picture the head points at is in the site", () => {
  for (const f of [SHARE_IMAGE.path, "/icon-192.png", "/icon-512.png", "/apple-touch-icon.png", "/favicon.ico"])
    assert.ok(existsSync(join(root, "public", f)), f);
});

test("Vercel keeps every /api and page address, and sends unknown ones to the 404 page", () => {
  const v = JSON.parse(readFileSync(join(root, "vercel.json"), "utf8"));
  assert.ok(v.cleanUrls);
  // A catch-all rewrite would answer every wrong address with the home page.
  assert.deepEqual(v.rewrites.map((r) => r.source), ["/t", "/i"]);
  const paths = ROUTES.map((r) => r.path);
  for (const r of v.redirects) {
    assert.ok(paths.includes(r.destination));
    assert.ok(!paths.includes(r.source), `${r.source} would hide a page`);
  }
});
