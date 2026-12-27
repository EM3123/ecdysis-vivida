import { CARD_PATH } from "../lib/card.js";
import { linkReport } from "../lib/ndef.js";
import { markAt } from "../home/skin.js";
import "./chip.css";

// Everything in the chip, one character per byte: the address, then the words,
// then empty space, which keeps the snake's pattern. A few bytes go to the
// wrapping the phone needs, and those are drawn as empty.

const COLS = 31; // 31 x 16 = 496

export default function ChipMemory({ link }) {
  const { bytes, capacity, fits } = linkReport(link);
  const shown = link.replace("https://", "");
  const cut = shown.indexOf(CARD_PATH + "#") + CARD_PATH.length + 1;
  const room = Math.max(0, capacity - shown.length);
  const empty = Array.from({ length: room }, (_, i) => {
    const at = shown.length + i;
    return markAt(at % COLS, Math.floor(at / COLS) % 9 - 4);
  }).join("");
  return (
    <figure className="vm">
      <div className="vm-grid" aria-hidden="true">
        <span className="vm-address">{shown.slice(0, cut)}</span>
        <b>{shown.slice(cut)}</b>
        <span className="vm-empty">{empty}</span>
      </div>
      <figcaption role="status">
        {fits
          ? `${bytes} of the chip’s ${capacity} bytes used. There’s room for ${capacity - bytes} more.`
          : `That’s ${bytes - capacity} bytes too many for the chip. Shorten something.`}
      </figcaption>
    </figure>
  );
}
