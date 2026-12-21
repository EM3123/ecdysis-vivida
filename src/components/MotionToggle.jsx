import { useState } from "react";
import { Pause, Play } from "lucide-react";

// Pause control for the background snakes.
//
// WCAG 2.2.2: anything that moves automatically for more than five seconds
// needs a way to pause, stop or hide it. The snakes run continuously, so this
// is an obligation rather than a nicety. prefers-reduced-motion already stops
// them for people who set it at the OS level; this is for everyone else, and
// for the parent who just finds it distracting.
//
// State lives on <html data-motion> so AsciiSkin can watch one attribute, and
// in localStorage so the choice survives a reload. The matching inline script
// in index.html applies it before first paint, so a viewer who turned motion
// off never sees a frame of it.
const KEY = "vivida:motion";

export default function MotionToggle() {
  // The inline script in index.html has already applied the stored preference
  // to <html data-motion>, so read it during init rather than in an effect.
  const [on, setOn] = useState(
    () => document.documentElement.dataset.motion !== "off",
  );

  const toggle = () => {
    const next = !on;
    setOn(next);
    document.documentElement.dataset.motion = next ? "on" : "off";
    try {
      localStorage.setItem(KEY, next ? "on" : "off");
    } catch {
      // Not being able to remember the choice is not a reason to ignore it.
    }
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={!on}
      title={on ? "Pause background motion" : "Resume background motion"}
      className="inline-flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-control font-mono text-label text-muted transition-colors duration-150 hover:text-strong"
    >
      {on ? <Pause size={13} /> : <Play size={13} />}
      <span className="sr-only">
        {on ? "Pause background motion" : "Resume background motion"}
      </span>
      <span aria-hidden="true" className="hidden sm:inline">
        {on ? "Pause" : "Play"}
      </span>
    </button>
  );
}
