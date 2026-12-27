// One table describes every route: its title, its description, whether search
// engines may index it, and whether it belongs in the sitemap. The router, the
// document head, robots.txt and sitemap.xml all read from here, so they cannot
// drift apart. A test in tests/ checks the static files still agree with it.

import { isStoreOpen } from "../data/store.js";
import { isWaitlistLive } from "../data/waitlist.js";

// The public origin. PLACEHOLDER: this is the vercel.app address. When the real
// domain is bought, change this one line and run `node scripts/write-seo.mjs`.
// The sitemap, robots.txt, llms.txt, canonical and share links all follow
// from it.
export const SITE_ORIGIN = "https://ecdysis-vivida.vercel.app";

/** The picture a shared link shows. A 1200 x 630 screenshot of the
 * home page with everything but the words and the band hidden. */
export const SHARE_IMAGE = {
  path: "/share.jpg",
  width: 1200,
  height: 630,
  alt: "A coral Vivida band on pink, with the words: He won't tell you his name. I will.",
};

const TITLE_SUFFIX = " | Vivida";

export const ROUTES = [
  {
    path: "/",
    name: "Home",
    title: "Vivida: a medical ID band a phone can read",
    description:
      "A soft, sensory-friendly ID band for kids and adults who can't say who they are. A helper taps or scans it with a phone to see a name and a number to call.",
    indexed: true,
    sitemap: true,
    priority: 1.0,
  },
  {
    path: "/consumer",
    name: "The band",
    title: "The Vivida medical ID band: designs and how it works",
    description:
      "A soft silicone medical ID band that a phone reads by tap or QR code. " +
      (isWaitlistLive()
        ? "See the five designs and what a helper would see, or join the list for the first run."
        : "See the five designs and what a helper would see."),
    indexed: true,
    sitemap: true,
    priority: 0.9,
  },
  {
    path: "/how",
    name: "How it works",
    title: "How the chip in a Vivida band works" + TITLE_SUFFIX,
    description:
      "The chip holds one web link with the whole card in it. What a helper's phone shows, who can read it, what stops it working, and how to write your own.",
    indexed: true,
    sitemap: true,
    priority: 0.8,
  },
  {
    path: "/write",
    name: "Write the chip",
    title: "Write an emergency card on an NFC chip" + TITLE_SUFFIX,
    description:
      "Type a name, what helps and who to call, then put it on a chip from an Android phone or an iPhone. What you type isn't sent to Vivida.",
    indexed: true,
    sitemap: true,
    priority: 0.8,
  },
  {
    path: "/store",
    name: "Store",
    title: isStoreOpen() ? "Vivida store: medical ID bands" : "Vivida store: not open yet",
    description:
      (isStoreOpen()
        ? "Pick a Vivida medical ID band and put a name on it."
        : "The Vivida band isn't for sale yet. Try a name on one.") +
      " Get a free yearly calendar reminder to check any medical ID.",
    indexed: true,
    sitemap: true,
    priority: 0.7,
  },
  {
    path: "/research",
    name: "Evidence",
    title: "The evidence on why medical ID bracelets come off" + TITLE_SUFFIX,
    description:
      "Research on wandering, dementia, stigma and sensory comfort, and on why people take medical ID bracelets off. Sources are listed.",
    indexed: true,
    sitemap: true,
    priority: 0.8,
  },
  {
    path: "/whisper",
    name: "The whisper",
    title: "What a care worker sees: a private view demo" + TITLE_SUFFIX,
    description:
      "Try a demo with a made-up person. A stranger's phone gets a name and a number. A care worker's phone looks the same and shows more under a thumb.",
    indexed: true,
    sitemap: true,
    priority: 0.7,
  },
  {
    path: "/privacy",
    name: "Privacy",
    title: "What Vivida keeps about you" + TITLE_SUFFIX,
    description:
      "Vivida keeps the email address you give it and very little else. What is kept, who can see it, and how to take your address off the list.",
    indexed: true,
    sitemap: true,
    priority: 0.3,
  },
  {
    path: "/system",
    name: "Design system",
    title: "Design system" + TITLE_SUFFIX,
    description:
      "Tokens, type, and live contrast checks for the Vivida design system.",
    indexed: false,
    sitemap: false,
    priority: 0.2,
  },
  {
    path: "/investors",
    name: "Investor brief",
    title: "Investor brief" + TITLE_SUFFIX,
    description: "Monthly spending, runway, the 24-month plan and the evidence so far.",
    indexed: false,
    sitemap: false,
    priority: 0.1,
  },
];

export const NOT_FOUND = {
  path: "/404",
  name: "Not found",
  title: "Page not found" + TITLE_SUFFIX,
  description: "We can’t find this page",
  indexed: false,
  sitemap: false,
  priority: 0,
};

/** "/consumer/" and "/consumer" are the same page. The root stays "/". */
export function normalizePath(pathname) {
  if (!pathname) return "/";
  const trimmed = pathname.replace(/\/+$/, "");
  return trimmed === "" ? "/" : trimmed;
}

/** Addresses for the social bios. They show the home page, and tell visits apart. */
export const BIO_LINKS = { "/t": "tiktok", "/i": "instagram" };

/** Where a home page signup came from: a bio link, or the site itself. */
export function signupSource(pathname) {
  return BIO_LINKS[normalizePath(pathname)] ?? "home";
}

/** The route for a pathname, or the not-found entry. */
export function routeFor(pathname) {
  let p = normalizePath(pathname);
  if (BIO_LINKS[p]) p = "/";
  return ROUTES.find((r) => r.path === p) ?? { ...NOT_FOUND, path: p };
}

