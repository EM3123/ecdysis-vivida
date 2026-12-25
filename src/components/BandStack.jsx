import { useEffect, useState } from "react";
import { cx } from "../ui/logic.js";
import ParticleImage from "./ParticleImage.jsx";
import { renderAlt, SPECIES } from "./species.js";

// The band in particles, over the plain pictures of it.
//
// The render of one design, with the other four stacked behind it, unseen. The
// stack is what lets a hovered colour fade in at once: the four spare images
// load just after the page does, so none is fetched on the hover itself.

const PRELOAD_AFTER = 300; // ms, so the image on show is fetched first

export default function BandStack({ shown, loading, className = "" }) {
  const [all, setAll] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setAll(true), PRELOAD_AFTER);
    return () => clearTimeout(t);
  }, []);

  return (
    <ParticleImage src={shown.image} className={cx("band-stack", className)}>
      {SPECIES.filter((s) => all || s.key === shown.key).map((s) => {
        const on = s.key === shown.key;
        return (
          <img
            key={s.key}
            src={s.image}
            width={960}
            height={600}
            loading={loading}
            alt={on ? renderAlt(s) : ""}
            aria-hidden={on ? undefined : "true"}
            data-shown={on}
            className="block h-auto w-full"
          />
        );
      })}
    </ParticleImage>
  );
}
