import { useEffect, useId, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, X } from "lucide-react";
import Logo from "./Logo.jsx";
import MotionToggle from "./MotionToggle.jsx";

// The one header for every page. On a wide screen the links sit inline. Below
// the medium breakpoint they move into a menu button, which the v1 site did not
// have: the links were simply squeezed, and a thumb could not reliably hit them.
// The menu closes on Escape, on a choice, and when the route changes, and it
// hands focus back to its button, so keyboard and screen-reader users are never
// left stranded inside a closed menu.

const DEFAULT_LINKS = [
  { to: "/consumer", label: "The band" },
  { to: "/research", label: "Evidence" },
];

export default function Header({ links = DEFAULT_LINKS, sub, right = null }) {
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const [seenPath, setSeenPath] = useState(pathname);
  const menuId = useId();
  const buttonRef = useRef(null);

  // Close the menu when the page changes. Done during render, not in an effect,
  // so the closed state is what the first paint after navigation shows.
  if (pathname !== seenPath) {
    setSeenPath(pathname);
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  const linkClass = (active) =>
    `inline-flex min-h-11 min-w-11 items-center justify-center text-sm no-underline transition-colors duration-200 ${active ? "font-medium text-strong" : "text-muted hover:text-strong"}`;

  return (
    <header className="no-print fixed inset-x-0 top-0 z-50 border-b border-rule bg-canvas">
      <div className="mx-auto flex h-16 max-w-page items-center justify-between gap-4 px-6">
        <Logo sub={sub} />

        <nav aria-label="Primary" className="hidden items-center gap-7 md:flex">
          {links.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              aria-current={pathname === l.to ? "page" : undefined}
              className={linkClass(pathname === l.to)}
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-1 sm:gap-3">
          {right}
          <MotionToggle />
          <button
            ref={buttonRef}
            type="button"
            aria-expanded={open}
            aria-controls={menuId}
            onClick={() => setOpen((v) => !v)}
            className="inline-flex h-11 w-11 items-center justify-center rounded-control text-strong hover:bg-well md:hidden"
          >
            <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
            {open ? (
              <X size={20} aria-hidden="true" />
            ) : (
              <Menu size={20} aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      <nav
        id={menuId}
        aria-label="Primary mobile"
        hidden={!open}
        className="border-t border-rule bg-canvas px-6 py-4 md:hidden"
      >
        <ul className="space-y-1">
          {links.map((l) => (
            <li key={l.to}>
              <Link
                to={l.to}
                aria-current={pathname === l.to ? "page" : undefined}
                className="flex min-h-12 items-center rounded-chip px-3 text-base text-strong no-underline hover:bg-well"
              >
                {l.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
