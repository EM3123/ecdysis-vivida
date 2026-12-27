import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { normalizeCard, readCard, sameCard, showPhone } from "../lib/card.js";
import { canUseNfc, nfcProblem, readLink, wipe, writeLink } from "../lib/nfc.js";
import Qr from "./Qr.jsx";

// Getting the card onto the chip. An Android phone can do it from this page. An
// iPhone can't, because Safari has no way to write a chip, so it goes through an
// app. A computer hands the card to a phone with a QR code. Paper needs no chip:
// the same card, printed, with a code any phone camera can read.

const DEVICES = [
  ["android", "Android phone"],
  ["iphone", "iPhone"],
  ["computer", "Computer"],
  ["paper", "Paper, no chip"],
];

function thisDevice() {
  const ua = navigator.userAgent;
  if (/Android/i.test(ua)) return "android";
  if (/iPhone|iPad|iPod/i.test(ua)) return "iphone";
  return "computer";
}

// What this device is and can do never changes while the page is open. The page
// is also drawn ahead of time, where there is no device, so that answer is given too.
const never = () => () => {};
const useDevice = () => useSyncExternalStore(never, thisDevice, () => "android");
const useCanWrite = () => useSyncExternalStore(never, () => canUseNfc(), () => true);

const SAYS = {
  writing: "Hold the chip flat against the back of your phone, near the top or the middle.",
  checking: "It’s written. Lift the phone away, then hold it to the chip again so I can check.",
  right: "Checked. The chip says exactly what you typed.",
  changed: "You’ve changed the card since then. Write it again to put the new one on the chip.",
  wrong: "The chip doesn’t match what you typed. Write it again.",
  reading: "Hold the chip against the back of your phone.",
  loaded: "That’s what was on the chip. It’s in the boxes above now.",
  empty: "There’s no Vivida card on that chip.",
  wiping: "Hold the chip against the back of your phone to empty it.",
  wiped: "The chip is empty.",
};
const WAITING = ["writing", "checking", "reading", "wiping"];

function Android({ link, card, ready, onRead }) {
  const [state, setState] = useState("idle");
  const [problem, setProblem] = useState("");
  const able = useCanWrite();
  const [written, setWritten] = useState(""); // the link that went on the chip
  const stop = useRef(null);
  useEffect(() => () => stop.current?.abort(), []);

  const run = async (job) => {
    stop.current?.abort();
    const mine = new AbortController();
    stop.current = mine;
    setProblem("");
    try {
      await job(mine.signal);
    } catch (e) {
      if (mine.signal.aborted) return;
      setState("idle");
      setProblem(nfcProblem(e));
    }
  };
  const write = () =>
    run(async (signal) => {
      setState("writing");
      setWritten(link);
      await writeLink(link, { signal });
      setState("checking");
      setState(sameCard(readCard(await readLink({ signal })), card) ? "right" : "wrong");
    });
  const read = () =>
    run(async (signal) => {
      setState("reading");
      const found = readCard(await readLink({ signal }));
      if (found) onRead(found);
      setState(found ? "loaded" : "empty");
    });
  const clear = () =>
    run(async (signal) => {
      setState("wiping");
      await wipe({ signal });
      setState("wiped");
    });
  const cancel = () => {
    stop.current?.abort();
    setState("idle");
  };

  if (!able)
    return (
      <p>
        Open this page in Chrome on an Android phone with NFC, and the button to
        write the chip will be here. This browser can’t do it.
      </p>
    );
  const waiting = WAITING.includes(state);
  const says = state === "right" && written !== link ? "changed" : state;
  return (
    <>
      <p>This replaces whatever is on the chip now. Chrome will ask if it may use NFC.</p>
      {waiting ? (
        <button type="button" className="vs-go" onClick={cancel}>
          {state === "checking" ? "Skip the check" : "Stop"}
        </button>
      ) : (
        <button type="button" className="vs-go" onClick={write} disabled={!ready}>
          Write it on the chip
        </button>
      )}
      <p className={`vw-said${problem ? " vw-bad" : ""}`} role="status">
        {problem || SAYS[says] || ""}
      </p>
      {!waiting && (
        <p className="vw-also">
          <button type="button" onClick={read}>See what’s on a chip</button>
          <button type="button" onClick={clear}>Empty a chip</button>
        </p>
      )}
    </>
  );
}

