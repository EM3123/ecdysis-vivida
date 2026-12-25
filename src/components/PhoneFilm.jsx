import { useEffect, useRef } from "react";
import { cx } from "../ui/logic.js";
import { motionAllowed } from "./motion.js";

// A phone comes up to the band and the card opens on it. It is a render of a 3D
// phone, with a recording of a real page on its screen. The film plays while it
// is in view. With motion paused or reduced it is a still of the open card.

export default function PhoneFilm({ className }) {
  const ref = useRef(null);

  useEffect(() => {
    const v = ref.current;
    let seen = false;
    const update = () => {
      if (seen && motionAllowed()) v.play().catch(() => {});
      else v.pause();
      if (!motionAllowed() && v.currentTime) v.load();
    };
    const view = new IntersectionObserver(
      ([e]) => {
        seen = e.isIntersecting;
        update();
      },
      { threshold: 0.3 },
    );
    view.observe(v);
    const pause = new MutationObserver(update);
    pause.observe(document.documentElement, {
      attributeFilter: ["data-motion"],
    });
    return () => {
      view.disconnect();
      pause.disconnect();
    };
  }, []);

  return (
    <video
      ref={ref}
      muted
      loop
      playsInline
      preload="none"
      width={960}
      height={1200}
      poster="/film/tap.webp"
      aria-label="A phone moves up to the circle on a coral band. Its screen says a medical ID was found, then shows a card: Sam, 7 years old. Autistic. May not answer you. Speak quietly and stay close. Allergic to peanuts. Someone presses Call Mom and the phone starts calling."
      className={cx("soft-edges block h-auto w-full", className)}
    >
      <source src="/film/tap.mp4" type="video/mp4" />
    </video>
  );
}
