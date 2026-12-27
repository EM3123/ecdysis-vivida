// Which file draws each page. The landing page is in the main bundle because it
// is the first thing most visitors see. The rest load on demand.
//
// `ready` holds the pages that have already loaded. main.jsx loads the page a
// visitor lands on before React starts, so the plain HTML that came with it is
// swapped for the live page in one step, with no blank screen between.
import { createElement, lazy } from "react";
import Landing from "./pages/Landing.jsx";
import { BIO_LINKS, normalizePath } from "./lib/pageMeta.js";

const ready = new Map();

const page = (load) => {
  const get = () => load().then((m) => (ready.set(load, m.default), m));
  const Lazy = lazy(get);
  const Page = () => createElement(ready.get(load) ?? Lazy);
  return Object.assign(Page, { preload: get });
};

const home = Object.assign(Landing, { preload: async () => {} });

export const PAGES = {
  "/": home,
  // Links in the TikTok and Instagram bios, so visits can be told apart.
  ...Object.fromEntries(Object.keys(BIO_LINKS).map((p) => [p, home])),
  "/consumer": page(() => import("./pages/Consumer.jsx")),
  "/store": page(() => import("./pages/Store.jsx")),
  "/research": page(() => import("./components/VividaEducational.jsx")),
  "/whisper": page(() => import("./pages/Whisper.jsx")),
  "/privacy": page(() => import("./pages/Privacy.jsx")),
  "/how": page(() => import("./pages/How.jsx")),
  "/write": page(() => import("./pages/Write.jsx")),
  "/system": page(() => import("./pages/System.jsx")),
  // Unlisted: no nav link, noindex, not in the sitemap.
  "/investors": page(() => import("./pages/Investors.jsx")),
};

export const Missing = page(() => import("./pages/NotFound.jsx"));

/** Load the page for an address ahead of time. */
export const preload = (pathname) =>
  (PAGES[normalizePath(pathname)] ?? Missing).preload();
