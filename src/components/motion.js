import { useEffect } from "react";

// The motion vocabulary. Three things move, each for a reason:
//
//   ParticleImage   the band gathers out of points and sheds from one colour to
//                   the next, because ecdysis is shedding a skin
//   Covers          each picture is put together in front of the reader in the
//                   order it should be read: the helper comes in, then the phone
//   Everything else rises a little as it scrolls into view, once
//
// All of it is off with the header's pause button or the system setting for less
// motion, and the page without scripts shows every element in its final place.

export function motionAllowed() {
  if (typeof window === "undefined") return false;
  if (document.documentElement.dataset.motion === "off") return false;
  return !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

let watcher;
function watch(el) {
  watcher ??= new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        watcher.unobserve(e.target);
        const key = "rise" in e.target.dataset ? "rise" : "anim";
        e.target.dataset[key] = "run";
      }
    },
    { rootMargin: "0px 0px -12% 0px" },
  );
  watcher.observe(el);
}

/**
 * Hold an element back until it scrolls into view, then let its entrance play
 * once. The stylesheet decides what "wait" and "run" look like. With `children`
 * each child of the element waits for its own turn.
 */
export function useEntrance(ref, { children = false } = {}) {
  useEffect(() => {
    if (!ref.current || !motionAllowed()) return;
    // A section's children only rise. A picture's parts have moves of their own,
    // so the two use different attributes and one can hold the other.
    const key = children ? "rise" : "anim";
    const els = children
      ? [...ref.current.children].filter((c) => !("still" in c.dataset))
      : [ref.current];
    for (const el of els) {
      el.dataset[key] = "wait";
      watch(el);
    }
    return () => {
      for (const el of els) {
        watcher?.unobserve(el);
        delete el.dataset[key];
      }
    };
  }, [ref, children]);
}
