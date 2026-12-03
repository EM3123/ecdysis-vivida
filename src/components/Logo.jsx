import { Link } from "react-router-dom";

// The mark. A band seen from above: an open C with its gold line on the outside,
// the same geometry as the product drawing. It is decorative, so it is hidden
// from assistive technology, and the wordmark next to it is the name.

export function BandMark({ size = 28, className = "" }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M 22.6 8.6 A 11.5 11.5 0 1 0 22.6 23.4"
        fill="none"
        stroke="currentColor"
        strokeWidth="5.2"
        strokeLinecap="round"
      />
      <path
        d="M 25.2 10.4 A 13.8 13.8 0 1 0 25.2 21.6"
        fill="none"
        stroke="#ffc940"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** The wordmark and mark together, linked to the home page. */
export default function Logo({ to = "/", sub, className = "" }) {
  return (
    <Link
      to={to}
      className={`group inline-flex items-center gap-2.5 no-underline ${className}`}
      aria-label="Vivida, home"
    >
      <BandMark
        size={26}
        className="text-strong transition-transform duration-500 group-hover:-rotate-12"
      />
      <span className="font-display text-xl font-medium tracking-tight text-strong">
        Vivida
      </span>
      {sub && (
        <span className="hidden font-mono text-label uppercase tracking-label text-muted sm:inline">
          {sub}
        </span>
      )}
    </Link>
  );
}
