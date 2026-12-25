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
    value: "#f7f4ed",
    group: "Paper",
    use: "Headlines",
    on: "#0f1117",
  },
  {
    name: "bone-100",
    value: "#eceae2",
    group: "Paper",
    use: "Text on the footer",
    on: "#0f1117",
  },
  {
    name: "bone-200",
    value: "#d6d4cc",
    group: "Paper",
    use: "Body copy",
    on: "#0f1117",
  },

  {
    name: "ink-900",
    value: "#0f1117",
    group: "Ink",
    use: "Page background",
    on: "#0f1117",
  },
  {
    name: "ink-800",
    value: "#171a23",
    group: "Ink",
    use: "Raised section background",
    on: "#0f1117",
  },
  {
    name: "ink-700",
    value: "#232734",
    group: "Ink",
    use: "Inset wells, hover fills",
    on: "#0f1117",
  },
  {
    name: "ink-600",
    value: "#343a4b",
    group: "Ink",
    use: "Hairline dividers",
    on: "#0f1117",
  },

  {
    name: "ash-600",
    value: "#666c7d",
    group: "Secondary",
    use: "Resting marks",
    on: "#0f1117",
  },
  {
    name: "ash-500",
    value: "#868c9d",
    group: "Secondary",
    use: "Display text only (3:1)",
    on: "#0f1117",
  },
  {
    name: "ash-400",
    value: "#b4b8c4",
    group: "Secondary",
    use: "Secondary text, captions",
    on: "#0f1117",
  },

  {
    name: "gold-600",
    value: "#ffc940",
    group: "Accent",
    use: "Accent text, buttons",
    on: "#0f1117",
  },
  {
    name: "gold-800",
    value: "#d9a32a",
    group: "Accent",
    use: "Pressed accent fill",
    on: "#0f1117",
  },

  {
    name: "coral",
    value: "#ff7a5c",
    group: "Accent",
    use: "Warning text",
    on: "#0f1117",
  },
  {
    name: "coral-700",
    value: "#ff9a82",
    group: "Accent",
    use: "Light coral fill",
    on: "#0f1117",
  },

  {
    name: "teal",
    value: "#37c6b0",
    group: "Accent",
    use: "Success text",
    on: "#0f1117",
  },
  {
    name: "teal-700",
    value: "#5fd8c5",
    group: "Accent",
    use: "Light teal fill",
    on: "#0f1117",
  },

  {
    name: "amber-soft",
    value: "#fed468",
    group: "Accent",
    use: "Highlight fills",
    on: "#0f1117",
  },

  {
    name: "mamba",
    value: "#d4a854",
    group: "Designs",
    use: "Midnight Mamba snake",
    on: "#0f1117",
  },
  {
    name: "komodo",
    value: "#37c6b0",
    group: "Designs",
    use: "Teal Komodo snake",
    on: "#0f1117",
  },
  {
    name: "boa",
    value: "#8fa0ff",
    group: "Designs",
    use: "Blue Boa snake",
    on: "#0f1117",
  },
  {
    name: "leucistic",
    value: "#f0e4c4",
    group: "Designs",
    use: "Sunlight Python snake",
    on: "#0f1117",
  },
  {
    name: "coralsnake",
    value: "#ff7a5c",
    group: "Designs",
    use: "Coral Snake snake",
    on: "#0f1117",
  },
];

export const TYPE_TOKENS = [
  {
    name: "font-serif",
    value: "Atkinson Hyperlegible Next Variable",
    use: "Headlines, set bold and tight",
  },
  {
    name: "font-sans",
    value: "Atkinson Hyperlegible Next Variable",
    use: "Body copy, labels, controls",
  },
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
  { name: "canvas", ref: "ink-900", kind: "fill", use: "Page background" },
  {
    name: "panel",
    ref: "ink-800",
    kind: "fill",
    use: "Alternate section background",
  },
  {
    name: "well",
    ref: "ink-700",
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
    ref: "bone-200",
    bg: "canvas",
    kind: "text",
    use: "Body text",
  },
  {
    name: "strong",
    ref: "bone-50",
    bg: "canvas",
    kind: "text",
    use: "Headlines and emphasis",
  },
  {
    name: "muted",
    ref: "ash-400",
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
    ref: "gold-600",
    bg: "canvas",
    kind: "text",
    use: "Accent text on the page",
  },
  {
    name: "accent-fill",
    ref: "gold-600",
    kind: "fill",
    use: "Accent fill, behind dark text",
  },
  {
    name: "mark",
    ref: "gold-600",
    bg: "canvas",
    kind: "text",
    use: "Labels and marks on the page",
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
  { name: "rule", ref: "ink-600", kind: "fill", use: "Hairline dividers" },
  {
    name: "rule-strong",
    ref: "ash-500",
    kind: "ui",
    bg: "canvas",
    use: "Control borders",
  },
  {
    name: "focus",
    ref: "gold-600",
    kind: "ui",
    bg: "canvas",
    use: "Focus ring",
  },
  {
    name: "ok",
    ref: "teal",
    bg: "canvas",
    kind: "text",
    use: "Success text",
  },
  {
    name: "alert",
    ref: "coral",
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
