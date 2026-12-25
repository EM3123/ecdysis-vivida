// The picture sequences: which picture goes with which sentence. The pictures are
// computer renders from the same camera and light as the band renders, so they
// sit on the page the same way the band does.

const scene = (name, alt) => ({ src: `/images/scenes/${name}.webp`, alt });

const TAP = scene(
  "tap",
  "Computer render of a phone held so that its top edge is next to the circle on a coral band.",
);
const CARD = scene(
  "card",
  "Computer render of a phone beside the band. The screen says: Medical ID. Sam, age 7. Autistic. May not speak to you. Please keep your voice low. Below that is a button, Call Mom.",
);
const CALL = scene(
  "call",
  "Computer render of a phone beside the band. The screen shows a call to Mom that has been going for four seconds.",
);
const FORM = scene(
  "form",
  "Computer render of a phone with a form for Sam's band. Name: Sam, age 7. What to know: May not speak. Who to call: Mom. Below that is a button, Save to band.",
);
const STACK = scene(
  "stack",
  "Computer render of the five band designs in a stack: black, blue, coral, green and cream.",
);
const ALERT = scene(
  "alert",
  "Computer render of a phone with a message on it that says: Sam's band was scanned.",
);
const SCAN = scene(
  "scan",
  "Computer render of a phone with its camera open. On the screen is a close-up of the band with a square QR code on it.",
);

export const FOUND_STEPS = [
  { picture: TAP, text: "They hold their phone to Sam's band." },
  { picture: CARD, text: "The phone shows who Sam is and who to call." },
  { picture: CALL, text: "They call, and Sam's mom answers." },
];

export const CAREGIVER_STEPS = [
  {
    picture: FORM,
    text: "You write what the band says",
    detail:
      "Put in a name, what a helper should know, and who to call. It's saved on the band.",
  },
  {
    picture: STACK,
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
