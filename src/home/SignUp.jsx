import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { isWaitlistLive, WAITLIST_ENDPOINT } from "../data/waitlist.js";
import { likelyMeant } from "../lib/signup.js";
import BandStage from "./BandStage.jsx";
import { DESIGNS } from "./designs.js";

// The signup. What a visitor types is written into the band's scales as they
// type it, and the band answers when it is sent.

const FULL_SIZE = 17; // letters that fit before the type has to shrink

export default function SignUp({ species = "Coral Snake", design = "coral", source }) {
  const [email, setEmail] = useState("");
  const [state, setState] = useState("idle");
  const [left, setLeft] = useState(false); // they have finished typing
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
  const meant = left ? likelyMeant(email) : null;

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
          I’ll write to you when I’m real. If you change your mind,{" "}
          <Link to="/privacy#forget">tell me to forget you</Link>.
        </p>
      ) : (
        // The address and method are for a browser that hasn’t run this code yet.
        // Without them it would put the email in the page’s address.
        <form onSubmit={submit} action={WAITLIST_ENDPOINT} method="post">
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
              onChange={(e) => {
                setEmail(e.target.value);
                setLeft(false);
              }}
              onBlur={() => setLeft(true)}
              aria-invalid={state === "bad"}
              aria-describedby={wrong ? "vh-error" : undefined}
            />
            <button type="submit" disabled={state === "sending"}>
              {state === "sending" ? "Sending" : "Send it"}
            </button>
          </div>
          <p className="vh-meant" role="status">
            {meant && (
              <>
                Did you mean{" "}
                <button type="button" onClick={() => setEmail(meant)}>{meant}</button>?
              </>
            )}
          </p>
          <input type="hidden" name="species" value={species} />
          <input type="hidden" name="source" value={source ?? ""} />
          <input className="vh-trap" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
          {wrong && (
            <p id="vh-error" role="alert">
              {state === "bad"
                ? "That address looks wrong. Check it and try again."
                : "That didn’t save. Try again in a minute."}
            </p>
          )}
          <p className="vh-keeps">
            <Link to="/privacy">What I keep, and how to make me forget</Link>
          </p>
        </form>
      )}
    </section>
  );
}
