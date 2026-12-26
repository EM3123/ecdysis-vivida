import { useEffect, useState } from "react";

// Whether the page should hold still: the visitor pressed Pause, or their
// device asks for less motion. The choice is kept on <html data-motion>, so
// every scene on the page follows one button.

const KEY = "vivida:motion";
const REDUCE = "(prefers-reduced-motion: reduce)";
// The page is also rendered to plain HTML at build time, where there is no browser.
const inBrowser = typeof window !== "undefined";
const isOff = () => inBrowser && document.documentElement.dataset.motion === "off";

export function useStill() {
  const [paused, setPaused] = useState(isOff);
  const [reduced, setReduced] = useState(() => inBrowser && window.matchMedia(REDUCE).matches);

  useEffect(() => {
    const m = window.matchMedia(REDUCE);
    const change = () => setReduced(m.matches);
    m.addEventListener("change", change);
    const watch = new MutationObserver(() => setPaused(isOff()));
    watch.observe(document.documentElement, { attributes: true, attributeFilter: ["data-motion"] });
    return () => {
      m.removeEventListener("change", change);
      watch.disconnect();
    };
  }, []);

  const toggle = () => {
    const next = !paused;
    document.documentElement.dataset.motion = next ? "off" : "on";
    try {
      localStorage.setItem(KEY, next ? "off" : "on");
    } catch {
      // Private windows can refuse storage. The button still works.
    }
  };
  return { still: paused || reduced, paused, reduced, toggle };
}
