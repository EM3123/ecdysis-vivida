// One table describes every route: its title, its description, whether search
// engines may index it, and whether it belongs in the sitemap. The router, the
// document head, robots.txt and sitemap.xml all read from here, so they cannot
// drift apart. A test in tests/ checks the static files still agree with it.

// The public origin. Change this if the production domain differs.
export const SITE_ORIGIN = "https://ecdysis-vivida.vercel.app";

const TITLE_SUFFIX = " — Vivida";

export const ROUTES = [
  {
    path: "/",
    name: "Home",
    title: "Vivida — The medical ID that speaks for them",
    description:
      "A soft, sensory-friendly ID band for kids and adults who cannot say who they are. Tap or scan, no app, no battery.",
    indexed: true,
    sitemap: true,
    priority: 1.0,
  },
  {
    path: "/consumer",
    name: "The band",
    title: "The band" + TITLE_SUFFIX,
    description:
      "Pick the design, see how a stranger reaches the information, and join the list for the first run.",
    indexed: true,
    sitemap: true,
    priority: 0.9,
  },
  {
    path: "/research",
    name: "Evidence",
    title: "The evidence" + TITLE_SUFFIX,
    description:
      "Why identification bracelets come off: wandering, dementia, stigma and sensory comfort, with the sources.",
    indexed: true,
    sitemap: true,
    priority: 0.8,
  },
  {
    path: "/card",
    name: "Card preview",
    title: "Emergency card preview" + TITLE_SUFFIX,
    description:
      "A local preview of what a finder sees, and whether it fits the tag.",
    indexed: false,
    sitemap: false,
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
    description: "Burn, runway, the 24-month plan and the evidence ladder.",
    indexed: false,
    sitemap: false,
    priority: 0.1,
  },
];

export const NOT_FOUND = {
  path: "/404",
  name: "Not found",
  title: "Page not found" + TITLE_SUFFIX,
  description: "This page slithered off. Try the home page.",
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

/** The route for a pathname, or the not-found entry. */
export function routeFor(pathname) {
  const p = normalizePath(pathname);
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

/** Structured data. Only the landing page carries it, and it makes no medical claim. */
export function jsonLdFor(pathname) {
  if (normalizePath(pathname) !== "/") return null;
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "Vivida",
    url: `${SITE_ORIGIN}/`,
    description: ROUTES[0].description,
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

/** robots.txt, with the sitemap and the unlisted routes disallowed. */
export function robotsTxt(routes = ROUTES) {
  const disallow = routes
    .filter((r) => !r.indexed)
    .map((r) => `Disallow: ${r.path}`);
  return [
    "User-agent: *",
    "Allow: /",
    ...disallow,
    "",
    `Sitemap: ${SITE_ORIGIN}/sitemap.xml`,
    "",
  ].join("\n");
}
