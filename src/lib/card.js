// The emergency card: what a caregiver enters, what the tag stores, and what a
// finder sees. Pure functions, so the rules are tested.
//
// Limits here are DRAFTS. The v1 schema belongs to the clinical-data lead; these
// numbers are a starting point so the byte budget is visible while that schema
// is argued over. Change them in one place (CARD_LIMITS) and every check moves.

export const CARD_FIELDS = [
  {
    key: "name",
    label: "Name",
    required: true,
    max: 40,
    hint: "First name is enough.",
  },
  {
    key: "dob",
    label: "Date of birth",
    required: false,
    max: 10,
    hint: "YYYY-MM-DD",
  },
  {
    key: "conditions",
    label: "Conditions",
    required: false,
    max: 80,
    hint: "Autism, epilepsy, dementia, Type 1 diabetes.",
  },
  {
    key: "allergies",
    label: "Allergies",
    required: false,
    max: 80,
    hint: "Peanuts, latex, penicillin.",
  },
  {
    key: "medications",
    label: "Medications",
    required: false,
    max: 80,
    hint: "Name and dose only.",
  },
  {
    key: "contact",
    label: "Who to call",
    required: true,
    max: 60,
    hint: "Name and relationship.",
  },
  {
    key: "phone",
    label: "Phone",
    required: true,
    max: 20,
    hint: "Digits, spaces and + only.",
  },
  {
    key: "notes",
    label: "Notes",
    required: false,
    max: 120,
    hint: "What helps a stranger stay calm with them.",
  },
];

export const CARD_LIMITS = Object.fromEntries(
  CARD_FIELDS.map((f) => [f.key, f.max]),
);

const PHONE = /^[+0-9 ()-]{7,20}$/;
const DOB = /^\d{4}-\d{2}-\d{2}$/;

/** An empty card, with every field present so the form is always controlled. */
export function emptyCard() {
  return Object.fromEntries(CARD_FIELDS.map((f) => [f.key, ""]));
}

/** Trim and clamp every field to its limit. Never grows a value. */
export function normalizeCard(card) {
  const out = emptyCard();
  for (const f of CARD_FIELDS) {
    const raw = typeof card[f.key] === "string" ? card[f.key] : "";
    out[f.key] = raw.replace(/\s+/g, " ").trim().slice(0, f.max);
  }
  return out;
}

/**
 * Everything wrong with a card, in order of the form. An empty array means the
 * card can be written. Warnings are returned separately from blockers.
 */
export function validateCard(card) {
  const c = normalizeCard(card);
  const blockers = [];
  const warnings = [];

  for (const f of CARD_FIELDS) {
    if (f.required && c[f.key] === "") {
      blockers.push({ key: f.key, message: `${f.label} is required.` });
    }
  }
  if (c.phone !== "" && !PHONE.test(c.phone)) {
    blockers.push({
      key: "phone",
      message: "Phone should be 7 to 20 digits, spaces, + or brackets.",
    });
  }
  if (c.dob !== "" && !DOB.test(c.dob)) {
    blockers.push({
      key: "dob",
      message: "Date of birth should be YYYY-MM-DD.",
    });
  }
  if (c.conditions === "" && c.allergies === "" && c.medications === "") {
    warnings.push({
      key: "medical",
      message:
        "No conditions, allergies or medications. A finder will have less to act on.",
    });
  }
  if (c.notes.length > 100) {
    warnings.push({
      key: "notes",
      message: "Long notes are harder to read at a glance on a phone.",
    });
  }
  return { ok: blockers.length === 0, blockers, warnings };
}

/**
 * The text written to the tag. Line-oriented and labelled, so a finder reads it
 * the same way whatever the phone's language settings. Empty fields are dropped
 * rather than written as blanks, which saves bytes.
 */
export function cardText(card) {
  const c = normalizeCard(card);
  const lines = ["VIVIDA 1"];
  const labels = {
    name: "NAME",
    dob: "DOB",
    conditions: "CONDITIONS",
    allergies: "ALLERGIES",
    medications: "MEDICATIONS",
    contact: "CONTACT",
    phone: "PHONE",
    notes: "NOTES",
  };
  for (const f of CARD_FIELDS) {
    if (c[f.key] !== "") lines.push(`${labels[f.key]}: ${c[f.key]}`);
  }
  return lines.join("\n");
}

/** The finder's view: the same content, grouped as a phone would show it. */
export function finderView(card) {
  const c = normalizeCard(card);
  const groups = [
    {
      title: "Who this is",
      rows: [
        ["Name", c.name],
        ["Born", c.dob],
      ],
    },
    {
      title: "Medical",
      rows: [
        ["Conditions", c.conditions],
        ["Allergies", c.allergies],
        ["Medications", c.medications],
      ],
    },
    {
      title: "Call",
      rows: [
        ["Contact", c.contact],
        ["Phone", c.phone],
      ],
    },
    { title: "Notes", rows: [["Notes", c.notes]] },
  ];
  return groups
    .map((g) => ({ ...g, rows: g.rows.filter(([, v]) => v !== "") }))
    .filter((g) => g.rows.length > 0);
}
