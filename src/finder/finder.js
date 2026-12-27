// The page a chip opens. It is separate from the rest of the site, with no React
// and no 3D, because the person reading it may be on a weak signal and in a hurry.
import "@fontsource/dela-gothic-one/latin-400.css";
import "@fontsource-variable/familjen-grotesk";
import "./finder.css";
import { readCard } from "../lib/card.js";
import { drawCard } from "./drawCard.js";

const show = () => drawCard(document.getElementById("card"), readCard(window.location.hash), { page: true });
show();
// Another chip can open in the same tab, which only changes what follows the #.
window.addEventListener("hashchange", show);
