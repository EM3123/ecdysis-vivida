import { Link } from "react-router-dom";
import AsciiSkin from "./AsciiSkin.jsx";
import Logo from "./Logo.jsx";
import { cx } from "../ui/logic.js";
import { Label } from "../ui/Type.jsx";

// The footer every page shares. It carries the navigation a reader needs to
// leave a page, the regulatory sentence that has to appear on every page that
// describes the product, and a single place to say the site is not a medical
// device. Tone decides whether it sits on paper or on ink.

export const LEGAL =
  "Vivida stores caregiver-entered information on the band and makes it available through an NFC tag and a QR code. It does not diagnose, treat or monitor anything. The band sends nothing on its own and does not track location. We make no FDA clearance claim. Formal regulatory review comes before any commercial release.";

const LINKS = [
  { to: "/", label: "Home" },
  { to: "/consumer", label: "The band" },
  { to: "/research", label: "Evidence" },
];

export default function Footer({
  tone = "night",
  note = LEGAL,
  className = "",
}) {
  const night = tone === "night";
  return (
    <footer
      className={cx(
        "relative isolate overflow-hidden px-6 py-16",
        night
          ? "bg-night-deep text-on-night"
          : "border-t border-rule bg-panel text-body",
        className,
      )}
    >
      {night && (
        <AsciiSkin
          className="-z-10"
          tone="dark"
          color="#ffc940"
          opacity={0.12}
          snakeOpacity={0.3}
          snakes={2}
          cell={10}
        />
      )}
      <div className="relative mx-auto grid max-w-page gap-10 md:grid-cols-[1fr_auto]">
        <div className="space-y-6">
          <Logo
            sub="Carnegie Mellon"
            className={night ? "text-on-night" : "text-strong"}
          />
          <p
            className={cx(
              "max-w-prose text-xs leading-relaxed",
              night ? "text-on-night-muted" : "text-muted",
            )}
          >
            {note}
          </p>
        </div>
        <nav aria-label="Footer" className="space-y-3">
          <Label as="p" tone={night ? "onNightMuted" : "muted"}>
            Pages
          </Label>
          <ul className="text-sm">
            {LINKS.map((l) => (
              <li key={l.to}>
                <Link
                  to={l.to}
                  className={cx(
                    "inline-flex min-h-11 min-w-11 items-center no-underline",
                    night ? "text-on-night" : "text-strong",
                  )}
                >
                  <span className="link link-bare">{l.label}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </footer>
  );
}
