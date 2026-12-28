// Questions a caregiver asks before buying. Every answer stays inside what the
// deck and the v1 spec actually claim. Where a thing is still being tested, the
// answer says so in the first sentence rather than in a footnote.

import { isWaitlistLive } from "./waitlist.js";

export const FAQ = [
  {
    q: "What is the Vivida medical ID band?",
    a: "It's a soft silicone wristband for people who may not be able to say who they are, such as a nonverbal autistic child or an adult with dementia. A helper holds a phone to it, or scans its QR code, and sees a name and a number to call.",
  },
  {
    q: "Who is it for?",
    a: "Anyone who might not be able to explain their condition in an emergency. That includes nonverbal autistic kids, people with Down syndrome or dementia, and people with type 1 diabetes or severe allergies. We expect parents and caregivers to buy most of them.",
  },
  {
    q: "How much does it cost, and can I buy one now?",
    a: `${
      isWaitlistLive()
        ? "You can't buy one yet, but you can leave your email and we'll write when you can."
        : "You can't buy one yet, and sign-ups aren't open yet."
    } We plan to charge $29 for the kids' band and $39 for the adult band.`,
  },
  {
    q: "Can the wearer take it off?",
    a: "The lock is still being designed. We want a band that's hard for the wearer to undo and that a caregiver can open with a pin. Nobody has worn one yet.",
  },
  {
    q: "Who makes Vivida?",
    a: "A first-year student at Carnegie Mellon University, with support from the university's Swartz Center for Entrepreneurship.",
  },
  {
    q: "Does a helper need an app?",
    a: "No. They hold a phone near the circle and the card opens. If their phone can't read the tag, they scan the QR code with its camera. We haven't tested the tap on a real band yet.",
  },
  {
    q: "Does the band need charging?",
    a: "No. There's no battery. The phone that reads the band powers the tag.",
  },
  {
    q: "What information goes on it?",
    a: "Whatever you choose to write. There's room for a few short lines with a name, what a helper should know, and a number to call. Anyone who holds a phone to it can read them. The band has no GPS, so it can't show where someone is.",
  },
  {
    q: "What if the information changes?",
    a: "The chip can be rewritten from the Write a chip page, using an Android phone, or an iPhone with a free app. That page is still being tested. The store page has a free yearly reminder to check that what it says is still true.",
  },
  {
    q: "Is it a medical device?",
    a: "No, it's an ID. It doesn't diagnose, treat or monitor anything, and it has no FDA clearance. We'll go through a regulatory review before we sell any.",
  },
  {
    q: "Is it comfortable for sensitive skin?",
    a: "We don't know yet, because nobody has worn one. It's designed in soft silicone with no buckle or metal plate, and the only metal is the thin antenna in the chip. We plan a test with ten kids: a week in the band they picked and a week in a plain one. It won't start until a therapist, a clinician and an ethics review have cleared it. We'll publish the results whether they're good or bad.",
  },
  {
    q: "Is there a subscription?",
    a: "The band works without one. A paid alert that tells you when the band is scanned is planned. It would be free for the first year and then $24 a year, and it hasn't been built yet. Today the card never reaches us. A band with the alert would have to tell us each time it's scanned, so it would be less private than one without.",
  },
];
