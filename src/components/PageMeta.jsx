import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { applyHead } from "../lib/head.js";

/**
 * Owns the document head for the whole app. It holds no element references and
 * has no cleanup, so StrictMode's double mount cannot leave stale tags behind:
 * every navigation reconciles the head from the route table.
 */
export default function PageMeta() {
  const { pathname } = useLocation();

  useEffect(() => {
    applyHead(pathname);
  }, [pathname]);

  return null;
}
