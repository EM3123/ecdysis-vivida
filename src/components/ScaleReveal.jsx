import { useRef, useState } from "react";
import Button from "../ui/Button.jsx";

// A picture kept under a skin of scales until the reader rubs through it or
// presses Reveal. The brand is named for a snake shedding its skin, so the
// picture sheds one. The image itself is always in the page with its alt text;
// the skin is decoration on top and is hidden from assistive technology.

const SKIN = {
  backgroundColor: "var(--color-night)",
  backgroundImage:
    "repeating-linear-gradient(45deg, rgba(255,253,248,0.10) 0 2px, transparent 2px 14px), repeating-linear-gradient(-45deg, rgba(255,253,248,0.10) 0 2px, transparent 2px 14px)",
};

export default function ScaleReveal({ children }) {
  const skin = useRef(null);
  const [open, setOpen] = useState(false);

  const onMove = (e) => {
    const el = skin.current;
    if (!el || open) return;
    const r = el.getBoundingClientRect();
    const hole = `radial-gradient(circle 120px at ${e.clientX - r.left}px ${e.clientY - r.top}px, transparent 0, transparent 55%, #000 100%)`;
    el.style.maskImage = hole;
    el.style.webkitMaskImage = hole;
  };

  return (
    <div className="relative" onPointerMove={onMove}>
      {children}
      <div
        ref={skin}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-700"
        style={{ ...SKIN, opacity: open ? 0 : 1 }}
      />
      {!open && (
        <div className="absolute inset-x-0 bottom-4 flex justify-center">
          <Button variant="onNight" size="sm" onClick={() => setOpen(true)}>
            Show the picture
          </Button>
        </div>
      )}
    </div>
  );
}
