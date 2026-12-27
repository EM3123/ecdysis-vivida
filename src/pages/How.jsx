import { Link } from "react-router-dom";
import CardPreview from "../chip/CardPreview.jsx";
import ChipMemory from "../chip/ChipMemory.jsx";
import Footer from "../components/Footer.jsx";
import Header from "../components/Header.jsx";
import BandStage from "../home/BandStage.jsx";
import { CARD_PATH, cardHash, cardLink } from "../lib/card.js";
import "../home/home.css";
import "./store.css";
import "./write.css";
import "./how.css";

// How the chip works, in the order it happens, and where it fails. The card and
// the memory shown here are made by the code that makes the real ones.

// Sam is made up, and the number is one of the 555 numbers kept for fiction.
const SAM = {
  name: "Sam",
  contact: "Mom",
  phone: "412 555 0142",
  notes: "Hears you, won’t answer. Likes trains.",
  allergies: "Penicillin",
  born: "2020",
};

const FAILS = [
  ["There’s no signal", "The card is in the chip, but the page that lays it out is on the internet. With no signal, a phone can’t open it. That’s one reason to have a name and number you can read by eye as well."],
  ["The iPhone is old", "An iPhone XS, XR or anything newer reads me by itself. Older ones need an app. Most Android phones can read me if NFC is on."],
  ["The iPhone is locked, or busy", "It asks to be unlocked first. It won’t read me while the camera or Wallet is open, or in airplane mode."],
  ["Nobody knows to try", "A stranger has to think of holding a phone to me. How the band asks for that is still being designed."],
];

const READERS = [
  ["Anyone who holds a phone to me can read the card.", "That’s the point of it. It also means you should only write what you’d tell a stranger who’s trying to help. A phone has to be almost touching me, so nobody can read me from across a room."],
  ["Vivida can’t.", "The card sits after the # in the link, and browsers don’t send that part to a website. So we never get it, and there’s no account and no list of who wears what."],
  ["The phone that read me remembers.", "The link stays in that phone’s browser history, like any other page. We can’t take it back out."],
  ["Someone could write over me.", "A chip that you can change is a chip that anyone holding it can change. That’s why it’s worth checking what I say now and then."],
];

export default function How() {
  const link = cardLink(SAM);
  return (
    <div className="vb vw vx">
      <Header />
      <main id="top">
        <section className="vb-pick vx-top">
          <h1>There’s a chip in me. It holds one link.</h1>
          <BandStage words="HOLD A PHONE TO ME" />
          <div className="vx-lead">
            <p>
              The chip is smaller than a dime and has no battery. When a
              phone comes close, the phone powers it for a moment and the chip
              hands over a web link. The phone opens the link, and there’s the
              card: a name, what helps, and who to call.
            </p>
            <p>
              The band isn’t made yet. This is how the chip in it is meant to
              work, and you can already <Link to="/write">write one yourself</Link>.
            </p>
          </div>
        </section>

        <section className="vw-see vx-inside">
          <h2>This is everything I know about Sam.</h2>
          <div className="vw-inside">
            <ChipMemory link={link} />
            <p>
              The yellow part is what Sam’s mom typed. The part before it is the
              address of the page that lays it out. The rest of me is empty.
            </p>
            <p>
              Sam is made up. <a href={`${CARD_PATH}#${cardHash(SAM)}`}>Open Sam’s card the way a phone would</a>
            </p>
          </div>
          <CardPreview link={link} />
        </section>

        <section className="vx-who">
          <h2>Who can read me</h2>
          <dl>
            {READERS.map(([say, fact]) => (
              <div key={say}>
                <dt>{say}</dt>
                <dd>{fact}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="vx-fails">
          <h2>When I won’t work</h2>
          <dl>
            {FAILS.map(([when, why]) => (
              <div key={when}>
                <dt>{when}</dt>
                <dd>{why}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="vw-put vx-start">
          <h2>What should yours say?</h2>
          <div className="vb-read">
            <p>
              Type it, see what a stranger would see, and put it on a chip. An
              Android phone writes it straight from the page. An iPhone needs a
              free app. You can change it whenever you like.
            </p>
            <Link className="vs-go" to="/write">Write a chip</Link>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
