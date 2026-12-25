// three.js is only fetched when a scene is about to be needed.
const FONTS = [
  '400 40px "Dela Gothic One"',
  '800 40px "Martian Mono"',
  '600 20px "Familjen Grotesk Variable"',
];

export const loadScene = () =>
  Promise.all([
    import("./scene.js"),
    ...FONTS.map((f) => document.fonts.load(f).catch(() => null)),
  ]).then(([m]) => m.createScene);
