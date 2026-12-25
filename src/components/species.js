// The snake designs. In Pitch 2.0 these stop being luxury drops and become the
// thing a kid picks for themselves, which is what gets the band onto the wrist
// and keeps it there. Colours are from the deck's palette, not the old
// snakeskin-and-gold system.
//
// This is the one list of designs. `color` and `texture` drive the drawn Band.
// `image` is the render, `shade` names its colour in words, `ring` is that
// colour as a swatch, and `accent` and `fill` are what a page sets as
// --color-accent and --color-accent-fill when the design is picked. `snake` is the
// text snake in that design: its body, its stripe and its second stripe.
export const SPECIES = [
  {
    key: "mamba",
    name: "Midnight Mamba",
    tag: "Design 1",
    color: "#1c1a3a",
    texture: "#c9c4e6",
    textureOpacity: 0.5,
    image: "/images/band-black.webp",
    shade: "black",
    accent: "#d4a854",
    fill: "#d4a854",
    snake: ["#7d8296", "#d4a854", "#b4b8c4"],
    ring: "#2b2b2e",
    note: "Black with a gold line. It goes with a school uniform.",
  },
  {
    key: "komodo",
    name: "Teal Komodo",
    tag: "Design 2",
    color: "#2bb5a0",
    texture: "#fffdf8",
    textureOpacity: 0.45,
    image: "/images/band-green.webp",
    shade: "green",
    accent: "#37c6b0",
    fill: "#37c6b0",
    snake: ["#37c6b0", "#d9c733", "#1f8f80"],
    ring: "#0f7a5c",
    note: "Green with a yellow line.",
  },
  {
    key: "boa",
    name: "Blue Boa",
    tag: "Design 3",
    color: "#4257f5",
    texture: "#fffdf8",
    textureOpacity: 0.42,
    image: "/images/band-cobalt.webp",
    shade: "deep blue",
    accent: "#8fa0ff",
    fill: "#8fa0ff",
    snake: ["#7488ff", "#ff5a5f", "#a9b6ff"],
    ring: "#21338c",
    note: "Deep blue with a red line.",
  },
  {
    key: "leucistic",
    name: "Sunlight Python",
    tag: "Design 4",
    color: "#fed468",
    texture: "#8a5f00",
    textureOpacity: 0.4,
    image: "/images/band-cream.webp",
    shade: "cream",
    accent: "#f0e4c4",
    fill: "#f0e4c4",
    snake: ["#f0e4c4", "#cca352", "#b9ad8f"],
    ring: "#e6dbc2",
    note: "Cream with a gold line. It's the lightest of the five.",
  },
  {
    key: "coral",
    name: "Coral Snake",
    tag: "Design 5",
    color: "#ff6a4d",
    texture: "#fffdf8",
    textureOpacity: 0.45,
    image: "/images/band-coral.webp",
    shade: "coral",
    accent: "#ff7a5c",
    fill: "#ff7a5c",
    snake: ["#ff7a5c", "#ffd257", "#f7f4ed"],
    ring: "#ed6b57",
    note: "Coral with a gold line. A real coral snake is this bright as a warning.",
  },
];

/** Alt text for a design's render, the same wherever the picture appears. */
export const renderAlt = (s) =>
  `Computer render of the Vivida band in ${s.name}: a slim ${s.shade} silicone band with fine scales, a line along it and a plain circle on top.`;
