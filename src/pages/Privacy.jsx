import { useState } from "react";
import { Link } from "react-router-dom";
import Footer from "../components/Footer.jsx";
import Header from "../components/Header.jsx";
import { WAITLIST_ENDPOINT } from "../data/waitlist.js";
import "../home/home.css";
import "./privacy.css";

// What the site keeps about a visitor. Every line describes what the code does
// today, so a change to api/waitlist.js, public/early.js or anything that stores
// or sends data means changing this page and its date.

const UPDATED = "December 27, 2026";

function Forget() {
  const [email, setEmail] = useState("");
  const [state, setState] = useState("idle");
  const submit = async (event) => {
    event.preventDefault();
    if (state === "sending") return;
    setState("sending");
    try {
      const res = await fetch(WAITLIST_ENDPOINT, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      setState(res.ok ? "done" : res.status === 400 ? "bad" : "failed");
    } catch {
      setState("failed");
    }
  };
  return (
    <form className="vp-forget" onSubmit={submit}>
      <label htmlFor="vp-email">The address to take off the list</label>
      <div>
        <input
          id="vp-email"
          type="email"
          required
          autoComplete="email"
          autoCapitalize="none"
          spellCheck={false}
          value={email}
          aria-describedby="vp-said"
          onChange={(e) => {
            setEmail(e.target.value);
            setState("idle");
          }}
        />
        <button type="submit" disabled={state === "sending"}>
          {state === "sending" ? "Forgetting" : "Forget me"}
        </button>
      </div>
      <p id="vp-said" role="status">
        {{
          done: "Done. If that address was on the list, it’s deleted.",
          bad: "That address looks wrong. Check it and try again.",
          failed: "That didn’t work, so nothing was deleted. Try again in a few minutes.",
        }[state] ?? ""}
      </p>
    </form>
  );
}

export default function Privacy() {
  return (
    <div className="vb vp">
      <Header />
      <main id="top">
        <section className="vp-top">
          <h1>I keep your email. That’s nearly all.</h1>
          <p>
            This page covers the Vivida website. There’s no band to buy yet, so
            we don’t ask for names, medical details or payments. Last changed {UPDATED}.
          </p>
        </section>

        <section className="vb-real" id="forget">
          <h2>Make me forget you</h2>
          <div className="vb-read">
            <p>
              Type the address you signed up with. Its entry is deleted, and you
              don’t have to say why.
            </p>
            <Forget />
          </div>
        </section>

        <section className="vp-list">
          <div>
            <h2>When you sign up</h2>
            <p>
              We keep your email address, the time, which page you were on and
              which band was showing. We use them to write to you when the band
              is ready, and for nothing else. They stay until you take your
              address off or we close the list.
            </p>
          </div>
          <div>
            <h2>Who can see it</h2>
            <p>
              The student who makes Vivida, and Vercel, the company that runs
              this website and stores the list. We don’t sell it, rent it or
              show it to advertisers.
            </p>
          </div>
          <div>
            <h2>When you just look around</h2>
            <p>
              Vercel counts visits for us: the page, the site you came from, your
              rough location, and your type of device and browser. The count
              uses no cookies and isn’t tied to your name or email. Like any web
              host, Vercel also handles your internet address to send you the
              page. Our signup form remembers that address for a short while, to
              stop floods of fake signups.
            </p>
          </div>
          <div>
            <h2>Names you type on a band</h2>
            <p>
              They stay in your browser and are never sent to us. The same goes
              for the care worker demo. The yearly reminder sends only the month
              and day you pick, and we don’t save them. If you choose Google
              Calendar, you go to Google’s site and its rules apply.
            </p>
          </div>
          <div>
            <h2>What you put on a chip</h2>
            <p>
              The card you write stays in that browser tab until you close it,
              and on the chip. It’s never sent to us. When a phone reads the chip, the card is in the
              part of the link that browsers don’t send to websites, and we don’t
              count visits to that page. The link does stay in that phone’s
              browser history, and anyone holding the chip can read it. On an
              iPhone the card goes through an app that isn’t ours, so its rules
              apply. <Link to="/how">How the chip works</Link>
            </p>
          </div>
          <div>
            <h2>Other sites, and “do not track”</h2>
            <p>
              We don’t follow you to other websites or let anyone else do it
              from here, so a “do not track” setting changes nothing. Your
              browser remembers whether you paused the motion. That note stays on
              your device.
            </p>
          </div>
          <div>
            <h2>Children</h2>
            <p>
              The band is for kids, but this website is for the adults who look
              after them. Please don’t sign up if you’re under 13.
            </p>
          </div>
          <div>
            <h2>If this changes</h2>
            <p>
              The new version and its date go on this page. If we ever want to
              use your address for something else, we’ll write and ask you
              first. <Link to="/">Back to the band</Link>
            </p>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
