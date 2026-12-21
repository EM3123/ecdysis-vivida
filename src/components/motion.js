// The motion vocabulary.
//
// Scroll-reveal was removed from prose and lists in favour of nothing at all.
// Thomas & Johnston's principles and Tversky's congruence test both say the
// same thing: motion earns its place when its structure matches the concept's
// structure. A paragraph arriving has no structure to match — it was moving
// because the library made it easy, which is the textbook bad reason. Fading
// and sliding every block on scroll is also the first item on the motion-slop
// list, and it is what made text appear to trail the scroll earlier.
//
// What still moves, and why:
//   DotGrid          dots arrive one at a time because the unit is a person
//   PresentBiasChart bars grow because the cost accumulates
//   RunwayChart      the line draws because it is time passing
//   ParadoxDiagram   the pulse runs the path once, on view and on toggle
//   AsciiSkin        the field molts because ecdysis is shedding a skin
//   Band             one focal entrance on the hero
//   Tab panel        feedback that a selection changed
//
// These variants are kept as identities so existing call sites stay valid and
// a future motion decision has one place to live. Nothing below animates.

export const VIEWPORT = { once: true, amount: 0 };

const EASE = [0.22, 1, 0.36, 1];

/** Static. See the note above. */
export const reveal = {
  hidden: { opacity: 1, y: 0 },
  show: { opacity: 1, y: 0, transition: { duration: 0 } },
};

/** Static. See the note above. */
export const revealSlow = reveal;

/** Static. See the note above. */
export const item = {
  hidden: { opacity: 1, y: 0 },
  show: { opacity: 1, y: 0, transition: { duration: 0 } },
};

/** Kept so list call sites stay valid; stagger of a static item is a no-op. */
export const stagger = () => ({
  hidden: {},
  show: { transition: { staggerChildren: 0, delayChildren: 0 } },
});

/**
 * A rule drawing itself in, once, on the hero. This one survives: a line being
 * drawn is congruent with a line appearing, and it fires a single time.
 */
export const draw = {
  hidden: { opacity: 0, scaleX: 0 },
  show: {
    opacity: 1,
    scaleX: 1,
    transition: { duration: 0.3, ease: EASE },
  },
};
