import { useEffect, useRef, useState } from "react";
import { CARE_KEY } from "../care/sam.js";
import { usePhone } from "../care/usePhone.js";
import Footer from "../components/Footer.jsx";
import Header from "../components/Header.jsx";
import BandStage from "../home/BandStage.jsx";
import { useStill } from "../home/useStill.js";
import "../home/home.css";
import "../care/whisper.css";

// The care worker demo. Two phones can be held to the band. A stranger's gets a
// name and a number. A care worker's gets the same screen, and whispers under
// the thumb. Sam is made up, and the page says what is real and what isn't.

const PHONES = [
  {
    id: "stranger",
    label: "A stranger",
    key: null,
    band: "SAM",
    page: "#f9b4c6",
    line: "They get his name and a number to call. The scales under it are the part I don’t say out loud. Press and hold them, and all this phone finds is scrambled letters.",
  },
  {
    id: "care",
    label: "A care worker",
    key: CARE_KEY,
    band: "SSSSH",
    page: "#cdb6f2",
    line: "The screen looks the same, but this phone has a key. Press and hold the scales and slide your thumb. Let go and I never said it.",
  },
];

// The care worker's phone after the family changes its mind.
const REMOVED = {
  key: null,
  band: "NOT YOU.",
  line: "Sam’s mom took the key back. This phone still gets my scrambled words, and that’s all it gets now. Hold the scales and look.",
};

function Phone({ who, still, near }) {
  const { canvas, mirror, mode, tip, said, hold, call } = usePhone({ phoneKey: who.key, still, near });
  const tapped = near || still;
  return (
    <>
      <div className="wh-phone" data-in={tapped} data-still={still}>
        <canvas ref={canvas} aria-hidden="true" />
        <button type="button" className="wh-call" onClick={call} disabled={mode !== "card"}>
          <span className="sr-only">Call Mom, 412 555 0142. A demo, so it won’t ring.</span>
        </button>
        <button
          type="button"
          className="wh-hold"
          data-used={tip >= 0}
          disabled={mode !== "card"}
          aria-describedby="wh-line"
          {...hold}
        >
          <span className="sr-only">Press and hold the scales. Up and down arrows move between lines.</span>
        </button>
        <p className="sr-only" role="status">
          {mode !== "card"
            ? ""
            : tip < 0
              ? "The phone shows: This is Sam. Six years old. Hears you, won’t answer. No penicillin. Call Mom."
              : who.key
                ? said
                : "Scrambled letters. This phone doesn’t have the key."}
        </p>
      </div>
      <figure className="wh-far">
        <canvas ref={mirror} width={234} height={500} aria-hidden="true" />
        <figcaption>The same screen, live, about the size it looks from five feet away.</figcaption>
      </figure>
    </>
  );
}

export default function Whisper() {
  const { still } = useStill();
  const [id, setId] = useState("stranger");
  const [removed, setRemoved] = useState(false);
  const [near, setNear] = useState(false);
  const stage = useRef(null);
  const picked = PHONES.find((p) => p.id === id);
  const caring = id === "care";
  const who = caring && removed ? { ...picked, ...REMOVED } : picked;

  // The tap waits until the phone can be seen.
  useEffect(() => {
    const seen = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      setNear(true);
      seen.disconnect();
    }, { threshold: 0.25 });
    seen.observe(stage.current);
    return () => seen.disconnect();
  }, []);

  return (
    <div className="vb wh" style={{ "--page": who.page }}>
      <Header />
      <main id="top">
        <section className="wh-top">
          <h1>Some things <br />I only <br />whisper.</h1>
          <div className="wh-say">
            <fieldset>
              <legend>Who’s holding the phone?</legend>
              {PHONES.map((p) => (
                <label key={p.id}>
                  <input type="radio" name="who" value={p.id} checked={p.id === id} onChange={() => setId(p.id)} />
                  <span>{p.label}</span>
                </label>
              ))}
            </fieldset>
            <p id="wh-line" className="wh-line" aria-live="polite">
              {who.line}
              {caring && (
                <>
                  {" "}
                  {removed ? "She can " : "His mom can "}
                  <button type="button" className="vh-hold" onClick={() => setRemoved(!removed)}>
                    {removed ? "give it back" : "take the key back"}
                  </button>
                  .
                </>
              )}
            </p>
            <p className="vh-render">Sam is made up. This is a demo, and the first bands aren’t made yet.</p>
          </div>
          <div className="wh-stage" ref={stage}>
            <BandStage words={who.band} talking={near} className="wh-band" />
            <Phone key={id} who={who} still={still} near={near} />
          </div>
        </section>

        <section className="wh-true">
          <h2>What’s true and what’s pretend</h2>
          <div>
            <p>
              <strong>The lock is real.</strong> Both phones get the same scrambled text. Only the care worker’s phone
              has the key that turns it back into words. The scrambled letters you can find on the stranger’s phone are
              the ones it was given.
            </p>
            <p>
              <strong>The key is in the wrong place.</strong> This page plays both phones, so it holds the key too, and
              somebody nosy could dig it out. The plan: the band carries the words, locked. Vivida keeps
              the key, never gets the words, and hands the key only to phones the family has said yes to.
            </p>
            <p>
              <strong>The scales hide a lot, not everything.</strong> Someone leaning over a shoulder can read the two
              lines under the thumb. The other ten stay covered.
            </p>
            <p>
              <strong>It isn’t in a band yet.</strong> And taking a key back can’t make somebody forget what they
              already read.
            </p>
            <p>
              <strong>Sam is pretend.</strong> So are his mom’s number and every line about him. The plan is that a
              family writes the real ones and picks what gets said out loud. Anything a stranger needs in an emergency should be
              out loud, like the penicillin.
            </p>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
