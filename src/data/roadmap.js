// The roadmap, in the order the deck states it. Each item carries its status as
// the deck states it: done, in progress, or next. Nothing here is a promise the
// deck does not make, and dates are left out until the team commits to them.

export const ROADMAP_STATUS = {
  done: { label: "Done", tone: "teal" },
  progress: { label: "In progress", tone: "gold" },
  next: { label: "Next", tone: "ash" },
};

export const ROADMAP = [
  {
    stage: "01",
    title: "Test the mold and the NFC read",
    summary:
      "We need one printed band that holds, then a stable silicone mold, and film of the NFC tag being read on current phones.",
    items: [
      { label: "3D model of the band, and a design for a two-part mold", status: "done" },
      { label: "NFC read-test rig built", status: "done" },
      { label: "First flexible print", status: "next" },
      { label: "First silicone pour", status: "next" },
      {
        label: "NFC read filmed on current iPhone and Android",
        status: "progress",
      },
    ],
  },
  {
    stage: "02",
    title: "Pilot with the people who would use it",
    summary:
      "This stage covers interviews, a wear test with ten kids once an ethics review clears it, feedback from responders, and refundable deposits from people we don't know.",
    items: [
      { label: "30+ student interviews", status: "done" },
      { label: "175 health and caregiver groups contacted, 29 replied (outreach closed Dec 17)", status: "done" },
      { label: "Caregiver survey closed Dec 18, results in review", status: "progress" },
      { label: "Supplier quote requests being finalized", status: "progress" },
      { label: "$10 refundable pre-orders", status: "next" },
      { label: "One clinic give-one pilot", status: "next" },
    ],
  },
  {
    stage: "03",
    title: "Launch the give-one model",
    summary:
      "We use two supplier quotes to work out our margin, then sell the first run through the storefront.",
    items: [
      { label: "Two landed-cost supplier quotes back", status: "next" },
      { label: "First production run", status: "next" },
      {
        label: "Clinic channel at diagnosis, starting in Pittsburgh",
        status: "next",
      },
    ],
  },
];

/** Counts for a stage or the whole roadmap. */
export function roadmapProgress(stages = ROADMAP) {
  const all = stages.flatMap((s) => s.items);
  const done = all.filter((i) => i.status === "done").length;
  return {
    total: all.length,
    done,
    percent: all.length ? Math.round((done / all.length) * 100) : 0,
  };
}
