import { useEffect, useId, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import CardPreview from "../chip/CardPreview.jsx";
import ChipMemory from "../chip/ChipMemory.jsx";
import WriteChip from "../chip/WriteChip.jsx";
import Footer from "../components/Footer.jsx";
import Header from "../components/Header.jsx";
import BandStage from "../home/BandStage.jsx";
import { CARD_FIELDS, cardLink, cardProblems, emptyCard, readCard, showPhone } from "../lib/card.js";
import { linkReport } from "../lib/ndef.js";
import "../home/home.css";
import "./store.css";
import "./write.css";

// The tool for writing a chip. What's typed is never sent, or left in the address
// bar. This tab keeps a copy until it is closed, because an iPhone may drop the
// page while its owner is in the other app. src/lib/card.js says how it goes on the chip.

const KEY = "vivida:card";
const forTyping = (card) => ({ ...card, phone: showPhone(card.phone), phone2: showPhone(card.phone2) });

function kept() {
  try {
    return { ...emptyCard(), ...JSON.parse(window.sessionStorage.getItem(KEY)) };
  } catch {
    return emptyCard();
  }
}
function keep(card) {
  try {
    window.sessionStorage.setItem(KEY, JSON.stringify(card));
  } catch {} // Storage is off. The page still works until it is closed.
}

const MAX = Object.fromEntries(CARD_FIELDS.map((f) => [f.id, f.max]));

// A blank in the sentence.
function Blank({ label, value, onChange, max, sample, problem, ...rest }) {
  return (
    <input
      aria-label={label}
      aria-invalid={problem ? true : undefined}
      value={value}
      size={Math.max(sample.length, value.length, 3)}
      maxLength={max}
      placeholder={sample}
      autoComplete="off"
      spellCheck={false}
      onChange={(e) => onChange(e.target.value)}
      {...rest}
    />
  );
}

function Line({ label, hint, value, onChange, max, long, problem, ...rest }) {
  const id = useId();
  const Tag = long ? "textarea" : "input";
  return (
    <div className="vw-line">
      <label htmlFor={id}>{label}</label>
      <Tag
        id={id}
        value={value}
        maxLength={max}
        rows={long ? 2 : undefined}
        autoComplete="off"
        aria-describedby={`${id}-hint`}
        aria-invalid={problem ? true : undefined}
        onChange={(e) => onChange(e.target.value)}
        {...rest}
      />
      <p id={`${id}-hint`}>{problem || hint}</p>
    </div>
  );
}

export default function Write() {
  const [card, setCard] = useState(emptyCard);
  const change = (next) => {
    setCard(next);
    keep(next);
  };
  // A card sent here from the page a chip opens, or the one this tab was writing.
  useEffect(() => {
    const take = () => {
      const sent = readCard(window.location.hash);
      if (!sent) return false;
      change(forTyping(sent));
      window.history.replaceState(window.history.state, "", window.location.pathname);
      return true;
    };
    if (!take()) setCard(kept());
    window.addEventListener("hashchange", take);
    return () => window.removeEventListener("hashchange", take);
  }, []);

  const link = useMemo(() => cardLink(card), [card]);
  const problems = useMemo(() => cardProblems(card), [card]);
  const { fits } = linkReport(link);
  const set = (id) => ({ value: card[id], max: MAX[id], onChange: (v) => change({ ...card, [id]: v }) });
  // Only complain about a box that has something in it. The rest wait for the end.
  const wrong = (id) => (card[id].trim() ? problems[id] : undefined);

  const says = card.name.trim() ? `I'M ${card.name.trim()}'S` : "WHO AM I WITH?";
  const digits = card.phone.trim();

  return (
    <div className="vb vs vw">
      <Header />
      <main id="top">
        <section className="vs-counter vw-say">
          <h1>Tell me what to say.</h1>
          <BandStage words={digits && !wrong("phone") ? `${says} CALL ${digits.replace(/[^0-9 ]/g, " ").trim()}` : says} restart={false} />
          <div className="vs-order">
            <p className="vs-say">
              I’m with{" "}
              <span className="vs-end">
                <Blank label="Name of the person wearing the band" sample="Sam" {...set("name")} />.
              </span>{" "}
              If you find us, call{" "}
              <Blank label="Who to call" sample="Mom" {...set("contact")} /> on{" "}
              <Blank label="Phone number to call" sample="412 555 0142" type="tel" inputMode="tel" problem={wrong("phone")} {...set("phone")} />
            </p>
            <div className="vs-plain">
              <p>
                Fill in the three blanks. That’s enough for a stranger to help,
                and the rest is up to you.
              </p>
              <p>
                What you type stays in this tab until you close it. It’s never sent
                to Vivida. <Link to="/how">How the chip works</Link>
              </p>
            </div>
          </div>
        </section>

        <section className="vw-more">
          <h2>What else should I tell them?</h2>
          <div className="vw-lines">
            <Line label="What helps" hint="Like: Hears you, won’t answer. Hates being touched. Likes trains." long {...set("notes")} />
            <Line label="Allergic to" hint="Like: Penicillin, peanuts." {...set("allergies")} />
            <Line label="Has" hint="Like: Autism, epilepsy, type 1 diabetes." {...set("conditions")} />
            <Line label="Takes" hint="The medicine’s name and how much." {...set("medications")} />
            <Line label="Born in" hint="The year only. A full birthday helps identity thieves more than helpers." inputMode="numeric" problem={wrong("born")} {...set("born")} />
            <Line label="If nobody answers, call" hint="A second person, like Grandma." {...set("contact2")} />
            <Line label="Their number" hint="You need this if you add a second person." type="tel" problem={wrong("phone2") || (card.contact2.trim() ? problems.phone2 : undefined)} {...set("phone2")} />
          </div>
          <p className="vw-warn">
            Anyone who holds a phone to me can read all of this. Leave out your
            address, a school, and anything you wouldn’t tell a stranger who’s
            trying to help.
          </p>
          <button type="button" className="vw-clear" onClick={() => change(emptyCard())}>
            Clear everything I typed
          </button>
        </section>

        <section className="vw-see">
          <h2>This is what they’ll see.</h2>
          <CardPreview link={link} />
          <div className="vw-inside">
            <h3>And this is me on the inside.</h3>
            <ChipMemory link={link} />
          </div>
        </section>

        <WriteChip
          {...{ link, card, problems, fits }}
          onRead={(c) => change(forTyping(c))}
        />

        <section className="vw-true">
          <h2>Before you count on it</h2>
          <div className="vb-read">
            <p>
              This page is new and hasn’t been tried on a real chip yet. There’s
              no Vivida band to buy either. It should work with any blank
              NTAG215 or NTAG216 chip, the kind sold as stickers.
            </p>
            <p>
              Test yours with a phone that isn’t yours, and don’t let it be the
              only ID someone wears.
            </p>
            <p>
              When a number or a medicine changes, come back and write it again.{" "}
              <Link to="/store#shed-day">Pick a day each year to check it</Link>
            </p>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
