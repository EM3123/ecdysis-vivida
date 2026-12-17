// Questions a caregiver asks before buying. Every answer stays inside what the
// deck and the v1 spec actually claim. Where a thing is still being tested, the
// answer says so in the first sentence rather than in a footnote.

export const FAQ = [
  {
    q: "Does a stranger need an app?",
    a: "No. A phone reads the band with its built-in NFC reader when you hold it near, or with the camera on the QR code printed inside. Tapping is still being validated across phones, which is why the QR code is there as the fallback.",
  },
  {
    q: "Does it need a battery, a signal or a charge?",
    a: "No. The tag draws its power from the phone that reads it. It works in a basement with no signal and after your own phone has died, because the information is on the band.",
  },
  {
    q: "Where is the information stored?",
    a: "On the band itself. Nothing is sent to a server and there is no account to sign into. We cannot see where the band is, and there is no location to track.",
  },
  {
    q: "How much can it hold?",
    a: "About 500 bytes, which is a few short paragraphs. The card preview shows exactly how much a set of details uses, and whether it fits, before anything is written.",
  },
  {
    q: "What if the information changes?",
    a: "The band can be rewritten. The exact flow for a caregiver to update it is still being designed, and we will not describe it as finished until it is.",
  },
  {
    q: "Is it a medical device?",
    a: "No. It stores what the caregiver writes on it. It does not diagnose, treat, monitor or transmit anything, and it makes no FDA clearance claim. Formal regulatory review comes before any commercial release.",
  },
  {
    q: "Is it comfortable for sensitive skin?",
    a: "The band is soft silicone with no metal, which is the design answer to the reason people take identification off. A wear test with ten participants over seven to fourteen days is planned, and its results will be published either way.",
  },
  {
    q: "Is there a subscription?",
    a: "No. The band works without one. An optional alert that tells the caregiver when the band is scanned is planned: free for the first year, then $24 a year or $2.99 a month. It is still to be tested.",
  },
];
