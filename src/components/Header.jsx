import { Link, useLocation } from "react-router-dom";
import { showsSelling } from "../data/store.js";
import { useStill } from "../home/useStill.js";
import "../home/home.css";

// The one header for every page: the name, two links and the pause button. It
// sits on the page's own colour and scrolls away with it. There are few enough
// links to show them all on a phone, so there is no menu button.

const LINKS = [
  { to: "/consumer", label: "Band" },
  { to: "/how", label: "Chip" },
  // The store joins the menu when it opens. Until then the footer links to it.
  ...(showsSelling() ? [{ to: "/store", label: "Store" }] : []),
  { to: "/research", label: "Evidence" },
];

export default function Header({ links = LINKS, right = null }) {
  const { pathname } = useLocation();
  const { paused, reduced, toggle } = useStill();
  return (
    <header className="vh-nav no-print">
      <Link to="/" className="vh-name">Vivida</Link>
      <nav className="vh-links" aria-label="Main">
        {links.map((l) => (
          <Link key={l.to} to={l.to} aria-current={pathname === l.to ? "page" : undefined}>
            {l.label}
          </Link>
        ))}
        {right}
        {!reduced && (
          <button
            type="button"
            onClick={toggle}
            aria-label={paused ? "Play motion" : "Pause motion"}
          >
            {paused ? "Play" : "Pause"}
          </button>
        )}
      </nav>
    </header>
  );
}