/** The canonical absolute URL for a path. */
export function canonicalUrl(pathname) {
  const p = normalizePath(pathname);
  return p === "/" ? `${SITE_ORIGIN}/` : `${SITE_ORIGIN}${p}`;
}

/** The robots directive a route should carry. */
export function robotsFor(route) {
  return route.indexed ? "index,follow" : "noindex,nofollow";
}

/**
 * Everything the document head should say for a path. Pure, so it can be
 * tested without a browser.
 */
export function headFor(pathname) {
  const route = routeFor(pathname);
  return {
    title: route.title,
    description: route.description,
    canonical: canonicalUrl(route.path),
    robots: robotsFor(route),
    ogTitle: route.title,
    ogDescription: route.description,
    ogUrl: canonicalUrl(route.path),
  };
}

/**
 * Structured data, for the landing page only. It names the site, who makes it
 * and what the band is. It carries no price offer, because no band is for sale,
 * and it makes no medical claim.
 */
export function jsonLdFor(pathname) {
  if (normalizePath(pathname) !== "/") return null;
  const org = { "@id": `${SITE_ORIGIN}/#org` };
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        name: "Vivida",
        alternateName: "Vivida medical ID band",
        url: `${SITE_ORIGIN}/`,
        description: ROUTES[0].description,
        publisher: org,
      },
      {
        "@type": "Organization",
        ...org,
        name: "Vivida",
        url: `${SITE_ORIGIN}/`,
        logo: `${SITE_ORIGIN}/icon-512.png`,
        description:
          "Vivida makes a soft silicone medical ID band for people who cannot say who they are in an emergency.",
      },
      {
        "@type": "Product",
        name: "Vivida medical ID band",
        category: "Medical identification bracelet",
        material: "Silicone",
        image: `${SITE_ORIGIN}${SHARE_IMAGE.path}`,
        brand: org,
        description:
          "A soft silicone ID band with an NFC tag and a QR code. A phone reads a name and a number to call, with no app and no battery.",
      },
    ],
  };
}

/** sitemap.xml for every indexable route. */
export function sitemapXml(routes = ROUTES) {
  const urls = routes
    .filter((r) => r.sitemap)
    .map(
      (r) =>
        "  <url>\n" +
        `    <loc>${canonicalUrl(r.path)}</loc>\n` +
        `    <priority>${r.priority.toFixed(1)}</priority>\n` +
        "  </url>",
    );
  return (
    '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    urls.join("\n") +
    "\n</urlset>\n"
  );
}

// Search crawlers that feed AI assistants. They are named so the rules for them
// are explicit. Each group repeats the same rules as everyone else. Crawlers that
// collect training data (GPTBot, ClaudeBot) are a separate choice and are not
// named here; they fall under the general rule.
export const AI_SEARCH_BOTS = [
  "OAI-SearchBot",
  "ChatGPT-User",
  "Claude-SearchBot",
  "Claude-User",
  "PerplexityBot",
];

/**
 * robots.txt. Every page may be read. The unlisted ones carry a noindex tag, and
 * a crawler that robots.txt turns away never sees that tag, so they are not
 * blocked here. Naming them would also publish their addresses.
 */
export function robotsTxt() {
  return [
    "User-agent: *",
    "Allow: /",
    "",
    ...AI_SEARCH_BOTS.map((b) => `User-agent: ${b}`),
    "Allow: /",
    "",
    `Sitemap: ${SITE_ORIGIN}/sitemap.xml`,
    "",
  ].join("\n");
}

const esc = (t) =>
  t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export const JSON_LD_ID = "page-json-ld";

/**
 * The page's own head tags as HTML, for scripts/prerender.mjs. Apps that preview
 * links, and most AI crawlers, never run JavaScript, so these have to be in the
 * file. src/lib/head.js updates the same tags when a visitor changes page.
 */
export function headHtml(pathname) {
  const h = headFor(pathname);
  const image = `${SITE_ORIGIN}${SHARE_IMAGE.path}`;
  const ld = jsonLdFor(pathname);
  const meta = (attr, key, content) => `<meta ${attr}="${key}" content="${esc(String(content))}" />`;
  return [
    `<title>${esc(h.title)}</title>`,
    meta("name", "description", h.description),
    meta("name", "robots", h.robots),
    // An unlisted or missing page has no address worth pointing search at.
    ...(routeFor(pathname).indexed ? [`<link rel="canonical" href="${h.canonical}" />`] : []),
    meta("property", "og:type", "website"),
    meta("property", "og:site_name", "Vivida"),
    meta("property", "og:title", h.ogTitle),
    meta("property", "og:description", h.ogDescription),
    meta("property", "og:url", h.ogUrl),
    meta("property", "og:image", image),
    meta("property", "og:image:width", SHARE_IMAGE.width),
    meta("property", "og:image:height", SHARE_IMAGE.height),
    meta("property", "og:image:alt", SHARE_IMAGE.alt),
    meta("name", "twitter:card", "summary_large_image"),
    meta("name", "twitter:title", h.ogTitle),
    meta("name", "twitter:description", h.ogDescription),
    ...(ld
      ? [`<script type="application/ld+json" id="${JSON_LD_ID}">${JSON.stringify(ld).replace(/</g, "\\u003c")}</script>`]
      : []),
  ].join("\n    ");
}

/** llms.txt: a short plain-text guide to the site. */
export function llmsTxt(faq, routes = ROUTES) {
  return [
    "# Vivida medical ID band",
    "",
    `> ${routes[0].description}`,
    "",
    "## Pages",
    ...routes
      .filter((r) => r.sitemap)
      .map((r) => `- [${r.title}](${canonicalUrl(r.path)}): ${r.description}`),
    "",
    "## Questions and answers",
    ...faq.flatMap((f) => ["", `### ${f.q}`, f.a]),
    "",
  ].join("\n");
}
