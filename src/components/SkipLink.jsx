// The first focusable element on every page. Keyboard and screen-reader users
// can jump past the navigation straight to the page content. It is invisible
// until it receives focus, then it appears in the top-left corner.
export default function SkipLink({ target = "main" }) {
  return (
    <a
      href={`#${target}`}
      className="fixed top-3 left-3 z-[100] -translate-y-20 bg-ink-800 px-4 py-2 font-sans text-sm text-bone-50 transition-transform focus:translate-y-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-600"
    >
      Skip to content
    </a>
  );
}
