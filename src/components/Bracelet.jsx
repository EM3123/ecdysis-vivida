// An ordinary ID bracelet: a strap with a metal plate. Both pictures on the
// evidence page use it. Drawn solid, it is being worn. Dashed, it's missing.

// The inside of the strap shows at the back, and the page shows through the hole.
const BACK =
  "M4 14A20 10 0 0 1 44 14A20 10 0 0 1 42.3 18A20 10 0 0 0 5.7 18A20 10 0 0 1 4 14Z";
const FRONT = "M4 14A20 10 0 0 0 44 14V22A20 10 0 0 1 4 22Z";

export default function Bracelet({ missing = false, className = "" }) {
  return (
    <svg
      viewBox="0 0 48 36"
      className={`block h-auto w-full ${className}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {missing ? (
        <path d={`M4 14A20 10 0 0 1 44 14${FRONT}`} strokeDasharray="3 2.6" />
      ) : (
        <>
          <path d={BACK} fill="var(--color-coral-700)" />
          <path d={FRONT} fill="var(--color-coral)" />
          <rect x="14" y="22.5" width="20" height="11" rx="2" fill="var(--color-bone-50)" />
          <path d="M18 26.4h12M18 29.8h8" />
        </>
      )}
    </svg>
  );
}
