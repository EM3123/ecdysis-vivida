// The design tokens, described for people. The values must match the @theme
// block in src/index.css, and tests/tokens.test.mjs fails if they drift, so this
// page can never show a colour the site does not use.
//
// `use` says what a token is for. The contrast page checks each colour against
// the surface it is most often set on, so a token that is fine as a fill but
// fails as text is caught here rather than in review.

export const COLOR_TOKENS = [
  {
    name: "bone-50",
    value: "#fffdf8",
    group: "Paper",
    use: "Page background, cards",
    on: "#fffdf8",
  },
  {
    name: "bone-100",
    value: "#fef7ee",
    group: "Paper",
    use: "Section background",
    on: "#fef7ee",
  },
  {
    name: "bone-200",
    value: "#f2e7d8",
    group: "Paper",
    use: "Hairline borders, dividers",
    on: "#fef7ee",
  },

  {
    name: "ink-900",
    value: "#14122c",
    group: "Ink",
    use: "Headlines",
    on: "#fef7ee",
  },
  {
    name: "ink-800",
    value: "#1c1a3a",
    group: "Ink",
    use: "Dark surfaces, primary buttons",
    on: "#fef7ee",
  },
  {
    name: "ink-700",
    value: "#2a2652",
    group: "Ink",
    use: "Strong body copy",
    on: "#fef7ee",
  },
  {
    name: "ink-600",
    value: "#3a3566",
    group: "Ink",
    use: "Body copy",
    on: "#fef7ee",
  },

  {
    name: "ash-600",
    value: "#57527a",
    group: "Secondary",
    use: "Secondary text, captions",
    on: "#fef7ee",
  },
  {
    name: "ash-500",
    value: "#6f6a93",
    group: "Secondary",
    use: "Display text only (3:1)",
    on: "#fef7ee",
  },
  {
    name: "ash-400",
    value: "#c9c4e6",
    group: "Secondary",
    use: "Dark surfaces only",
    on: "#1c1a3a",
  },

  {
    name: "gold-600",
    value: "#ffc940",
    group: "Accent",
    use: "Accent on ink",
    on: "#1c1a3a",
  },
  {
    name: "gold-800",
    value: "#8a5f00",
    group: "Accent",
    use: "Accent text on cream",
    on: "#fef7ee",
  },

  {
    name: "coral",
    value: "#ff6a4d",
    group: "Accent",
    use: "Snakes, markers, fills",
    on: "#fef7ee",
  },
  {
    name: "coral-700",
    value: "#c23a22",
    group: "Accent",
    use: "Coral text and icons on cream",
    on: "#fef7ee",
  },

  {
    name: "teal",
    value: "#2bb5a0",
    group: "Accent",
    use: "Success fills, the teal design",
    on: "#fef7ee",
  },
  {
    name: "teal-700",
    value: "#1a7d6e",
    group: "Accent",
    use: "Success text on cream",
    on: "#fef7ee",
  },

  {
    name: "amber-soft",
    value: "#fed468",
    group: "Accent",
    use: "Highlight fills",
    on: "#1c1a3a",
  },

  {
    name: "mamba",
    value: "#1c1a3a",
    group: "Designs",
    use: "Midnight Mamba band",
    on: "#fef7ee",
  },
  {
    name: "komodo",
    value: "#2bb5a0",
    group: "Designs",
    use: "Teal Komodo band",
    on: "#fef7ee",
  },
  {
    name: "boa",
    value: "#4257f5",
    group: "Designs",
    use: "Blue Boa band",
    on: "#fef7ee",
  },
  {
    name: "leucistic",
    value: "#fed468",
    group: "Designs",
    use: "Sunlight Python band",
    on: "#fef7ee",
  },
  {
    name: "coralsnake",
    value: "#ff6a4d",
    group: "Designs",
    use: "Coral Snake band",
    on: "#fef7ee",
  },
];

export const TYPE_TOKENS = [
  {
    name: "font-serif",
    value: "Fredoka",
    use: "Headlines, the voice of the page",
  },
  { name: "font-sans", value: "Inter", use: "Body copy, labels, controls" },
];

export const MOTION_TOKENS = [
  {
    name: "reveal",
    value: "0.34s",
    use: "Section reveal, the only scroll motion",
  },
  { name: "step", value: "7 Hz", use: "Background snake movement" },
  { name: "molt", value: "14 fps", use: "Skin molt wave" },
];

/**
 * The contrast a token must reach for the way it is used. Body text needs 4.5:1,
 * display or large text needs 3:1, and a fill is not held to a text threshold at
 * all (null), because it is judged as a graphic instead.
 */
export function requiredRatio(token) {
  const use = token.use.toLowerCase();
  if (/display|large/.test(use)) return 3;
  if (/text|copy|headline|caption/.test(use)) return 4.5;
  return null;
}
