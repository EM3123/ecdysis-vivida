import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource/dela-gothic-one/latin-400.css";
import "@fontsource/dela-gothic-one/latin-ext-400.css";
import "@fontsource/martian-mono/latin-400.css";
import "@fontsource/martian-mono/latin-800.css";
import "@fontsource-variable/familjen-grotesk";
import "./index.css";
import App from "./App.jsx";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
