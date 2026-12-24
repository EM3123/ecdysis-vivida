// The picture sequences: which scene goes with which sentence.

import {
  AlertScene,
  CallScene,
  CardScene,
  FoundScene,
  ScanScene,
  SetUpScene,
  TapScene,
  WearScene,
} from "./scenes.jsx";

export const FOUND_STEPS = [
  {
    scene: FoundScene,
    text: "Someone finds Sam alone. Sam can't tell them a name.",
  },
  { scene: TapScene, text: "They hold their phone to Sam's band." },
  { scene: CardScene, text: "The phone shows who Sam is and who to call." },
  { scene: CallScene, text: "They call, and Sam's mom answers." },
];

export const CAREGIVER_STEPS = [
  {
    scene: SetUpScene,
    text: "You write what the band says",
    detail:
      "Put in a name, what a helper should know, and who to call. It's saved on the band.",
  },
  {
    scene: WearScene,
    text: "They wear it",
    detail:
      "The band is soft silicone in a design the wearer picked. It's meant to be worn all day.",
  },
  {
    scene: TapScene,
    text: "A helper reads it",
    detail:
      "They hold a phone near the band or scan its QR code, and the card opens without an app.",
  },
  {
    scene: AlertScene,
    text: "You get an alert (planned)",
    detail:
      "This would be an optional paid extra that tells you when the band is scanned. It still has to be tested.",
  },
];

export const READ_WAYS = [
  {
    scene: TapScene,
    text: "Tap: hold the phone near the circle",
    detail: "We're still testing this on different phones.",
  },
  {
    scene: ScanScene,
    text: "Scan: point the camera at the QR code",
    detail: "This is the backup if the tap doesn't work on that phone.",
  },
];
