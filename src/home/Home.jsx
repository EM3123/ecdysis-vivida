import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import "@fontsource/dela-gothic-one/latin-400.css";
import "@fontsource/martian-mono/latin-800.css";
import "@fontsource-variable/familjen-grotesk";
import { isWaitlistLive, WAITLIST_ENDPOINT } from "../data/waitlist.js";
import "./home.css";

// The opening screen. The band does the talking: it speaks in the first person,
// and the scene behind the words lets a visitor hold a phone to it.

const MOTION_KEY = "vivida:motion";
const FONTS = ['400 40px "Dela Gothic One"', '800 40px "Martian Mono"', '600 20px "Familjen Grotesk Variable"'];

function useStill() {
  const query = "(prefers-reduced-motion: reduce)";
  const [paused, setPaused] = useState(() => document.documentElement.dataset.motion === "off");
  const [reduced, setReduced] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const m = window.matchMedia(query);
    const change = () => setReduced(m.matches);
    m.addEventListener("change", change);
    return () => m.removeEventListener("change", change);
  }, []);
  const toggle = () => {
    const next = !paused;
    setPaused(next);
    document.documentElement.dataset.motion = next ? "off" : "on";
    try {
      localStorage.setItem(MOTION_KEY, next ? "off" : "on");
    } catch {
      // Private windows can refuse storage. The button still works.
    }
  };
  return { still: paused || reduced, paused, reduced, toggle };
}

function SignUp() {
  const [state, setState] = useState("idle");
  const field = useRef(null);

  const submit = async (event) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setState("sending");
    try {
      const res = await fetch(WAITLIST_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: data.get("email"),
          website: data.get("website"),
          species: "coral",
          source: "home",
        }),
      });
      if (res.ok) return setState("done");
      setState(res.status === 400 ? "bad" : "failed");
    } catch {
      setState("failed");
    }
    field.current?.focus();
  };

  if (!isWaitlistLive()) return null;
  if (state === "done")
    return (
      <p className="vh-done" role="status">
        Got it. You’ll hear from me when I’m real.
      </p>
    );

  return (
    <form className="vh-form" onSubmit={submit} noValidate={false}>
      <label htmlFor="vh-email">
        I’m not made yet. Leave an email and I’ll tell you when I am.
      </label>
      <div className="vh-row">
        <input
          ref={field}
          id="vh-email"
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder="you@example.com"
          aria-invalid={state === "bad"}
          aria-describedby={state === "bad" || state === "failed" ? "vh-error" : undefined}
        />
        <button type="submit" disabled={state === "sending"}>
          {state === "sending" ? "Sending" : "Tell me"}
        </button>
      </div>
      <input className="vh-trap" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      {(state === "bad" || state === "failed") && (
        <p id="vh-error" role="alert">
          {state === "bad"
            ? "That address looks wrong. Check it and try again."
            : "That didn’t save. Try again in a minute."}
        </p>
      )}
    </form>
  );
}

export default function Home() {
  const { still, paused, reduced, toggle } = useStill();
  const [name, setName] = useState("Sam");
  const [mode, setMode] = useState("wait");
  const [failed, setFailed] = useState(false);
  const section = useRef(null);
  const canvas = useRef(null);
  const handle = useRef(null);
  const scene = useRef(null);
  const latest = useRef({ still, name });

  useEffect(() => {
    latest.current = { still, name };
    scene.current?.setStill(still);
    scene.current?.setName(name.trim());
  }, [still, name]);

  useEffect(() => {
    let gone = false;
    Promise.all([
      import("./scene.js"),
      ...FONTS.map((f) => document.fonts.load(f).catch(() => null)),
    ])
      .then(([{ createScene }]) => {
        if (gone) return;
        scene.current = createScene({
          canvas: canvas.current,
          section: section.current,
          handle: handle.current,
          onState: setMode,
        });
        scene.current.setName(latest.current.name.trim());
        scene.current.setStill(latest.current.still);
        if (import.meta.env.DEV) window.vividaScene = scene.current;
      })
      .catch(() => setFailed(true));
    return () => {
      gone = true;
      scene.current?.destroy();
      scene.current = null;
    };
  }, []);

  const shown = name.trim() || "Sam";

  return (
    <main className="vh" ref={section}>
      <canvas ref={canvas} className="vh-canvas" aria-hidden="true" />

      <nav className="vh-nav" aria-label="Main">
        <Link to="/" className="vh-name">Vivida</Link>
        <span className="vh-links">
          <Link to="/consumer">The band</Link>
          <Link to="/research">Evidence</Link>
          {!reduced && (
            <button type="button" onClick={toggle} aria-pressed={paused}>
              {paused ? "Play" : "Pause"}
            </button>
          )}
        </span>
      </nav>

      <h1 className="vh-title">
        <span className="vh-he">He won’t tell you his name.</span>{" "}
        <span className="vh-i">I will.</span>
      </h1>

      <div className="vh-copy">
        <p>
          I’m a soft band for kids who can’t tell a stranger who they are.{" "}
          <button type="button" className="vh-hold" onClick={() => scene.current?.hold()}>
            Hold a phone to me
          </button>{" "}
          and you get a name and a number to call.
        </p>
        <p className="vh-swap">
          <label htmlFor="vh-kid">Put a name on me</label>
          <input
            id="vh-kid"
            value={name}
            maxLength={12}
            autoComplete="off"
            spellCheck={false}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && scene.current?.hold()}
          />
        </p>
        <SignUp />
        <p className="vh-render">
          Computer render. The first bands aren’t made yet, and Sam is made up.
        </p>
      </div>

      <button
        ref={handle}
        type="button"
        className="vh-phone"
        onClick={(e) => e.detail === 0 && scene.current?.hold()}
        aria-label="Hold the phone to the band"
        hidden={failed}
      />

      <p className="sr-only" role="status">
        {mode === "card"
          ? `The phone shows: This is ${shown}. Six years old. Hears you, won’t answer. Likes trains. Call Mom.`
          : ""}
      </p>
    </main>
  );
}
