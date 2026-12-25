// The five bands: how each one is coloured, the page it is shown on, and who it
// is. A band never sits on its own colour. `says` is written in its scales, so
// it has to use characters in skin.js.
//
// `desk` is the signup's ground, where it differs from the page.
// `key` matches src/components/species.js, which holds the names.

export const DESIGNS = {
  coral: {
    body: "#f0452f", ink: "#6a0f1c", line: "#ffcf33", shadow: "#a3123f",
    page: "#f9b4c6", desk: "#ffcb2e", says: "PICK ME! PICK ME!",
    who: "Coral wants to come with you. Coral has wanted to come with you this whole time.",
  },
  boa: {
    body: "#2238b8", ink: "#0a0f47", line: "#ff5a45", shadow: "#8a5200",
    page: "#ffcb2e", says: "YES, I KNOW.",
    who: "Boa has seen a mirror and agrees with it.",
  },
  komodo: {
    body: "#0b7a59", ink: "#03301f", line: "#ffd23f", shadow: "#4b2a7a",
    page: "#cdb6f2", says: "I'M NOT A SNAKE",
    who: "Komodo is a lizard. The others haven’t brought it up.",
  },
  leucistic: {
    body: "#efe2c4", ink: "#5f3d10", mark: "#b99a62", line: "#e0a21c", shadow: "#5c0f0a",
    page: "#f2573d", darkLetters: true, says: ". . .",
    who: "Python doesn’t talk. Python is listening, though.",
  },
  mamba: {
    body: "#25222b", ink: "#000000", mark: "#8d8799", line: "#ffc533", shadow: "#1b4a6b",
    page: "#9fd3f2", says: "FINE.",
    who: "Mamba goes with everything and won’t discuss it.",
  },
};

// The order they stand in.
export const LINEUP = ["coral", "boa", "komodo", "leucistic", "mamba"];
