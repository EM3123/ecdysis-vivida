import { lazy, Suspense } from "react";
import { MotionConfig } from "framer-motion";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import ErrorBoundary from "./components/ErrorBoundary.jsx";
import PageMeta from "./components/PageMeta.jsx";
import SkipLink from "./components/SkipLink.jsx";
import Landing from "./pages/Landing.jsx";

// The landing page is the first thing a visitor sees, so it is in the main
// bundle. Everything else is split out and loads on demand, which keeps the
// first paint light on a phone.
const Consumer = lazy(() => import("./pages/Consumer.jsx"));
const Store = lazy(() => import("./pages/Store.jsx"));
const Research = lazy(() => import("./components/VividaEducational.jsx"));
const Whisper = lazy(() => import("./pages/Whisper.jsx"));
const Card = lazy(() => import("./pages/Card.jsx"));
const System = lazy(() => import("./pages/System.jsx"));
const Investors = lazy(() => import("./pages/Investors.jsx"));
const NotFound = lazy(() => import("./pages/NotFound.jsx"));

function RouteFallback() {
  return (
    <div role="status" aria-busy="true" className="min-h-screen bg-bone-100">
      <span className="sr-only">Loading</span>
    </div>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <PageMeta />
        <SkipLink />
        <ErrorBoundary>
          <Suspense fallback={<RouteFallback />}>
            <div id="main" tabIndex={-1} className="outline-none">
              <Routes>
                <Route path="/" element={<Landing />} />
                {/* Links in the TikTok and Instagram bios, so visits can be told apart. */}
                <Route path="/t" element={<Landing />} />
                <Route path="/i" element={<Landing />} />
                <Route path="/consumer" element={<Consumer />} />
                <Route path="/store" element={<Store />} />
                <Route path="/research" element={<Research />} />
                <Route path="/whisper" element={<Whisper />} />
                <Route path="/card" element={<Card />} />
                <Route path="/system" element={<System />} />
                {/* Unlisted: no nav link, noindex, disallowed in robots.txt. */}
                <Route path="/investors" element={<Investors />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </div>
          </Suspense>
        </ErrorBoundary>
      </BrowserRouter>
    </MotionConfig>
  );
}
