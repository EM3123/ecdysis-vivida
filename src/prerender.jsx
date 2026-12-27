// Draws a page to plain HTML, for scripts/prerender.mjs. Never sent to a browser.
import { renderToString } from "react-dom/server";
import { StaticRouter } from "react-router-dom";
import App from "./App.jsx";
import { headHtml, NOT_FOUND, ROUTES } from "./lib/pageMeta.js";
import { preload } from "./routes.js";

// The pages whose styles are in a file of their own. Without a link to it, the
// plain HTML would show unstyled until the code arrives.
const SOURCES = {
  "/store": "src/pages/Store.jsx",
  "/whisper": "src/pages/Whisper.jsx",
  "/how": "src/pages/How.jsx",
  "/write": "src/pages/Write.jsx",
  "/privacy": "src/pages/Privacy.jsx",
};

/** Every file to write: its name, its address, and whether it holds the page's words. */
export const FILES = [
  ...ROUTES.map((r) => ({
    file: r.path === "/" ? "index.html" : `${r.path.slice(1)}.html`,
    path: r.path,
    // An unlisted page gets its noindex tag and no content.
    words: r.indexed,
    source: SOURCES[r.path],
  })),
  { file: "404.html", path: NOT_FOUND.path, words: true },
];

export async function renderFile({ path, words }) {
  if (!words) return { head: headHtml(path), body: "" };
  await preload(path);
  const body = renderToString(
    <StaticRouter location={path}>
      <App />
    </StaticRouter>,
  );
  return { head: headHtml(path), body };
}
