import { createElement, Suspense } from "react";
import { MotionConfig } from "framer-motion";
import { Route, Routes } from "react-router-dom";
import Arrive from "./components/Arrive.jsx";
import ErrorBoundary from "./components/ErrorBoundary.jsx";
import PageMeta from "./components/PageMeta.jsx";
import SkipLink from "./components/SkipLink.jsx";
import { Missing, PAGES } from "./routes.js";

function RouteFallback() {
  return (
    <div role="status" aria-busy="true" className="min-h-screen bg-bone-100">
      <span className="sr-only">Loading</span>
    </div>
  );
}

// The router is given by the caller: the browser's in main.jsx, and a fixed
// address in prerender.jsx.
export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <PageMeta />
      <Arrive />
      <SkipLink />
      <ErrorBoundary>
        <Suspense fallback={<RouteFallback />}>
          <div id="main" tabIndex={-1} className="outline-none">
            <Routes>
              {Object.entries(PAGES).map(([path, Page]) => (
                <Route key={path} path={path} element={createElement(Page)} />
              ))}
              <Route path="*" element={<Missing />} />
            </Routes>
          </div>
        </Suspense>
      </ErrorBoundary>
    </MotionConfig>
  );
}
