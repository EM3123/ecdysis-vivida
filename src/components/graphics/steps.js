// The picture sequences: which picture goes with which sentence. The people are
// real engravings from the 1870s and 80s with our band added (see the README).
// The band stays in full colour, so it is the first thing you see.

const cover = (name, moves, alt) => ({ name, moves, alt });

const FOUND = cover(
  "found",
  ["turn", "left", "right"],
  "A man kneels and holds out a hand to a child who is alone. The child wears a coral band.",
);
const TAP = cover(
  "tap",
  ["turn", "left", "side"],
  "A hand holds a phone just above a wrist that has the coral band on it.",
);
const CARD = cover(
  "card",
  ["turn", "up"],
  "A phone. The screen says: Sam, 7. Autistic. May not speak. Keep your voice low. Below that is a button, Call Mom.",
);
const CALL = cover(
  "call",
  ["turn", "up", "pop"],
  "A woman seen from behind, with a phone to her ear.",
);
const SET_UP = cover(
  "setup",
  ["turn", "up"],
  "Two parents lean over a desk while one of them writes.",
);
const WEAR = cover(
  "wear",
  ["turn", "left"],
  "A child in a hat, seen from the side, with the coral band on one wrist.",
);
const ALERT = cover(
  "alert",
  ["turn", "side"],
  "A phone with a message on it that says: Sam's band was scanned.",
);
const SCAN = cover(
  "scan",
  ["turn", "up"],
  "A phone with its camera open. On the screen is a close-up of the band with a square QR code on it.",
);

export const FOUND_STEPS = [
  { picture: FOUND, color: "cobalt", text: "Someone finds Sam alone" },
  { picture: TAP, color: "butter", text: "They hold a phone to Sam's band" },
  { picture: CARD, color: "pink", text: "It shows who Sam is and who to call" },
  { picture: CALL, color: "sky", text: "They call, and Sam's mom answers" },
];

export const CAREGIVER_STEPS = [
  {
    picture: SET_UP,
    color: "mint",
    text: "You write what the band says",
    detail:
      "Put in a name, what a helper should know, and who to call. It's saved on the band.",
  },
  {
    picture: WEAR,
    color: "butter",
    text: "They wear it",
    detail:
      "The band is soft silicone in a design the wearer picked. It's meant to be worn all day.",
  },
  {
    picture: SCAN,
    color: "sky",
    text: "A helper reads it",
    detail:
      "They hold a phone near the band or scan its QR code, and the card opens without an app.",
  },
  {
    picture: ALERT,
    color: "cobalt",
    text: "You get an alert (planned)",
    detail:
      "This would be an optional paid extra that tells you when the band is scanned. It still has to be tested.",
  },
];

export const READ_WAYS = [
  {
    picture: TAP,
    color: "butter",
    text: "Tap: hold the phone near the circle",
    detail: "We're still testing this on different phones.",
  },
  {
    picture: SCAN,
    color: "sky",
    text: "Scan: point the camera at the QR code",
    detail: "This is the backup if the tap doesn't work on that phone.",
  },
];
