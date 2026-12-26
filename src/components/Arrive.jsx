import { useEffect, useRef } from "react";
import { useLocation, useNavigationType } from "react-router-dom";

/**
 * What a browser does by itself on a normal link, and a single-page app doesn't:
 * a new page starts at its top (or at
 * the part the link names), and a keyboard or screen reader starts there too.
 * Back and forward are left alone, because the browser puts those where they were.
 */
export default function Arrive() {
  const { pathname, hash } = useLocation();
  const how = useNavigationType();
  const last = useRef(pathname);

  useEffect(() => {
    if (last.current === pathname) return;
    last.current = pathname;
    if (how === "POP") return;
    document.getElementById("main")?.focus({ preventScroll: true });
    const part = hash && document.getElementById(hash.slice(1));
    if (part) part.scrollIntoView({ behavior: "instant" });
    else window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname, hash, how]);

  return null;
}
