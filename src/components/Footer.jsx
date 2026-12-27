import { Link } from "react-router-dom";
import SnakePit from "../home/SnakePit.jsx";

// The footer every page shares: a strip where the text snakes crawl, the way
// to the other pages, and the regulatory sentence that has to appear on every
// page that describes the product.

export const LEGAL =
  "Vivida stores caregiver-entered information on the band and makes it available through an NFC tag and a QR code. It does not diagnose, treat or monitor anything. The band sends nothing on its own and does not track location. We make no FDA clearance claim. Formal regulatory review comes before any commercial release.";

const LINKS = [
  { to: "/", label: "Home" },
  { to: "/consumer", label: "The band" },
  { to: "/how", label: "The chip" },
  { to: "/write", label: "Write a chip" },
  { to: "/whisper", label: "The whisper" },
  { to: "/store", label: "Store" },
  { to: "/research", label: "Evidence" },
  { to: "/privacy", label: "Privacy" },
];

export default function Footer({ note = LEGAL }) {
  return (
    <footer className="vh-foot">
      <SnakePit />
      <div className="vh-foot-in">
        <nav aria-label="Footer">
          {LINKS.map((l) => (
            <Link key={l.to} to={l.to}>
              {l.label}
            </Link>
          ))}
        </nav>
        <p>{note}</p>
      </div>
    </footer>
  );
}
