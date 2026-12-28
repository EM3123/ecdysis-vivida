import { useState } from "react";
import { Link } from "react-router-dom";
import Faq from "../components/Faq.jsx";
import Footer from "../components/Footer.jsx";
import Header from "../components/Header.jsx";
import { SPECIES } from "../components/species.js";
import {
  checkoutHref,
  isReservationLive,
  REFUND_TERMS,
  RESERVATION,
} from "../data/reservations.js";
import BandStage from "../home/BandStage.jsx";
import { DESIGNS, LINEUP } from "../home/designs.js";
import SignUp from "../home/SignUp.jsx";
import "../home/home.css";

// The band page. The five designs are characters, and picking one changes the
// whole page. The bands speak for themselves until it comes to what is and
// isn't built yet, which is said plainly by the person building it. Nothing
// that isn't built is described as built.

const BANDS = LINEUP.map((key) => ({
  ...SPECIES.find((s) => s.key === key),
  ...DESIGNS[key],
}));

const ANSWERS = [
  {
    say: "I don’t need charging.",
    fact: "There’s no battery in me. The phone that reads me powers the tag inside.",
  },
  {
    say: "You don’t need an app.",
    fact: "Hold a phone near my circle and the card opens. If the phone won’t read the tag, scan my QR code with its camera. The tap hasn’t been tried on a real band yet.",
  },
  {
    say: "I can’t tell you where he is.",
    fact: "There’s no GPS in me. I’m for the moment someone finds him.",
  },
  {
    say: "I only know what you tell me.",
    fact: "You choose what goes on the card: a name, what a helper should know, and who to call.",
    more: ["/write", "Write a card and see it"],
  },
];

export default function Consumer() {
  const [key, setKey] = useState("coral");
  const band = BANDS.find((b) => b.key === key);
  const justReserved = typeof window !== "undefined" && window.location.hash === "#reserved";

  return (
    <div className="vb" style={{ "--page": band.page }}>
      <Header />
      <main id="top">
        <section className="vb-pick">
          <h1>There are five of us. Pick one.</h1>
          <BandStage design={key} words={band.says} />
          <div className="vb-who">
            <fieldset>
              <legend className="sr-only">Pick a band</legend>
              {BANDS.map((b) => (
                <label key={b.key}>
                  <input
                    type="radio"
                    name="band"
                    value={b.key}
                    checked={b.key === key}
                    onChange={() => setKey(b.key)}
                  />
                  <span>{b.name}</span>
                </label>
              ))}
            </fieldset>
            <div className="vb-line" aria-live="polite">
              <p>{band.who}</p>
              <p className="vh-render">
                {band.note} Computer render. The first bands aren’t made yet.
              </p>
            </div>
          </div>
        </section>

        <section className="vb-tail">
          <h2>No buckle. My tail tucks under my head.</h2>
          <img
            src="/images/band-closure.webp"
            width={1080}
            height={720}
            alt="Computer render of a black Vivida band from the head end, showing the plain circle, the small pin hole beside it and the row of holes on the tail tucked underneath."
            loading="lazy"
            decoding="async"
          />
          <p>
            I’m designed in soft silicone, with no buckle or metal plate. The
            only metal is the thin antenna in my chip. The plan is that a
            grown-up opens me with a small pin and the kid can’t easily undo me. How I lock is
            still being designed, and I haven’t been on a wrist yet.
          </p>
        </section>

        <section className="vb-says">
          {ANSWERS.map((a) => (
            <div key={a.say}>
              <h2>{a.say}</h2>
              <p>
                {a.fact}
                {a.more && <> <Link className="underline underline-offset-4" to={a.more[0]}>{a.more[1]}</Link></>}
              </p>
            </div>
          ))}
        </section>

        <section className="vb-real" id="reserve">
          <h2>What’s real so far</h2>
          <div className="vb-read">
            {justReserved && (
              <p role="status">
                <strong>Deposit received. Thank you.</strong> Stripe will email
                you a receipt. You can ask for a refund at any time before your
                band ships. Refund contact: {RESERVATION.refundEmail ?? "reply to that receipt"}.
              </p>
            )}
            <p>
              There’s a 3D model, ready to print. No band has been made yet. Next
              is one flexible print, to see if a phone can read it and the clasp
              holds. If phones can’t read it reliably, we’ll say so here.
            </p>
            <p>
              The plan is to charge ${RESERVATION.unitPriceUsd} for a kid’s
              band and $39 for an adult’s.{isReservationLive() ? "" : " You can’t buy or reserve one yet."}
              {RESERVATION.shipWindow && ` We expect to ship in ${RESERVATION.shipWindow}.`}
            </p>
            {isReservationLive() && (
              <>
                <ul>
                  {REFUND_TERMS.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
                <a className="vb-buy" href={checkoutHref(key)}>
                  Reserve {band.name} for ${RESERVATION.depositUsd}
                </a>
              </>
            )}
          </div>
        </section>

        <section className="vb-ask">
          <h2>Go on, ask</h2>
          <Faq />
        </section>

        <SignUp design={key} species={band.name} source="consumer-page" />
      </main>
      <Footer />
    </div>
  );
}
