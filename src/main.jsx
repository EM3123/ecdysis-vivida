import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import "@fontsource/dela-gothic-one/latin-400.css";
import "@fontsource/dela-gothic-one/latin-ext-400.css";
import "@fontsource/martian-mono/latin-400.css";
import "@fontsource/martian-mono/latin-800.css";
import "@fontsource-variable/familjen-grotesk";
import "./index.css";
import App from "./App.jsx";
import { reloadOnce } from "./lib/freshen.js";
import { preload } from "./routes.js";

// A tab left open across an update asks for files that no longer exist.
window.addEventListener("vite:preloadError", (event) => {
  if (reloadOnce()) event.preventDefault();
});

const start = () =>
  createRoot(document.getElementById("root")).render(
    <StrictMode>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </StrictMode>,
  );

// If the page's file won't load, start anyway: the error screen explains it.
preload(window.location.pathname).then(start, start);
