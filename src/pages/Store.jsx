import { useId, useState } from "react";
import Footer from "../components/Footer.jsx";
import Header from "../components/Header.jsx";
import { SPECIES } from "../components/species.js";
import { checkoutHref, isStoreOpen, orderTotal, showsSelling, STORE } from "../data/store.js";
import BandStage from "../home/BandStage.jsx";
import { DESIGNS, LINEUP } from "../home/designs.js";
import SignUp from "../home/SignUp.jsx";
import { CHECKS, daysIn, googleHref, icsHref, MONTHS } from "../lib/shedDay.js";
import "../home/home.css";
import "./store.css";

// The store. The order is a sentence the visitor finishes, and what they put in
// it is written into the band. While the store is closed only the parts that are
// true today are shown: trying a band on, Shed day and the signup.
// src/data/store.js says how to open it.

const nameOf = (key) => SPECIES.find((s) => s.key === key).name;
const SIZES = { kid: "a kid’s size", adult: "an adult’s size" };

// A word in the sentence that can be changed.
function Pick({ label, value, onChange, options }) {
  return (
    <select aria-label={label} value={value} onChange={(e) => onChange(e.target.value)}>
      {options.map(([v, text]) => (
        <option key={v} value={v}>
          {text}
        </option>
      ))}
    </select>
  );
}

const BANDS = LINEUP.map((key) => [key, nameOf(key)]);

function Counter({ selling, name, setName, design, setDesign, size, setSize }) {
  const id = useId();
  return (
    <section className="vs-counter" style={{ "--page": DESIGNS[design].page }}>
      <h1>{selling ? "You can have me now." : "You can’t have me yet."}</h1>
      <BandStage design={design} words={`I'M ${name.trim() || "Sam"}'S`} restart={false} />
      <div className="vs-order">
        <p className="vs-say">
          I’m <Pick label="Which band" value={design} onChange={setDesign} options={BANDS} />
          {selling && (
            <>
              {" "}in <Pick label="Size" value={size} onChange={setSize} options={Object.entries(SIZES)} />
            </>
          )}{" "}
          and I belong to{" "}
          <span className="vs-end">
            <input
              id={id}
              aria-label="Whose band it is"
              value={name}
              size={Math.max(3, name.length)}
              maxLength={12}
              autoComplete="off"
              spellCheck={false}
              onChange={(e) => setName(e.target.value)}
            />
            .
          </span>
        </p>
        <div className="vs-plain">
          {!selling && (
            <p>
              Nobody has made one of me yet, so there’s nothing to buy. The plan
              is ${STORE.prices.kid} for a kid’s band and ${STORE.prices.adult} for
              an adult’s. <a href="#signup">Tell me when you’re real</a>
            </p>
          )}
          <p>
            Change the name and it goes on the band. It stays on this page and
            isn’t sent to us. This is a computer render, and Sam is made up.
          </p>
        </div>
      </div>
    </section>
  );
}

