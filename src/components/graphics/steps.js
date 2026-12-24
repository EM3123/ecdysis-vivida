// The picture sequences: which cutout goes with which sentence. The cutouts are
// real engravings from the 1870s and 80s with our band added (see the README).

const scene = (name, alt) => ({ src: `/images/cutouts/${name}.webp`, alt });

const FOUND = scene(
  "found",
  "Paper cutout. A man kneels and holds out a hand to a child who is alone. A strip of newsprint says: What's your name? The child wears a coral band.",
);
const TAP = scene(
  "tap",
  "Paper cutout. A hand holds a phone just above a wrist that has the coral band on it.",
);
const CARD = scene(
  "card",
  "Paper cutout of a phone. The screen says: Sam, 7. Autistic. May not speak. Below that is a button, Call Mom.",
);
const CALL = scene(
  "call",
  "Paper cutout. A woman holds a phone up to her ear. A strip of newsprint says: I'm on my way.",
);
const SET_UP = scene(
  "setup",
  "Paper cutout. Two parents lean over a desk while one of them writes.",
);
const WEAR = scene(
  "wear",
  "Paper cutout of an arm and hand with the coral band around the wrist.",
);
const ALERT = scene(
  "alert",
  "Paper cutout of a phone. Two strips of newsprint on the screen say: Sam's band was scanned.",
);
const SCAN = scene(
  "scan",
  "Paper cutout of a phone with its camera open. On the screen is the band on a wrist, with a square QR code on it.",
);

export const FOUND_STEPS = [
  {
    picture: FOUND,
    text: "Someone finds Sam alone. Sam can't tell them a name.",
  },
  { picture: TAP, text: "They hold their phone to Sam's band." },
  { picture: CARD, text: "The phone shows who Sam is and who to call." },
  { picture: CALL, text: "They call, and Sam's mom answers." },
];

export const CAREGIVER_STEPS = [
  {
    picture: SET_UP,
    text: "You write what the band says",
    detail:
      "Put in a name, what a helper should know, and who to call. It's saved on the band.",
  },
  {
    picture: WEAR,
    text: "They wear it",
    detail:
      "The band is soft silicone in a design the wearer picked. It's meant to be worn all day.",
  },
  {
    picture: TAP,
    text: "A helper reads it",
    detail:
      "They hold a phone near the band or scan its QR code, and the card opens without an app.",
  },
  {
    picture: ALERT,
    text: "You get an alert (planned)",
    detail:
      "This would be an optional paid extra that tells you when the band is scanned. It still has to be tested.",
  },
];

export const READ_WAYS = [
  {
    picture: TAP,
    text: "Tap: hold the phone near the circle",
    detail: "We're still testing this on different phones.",
  },
  {
    picture: SCAN,
    text: "Scan: point the camera at the QR code",
    detail: "This is the backup if the tap doesn't work on that phone.",
  },
];
