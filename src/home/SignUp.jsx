import { useRef, useState } from "react";
import { isWaitlistLive, WAITLIST_ENDPOINT } from "../data/waitlist.js";
import BandStage from "./BandStage.jsx";
import { DESIGNS } from "./designs.js";

// The signup. What a visitor types is written into the band's scales as they
// type it, and the band answers when it is sent.

const FULL_SIZE = 17; // letters that fit before the type has to shrink

export default function SignUp({ species = "Coral Snake", design = "coral", source }) {
  const [email, setEmail] = useState("");
  const [state, setState] = useState("idle");
  const field = useRef(null);
  if (!isWaitlistLive()) return null;

  const submit = async (event) => {
    event.preventDefault();
    if (state === "sending") return;
    const website = new FormData(event.currentTarget).get("website");
    setState("sending");
    try {
      const res = await fetch(WAITLIST_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, website, species, source }),
      });
      if (res.ok) {
        setState("done");
        return;
      }
      setState(res.status === 400 ? "bad" : "failed");
    } catch {
      setState("failed");
    }
    field.current?.focus();
  };

  const done = state === "done";
  const wrong = state === "bad" || state === "failed";
  const typed = email.trim();

  return (
    <section id="signup" className="vh-signup" style={{ "--page": DESIGNS[design].desk ?? DESIGNS[design].page }}>
      <h2>{done ? "Got it." : "Write your email on me."}</h2>
      <BandStage
        design={design}
        words={done ? "SEE YOU SOON" : typed || "RIGHT HERE"}
        restart={done || !typed}
      />
      {done ? (
        <p className="vh-after" role="status">
          I’ll write to you when I’m real. If you change your mind, reply to
          that email and I’ll forget you.
        </p>
      ) : (
        <form onSubmit={submit}>
          <label htmlFor="vh-email">
            I’m not made yet. I’ll write to you when I am, and not about
            anything else.
          </label>
          <div className="vh-line">
            <input
              ref={field}
              id="vh-email"
              name="email"
              type="email"
              required
              autoComplete="email"
              autoCapitalize="none"
              spellCheck={false}
              placeholder="you@home.com"
              value={email}
              style={{ "--fit": Math.min(1, FULL_SIZE / Math.max(1, email.length)) }}
              onChange={(e) => setEmail(e.target.value)}
              aria-invalid={state === "bad"}
              aria-describedby={wrong ? "vh-error" : undefined}
            />
            <button type="submit" disabled={state === "sending"}>
              {state === "sending" ? "Sending" : "Send it"}
            </button>
          </div>
          <input className="vh-trap" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
          {wrong && (
            <p id="vh-error" role="alert">
              {state === "bad"
                ? "That address looks wrong. Check it and try again."
                : "That didn’t save. Try again in a minute."}
            </p>
          )}
        </form>
      )}
    </section>
  );
}