function Pair({ who, design, other, setOther, answer, setAnswer }) {
  const yes = answer === "yes";
  return (
    <section className="vs-pair">
      <h2>{yes ? "Now there are two of us." : "Do you want one too?"}</h2>
      <div className="vs-two">
        <BandStage straight design={design} words={`I'M ${who}'S`} restart={false} />
        {yes && <BandStage straight design={other} words="I'M YOURS" className="vs-second" />}
      </div>
      <div className="vs-order">
        <div className="vs-answer" role="group" aria-label="Add a band for yourself">
          <button type="button" aria-pressed={yes} onClick={() => setAnswer("yes")}>
            Yes, me too
          </button>
          <button type="button" aria-pressed={answer === "no"} onClick={() => setAnswer("no")}>
            No, one is enough
          </button>
        </div>
        <div className="vs-plain">
          <p>
            Then {who} isn’t the only one at the table with a band. Yours holds
            your own name and who to call for you. It adds ${STORE.prices.adult}.
          </p>
          {yes && (
            <p className="vs-say vs-small">
              Mine is <Pick label="Your band" value={other} onChange={setOther} options={BANDS} />.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}

function ShedDay({ selling }) {
  const [pulled, setPulled] = useState(58);
  const [month, setMonth] = useState(3);
  const [day, setDay] = useState(14);
  const changeMonth = (v) => {
    setMonth(Number(v));
    setDay((d) => Math.min(d, daysIn(Number(v))));
  };
  return (
    <section className="vs-shed" id="shed-day">
      <h2>Once a year, I shed.</h2>
      <div className="vs-peel">
        <BandStage design="coral" words="MOM 555 0199" shed={pulled / 100} oldWords="MOM 555 0142" />
        <label>
          <span>Pull off the old skin</span>
          <input
            type="range"
            min={0}
            max={100}
            value={pulled}
            aria-valuetext={
              pulled > 95
                ? "The old skin is off. The band shows Mom’s new number."
                : `${pulled}% off. The old skin still shows Mom’s old number.`
            }
            onChange={(e) => setPulled(Number(e.target.value))}
          />
        </label>
      </div>
      <div className="vs-order">
        <div>
          <p className="vs-say">
            My Shed day is{" "}
            <Pick label="Month" value={month} onChange={changeMonth} options={MONTHS.map((m, i) => [i + 1, m])} />{" "}
            <span className="vs-end">
              <Pick
                label="Day"
                value={day}
                onChange={(v) => setDay(Number(v))}
                options={Array.from({ length: daysIn(month) }, (_, i) => [i + 1, i + 1])}
              />
              .
            </span>
          </p>
          <p className="vs-send">
            <a className="vs-go" href={icsHref(month, day)}>Put it on my calendar</a>
            <a href={googleHref(month, day)} target="_blank" rel="noreferrer">
              Use Google Calendar
            </a>
          </p>
        </div>
        <div className="vs-plain">
          <p>
            Mom gets a new number. A medicine changes. A band that still says the
            old thing sends a stranger to the wrong person, so pick one day a year
            to check it. A birthday is easy to remember.
          </p>
          <ul>
            {CHECKS.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
          <p>
            {selling
              ? "The reminder is free, and it works for any medical ID you already have."
              : "You don’t need me for this. The reminder is free and works today, for any medical ID you already have."}
          </p>
        </div>
      </div>
    </section>
  );
}

function Pay({ order, who }) {
  const open = isStoreOpen();
  const total = orderTotal(order);
  return (
    <section className="vs-pay" style={{ "--page": "#ffcb2e" }}>
      <h2>{order.length > 1 ? "That’s both of us." : "That’s me, then."}</h2>
      <div className="vs-order">
        <table>
          <caption className="sr-only">Your order</caption>
          <tbody>
            {order.map((b, i) => (
              <tr key={i}>
                <th scope="row">
                  {nameOf(b.design)}, {SIZES[b.size]}, for {i === 0 ? who : "you"}
                </th>
                <td>${STORE.prices[b.size]}</td>
              </tr>
            ))}
            <tr>
              <th scope="row">Total before shipping and tax{open ? "" : ", planned"}</th>
              <td>${total}</td>
            </tr>
          </tbody>
        </table>
        <div className="vs-plain">
          {open ? (
            <a className="vs-go" href={checkoutHref(order)}>Pay ${total}</a>
          ) : (
            <button type="button" className="vs-go" disabled>Pay ${total}</button>
          )}
          <p>
            {open
              ? `You pay on Stripe’s page, and we never see your card number. ${STORE.refundTerms} Write to ${STORE.refundEmail}.`
              : "This button isn’t connected. On the day the store opens it goes to Stripe’s payment page."}
          </p>
          <p>
            You don’t give us any medical details here. You put those on the band
            yourself once it arrives.
          </p>
        </div>
      </div>
    </section>
  );
}

export default function Store({ selling = showsSelling() }) {
  const [name, setName] = useState("Sam");
  const [design, setDesign] = useState("coral");
  const [size, setSize] = useState("kid");
  const [answer, setAnswer] = useState(null);
  const [other, setOther] = useState("boa");
  const who = name.trim() || "Sam";
  const order = [{ size, design }];
  if (answer === "yes") order.push({ size: "adult", design: other });

  return (
    <div className="vb vs">
      <Header />
      <main id="top">
        {selling && !isStoreOpen() && (
          <p className="vs-notice" role="note">
            Preview of opening day. The store is closed, and this page can’t take money.
          </p>
        )}
        <Counter {...{ selling, name, setName, design, setDesign, size, setSize }} />
        {selling && <Pair {...{ who, design, other, setOther, answer, setAnswer }} />}
        <ShedDay selling={selling} />
        {selling ? (
          <Pay order={order} who={who} />
        ) : (
          <SignUp design={design} species={nameOf(design)} source="store-page" />
        )}
      </main>
      <Footer />
    </div>
  );
}
