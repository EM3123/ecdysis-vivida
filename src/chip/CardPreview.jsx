import { useEffect, useRef } from "react";
import { drawCard } from "../finder/drawCard.js";
import { readCard } from "../lib/card.js";
import "../finder/finder.css";

/** The card exactly as a chip would show it: drawn from the link, by the same code. */
export default function CardPreview({ link }) {
  const box = useRef(null);
  useEffect(() => drawCard(box.current, readCard(link)), [link]);
  return <div ref={box} className="vc vw-card" />;
}
