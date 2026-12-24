// Questions a caregiver asks before buying. Every answer stays inside what the
// deck and the v1 spec actually claim. Where a thing is still being tested, the
// answer says so in the first sentence rather than in a footnote.

import { isWaitlistLive } from "./waitlist.js";

export const FAQ = [
  {
    q: "What is the Vivida medical ID band?",
    a: "Vivida is a soft silicone medical ID band for people who cannot say who they are in an emergency, such as a nonverbal autistic child or an adult with dementia. A stranger holds a phone to it, or scans its QR code, and sees a name and a number to call.",
  },
  {
    q: "Who is it for?",
    a: "It's for anyone who may not be able to explain their condition in an emergency. That includes nonverbal autistic children, people with Down syndrome or dementia, and people with type 1 diabetes or severe allergies. We expect most buyers to be parents or caregivers.",
  },
  {
    q: "How much does it cost, and can I buy one now?",
    a: `${
      isWaitlistLive()
        ? "You can't buy one yet, but you can join the list for the first run."
        : "You can't buy one yet, and sign-ups for the first run aren't open yet."
    } The planned price is $29 for the kids' band and $39 for the adult band.`,
  },
  {
    q: "Can the wearer take it off?",
    a: "The closure is still being designed. We want a band that the wearer can't easily undo and that a caregiver can open with a pin. We haven't tested it on a wrist yet.",
  },
  {
    q: "Who makes Vivida?",
    a: "Vivida is being built by a first-year student at Carnegie Mellon University, with support from the university's Swartz Center for Entrepreneurship.",
  },
  {
    q: "Does a helper need an app?",
    a: "No. They hold a phone with NFC near the circle on the band and the card opens. If the phone can't read the tag, they can scan the QR code on the band with its camera. We're still testing the tap on different phones.",
  },
  {
    q: "Does the band need charging or a phone signal?",
    a: "No. There's no battery in the band, because the phone that reads it powers the tag. It also works with no signal.",
  },
  {
    q: "Where is the information stored?",
    a: "It's stored on the band. You choose what goes on it, and a helper can read it without an account or a signal. The band has no GPS, so it can't show where someone is.",
  },
  {
    q: "How much can it hold?",
    a: "It holds a few short lines with a name, what a helper should know, and a number to call. The card preview shows whether your details fit before anything is written.",
  },
  {
    q: "What if the information changes?",
    a: "The band can be rewritten. How a caregiver does that is still being designed.",
  },
  {
    q: "Is it a medical device?",
    a: "No, it's an ID. It doesn't diagnose, treat or monitor anything, and it has no FDA clearance. We'll go through a regulatory review before we sell anything.",
  },
  {
    q: "Is it comfortable for sensitive skin?",
    a: "It's soft silicone with no metal. A wear test with ten people over one to two weeks is planned, and we'll publish the results whether they're good or bad.",
  },
  {
    q: "Is there a subscription?",
    a: "The band works without one. A paid alert that tells you when the band is scanned is planned, free for the first year and then $24 a year. It hasn't been tested yet.",
  },
];