function CopyLink({ link, ready }) {
  const [state, setState] = useState("idle");
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link);
      setState("copied");
    } catch {
      setState("failed");
    }
  };
  return (
    <>
      <button type="button" className="vs-go" onClick={copy} disabled={!ready}>
        {state === "copied" ? "Copied" : "Copy the link"}
      </button>
      {state === "failed" && <input className="vw-link" aria-label="The link to copy" readOnly value={link} onFocus={(e) => e.target.select()} />}
      <span className="sr-only" role="status">{state === "copied" ? "The link is copied." : ""}</span>
    </>
  );
}

function IPhone({ link, ready }) {
  return (
    <>
      <p>
        Apple doesn’t let a web page write a chip, so this takes a free app
        called{" "}
        <a href="https://apps.apple.com/us/app/nfc-tools/id1252962749" target="_blank" rel="noreferrer">
          NFC Tools
        </a>
        . We didn’t make it.
      </p>
      <ol>
        <li>
          Copy your card’s link. <CopyLink key={link} link={link} ready={ready} />
        </li>
        <li>In NFC Tools, press Write, then Add a record, then the one for a URL.</li>
        <li>Paste the link. If the box already says https://, make sure it isn’t there twice.</li>
        <li>Press OK, then Write, and hold the top of the iPhone to the chip.</li>
        <li>Close the app and hold the phone to the chip again. Your card should open.</li>
      </ol>
    </>
  );
}

function Computer({ link, ready }) {
  return (
    <>
      <p>
        A computer can’t write the chip, but it can pass the card to your phone.
        Point the phone’s camera at this and open the link. At the bottom of the
        card, press “Change what it says” and carry on from there.
      </p>
      {ready && <Qr link={link} label="QR code that opens this card on a phone" />}
    </>
  );
}

function Paper({ link, card, ready }) {
  const c = normalizeCard(card);
  return (
    <>
      <p>
        No chip yet? Print the card, cut it out, and put it in a pocket, a
        backpack or a phone case. The name and number are there to read, and a
        phone’s camera opens the rest.
      </p>
      {ready && (
        <>
          <button type="button" className="vs-go" onClick={() => window.print()}>Print it</button>
          <div className="vw-paper">
            <div>
              <b>I’m {c.name}.</b>
              <span>If I need help, please call {c.contact}</span>
              <b>{showPhone(c.phone)}</b>
            </div>
            <figure>
              <Qr link={link} label="QR code that opens the rest of this card" />
              <figcaption>More about me</figcaption>
            </figure>
          </div>
          <p>Paper can’t be changed. When something on it changes, print a new one.</p>
        </>
      )}
    </>
  );
}

export default function WriteChip({ link, card, problems, fits, onRead }) {
  const own = useDevice();
  const [picked, setDevice] = useState(null);
  const device = picked ?? own;
  const missing = Object.values(problems);
  const ready = missing.length === 0 && fits;
  const Way = { android: Android, iphone: IPhone, computer: Computer, paper: Paper }[device];
  return (
    <section className="vw-put" id="put">
      <h2>Now put it in me.</h2>
      <div className="vw-ways">
        <fieldset>
          <legend>I’m using</legend>
          {DEVICES.map(([key, name]) => (
            <label key={key}>
              <input type="radio" name="device" value={key} checked={device === key} onChange={() => setDevice(key)} />
              <span>{name}</span>
            </label>
          ))}
        </fieldset>
        <div className="vw-way">
          {!ready && (
            <ul className="vw-missing">
              {missing.map((m) => (
                <li key={m}>{m}</li>
              ))}
              {!fits && <li>Shorten something. It’s too long for the chip.</li>}
            </ul>
          )}
          <Way {...{ link, card, ready, onRead }} />
        </div>
      </div>
    </section>
  );
}
