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
    name: "pop-butter",
    value: "#ffd25e",
    group: "Accent",
    use: "Colour block behind a cutout",
    on: "#14122c",
  },
  {
    name: "pop-pink",
    value: "#f7bccb",
    group: "Accent",
    use: "Colour block behind a cutout",
    on: "#14122c",
  },
  {
    name: "pop-sky",
    value: "#a8d4f4",
    group: "Accent",
    use: "Colour block behind a cutout",
    on: "#14122c",
  },
  {
    name: "pop-mint",
    value: "#bfe5cd",
    group: "Accent",
    use: "Colour block behind a cutout",
    on: "#14122c",
  },
  {
    name: "pop-cobalt",
    value: "#1c2a9c",
    group: "Accent",
    use: "Colour block behind a cutout",
    on: "#fef7ee",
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
    value: "Schibsted Grotesk",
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

/**
 * Semantic roles: what a colour is for. Each one points at a palette token, and
 * tests/semantic-tokens.test.mjs checks that the stylesheet resolves it to the
 * same palette value. `bg` is the surface the role is set on, so the contrast
 * check is run on the pair the reader actually sees.
 */
export const SEMANTIC_TOKENS = [
  { name: "canvas", ref: "bone-50", kind: "fill", use: "Page background" },
  {
    name: "panel",
    ref: "bone-100",
    kind: "fill",
    use: "Alternate section background",
  },
  {
    name: "well",
    ref: "bone-200",
    kind: "fill",
    use: "Inset wells, hover fills",
  },
  {
    name: "night",
    ref: "ink-800",
    kind: "fill",
    use: "Dark section and primary button",
  },
  {
    name: "night-deep",
    ref: "ink-900",
    kind: "fill",
    use: "Deepest dark surface",
  },
  {
    name: "body",
    ref: "ink-700",
    bg: "canvas",
    kind: "text",
    use: "Body text",
  },
  {
    name: "strong",
    ref: "ink-900",
    bg: "canvas",
    kind: "text",
    use: "Headlines and emphasis",
  },
  {
    name: "muted",
    ref: "ash-600",
    bg: "canvas",
    kind: "text",
    use: "Secondary text and captions",
  },
  {
    name: "on-night",
    ref: "bone-100",
    bg: "night",
    kind: "text",
    use: "Text on dark surfaces",
  },
  {
    name: "on-night-muted",
    ref: "ash-400",
    bg: "night",
    kind: "text",
    use: "Secondary text on dark surfaces",
  },
  {
    name: "accent",
    ref: "coral-700",
    bg: "canvas",
    kind: "text",
    use: "Accent text on paper",
  },
  {
    name: "accent-fill",
    ref: "coral",
    kind: "fill",
    use: "Accent fill, behind dark text",
  },
  {
    name: "mark",
    ref: "gold-800",
    bg: "canvas",
    kind: "text",
    use: "Labels and marks on paper",
  },
  {
    name: "mark-on-night",
    ref: "gold-600",
    bg: "night",
    kind: "text",
    use: "Labels and marks on dark",
  },
  {
    name: "highlight-fill",
    ref: "amber-soft",
    kind: "fill",
    use: "Highlight fill",
  },
  { name: "rule", ref: "bone-200", kind: "fill", use: "Hairline dividers" },
  {
    name: "rule-strong",
    ref: "ash-500",
    kind: "ui",
    bg: "canvas",
    use: "Control borders",
  },
  {
    name: "focus",
    ref: "gold-800",
    kind: "ui",
    bg: "canvas",
    use: "Focus ring",
  },
  {
    name: "ok",
    ref: "teal-700",
    bg: "canvas",
    kind: "text",
    use: "Success text",
  },
  {
    name: "alert",
    ref: "coral-700",
    bg: "canvas",
    kind: "text",
    use: "Warning text",
  },
];

/** The scales that are not colour: type, radius, depth and motion. */
export const SCALE_TOKENS = {
  display: [
    "text-display-xl",
    "text-display-l",
    "text-display-m",
    "text-display-s",
  ],
  label: ["text-label", "tracking-label"],
  radius: ["radius-control", "radius-chip", "radius-field", "radius-card"],
  shadow: ["shadow-card", "shadow-lift"],
  ease: ["ease-standard", "ease-exit"],
  container: ["container-page", "container-reading"],
};
