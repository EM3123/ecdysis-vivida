// Writes the document head for a path. Every tag it touches is created on first
// use and then updated in place, so running it on every navigation is safe.
import { headFor, jsonLdFor } from "./pageMeta.js";

const JSON_LD_ID = "page-json-ld";

/** Create or update a <meta> tag by name or property. */
function upsertMeta(attr, key, content) {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

function upsertCanonical(href) {
  let el = document.head.querySelector('link[rel="canonical"]');
  if (!el) {
    el = document.createElement("link");
    el.setAttribute("rel", "canonical");
    document.head.appendChild(el);
  }
  el.setAttribute("href", href);
}

/** Write the head for a path. Idempotent, so it can run on every navigation. */
export function applyHead(pathname, doc = globalThis.document) {
  const head = headFor(pathname);
  doc.title = head.title;
  upsertMeta("name", "description", head.description);
  upsertMeta("name", "robots", head.robots);
  upsertMeta("property", "og:title", head.ogTitle);
  upsertMeta("property", "og:description", head.ogDescription);
  upsertMeta("property", "og:url", head.ogUrl);
  upsertMeta("name", "twitter:title", head.ogTitle);
  upsertMeta("name", "twitter:description", head.ogDescription);
  upsertCanonical(head.canonical);

  // Structured data is added for the landing page only, and removed elsewhere.
  const ld = jsonLdFor(pathname);
  let script = doc.getElementById(JSON_LD_ID);
  if (ld) {
    if (!script) {
      script = doc.createElement("script");
      script.type = "application/ld+json";
      script.id = JSON_LD_ID;
      doc.head.appendChild(script);
    }
    script.textContent = JSON.stringify(ld);
  } else if (script) {
    script.remove();
  }
}
