import Cover, { CoverRow } from "./Cover.jsx";

// The closure in three renders from one camera: open, shut, and with the pin in.

const STEPS = [
  {
    src: "/images/covers/closure-open.webp",
    color: "butter",
    alt: "Computer render of the band open, with a gap between its wide head and its narrow tail.",
    text: "Open, the band goes around the wrist.",
  },
  {
    src: "/images/covers/closure-shut.webp",
    color: "mint",
    alt: "Computer render of the band closed, with the tail tucked under the head.",
    text: "The tail tucks under the head.",
  },
  {
    src: "/images/covers/closure-pin.webp",
    color: "sky",
    alt: "Computer render of the closed band with a small pin on a ring pushed into the hole in its head.",
    text: "To open it, a caregiver pushes a pin into the small hole.",
  },
];

export default function ClosureSteps() {
  return (
    <CoverRow as="ol" cols={3}>
      {STEPS.map((s) => (
        <Cover key={s.src} as="li" color={s.color} title={s.text}>
          <img
            src={s.src}
            alt={s.alt}
            width={900}
            height={640}
            loading="lazy"
            decoding="async"
            data-move="up"
            className="mx-auto block h-auto w-full max-w-lg"
          />
        </Cover>
      ))}
    </CoverRow>
  );
}
