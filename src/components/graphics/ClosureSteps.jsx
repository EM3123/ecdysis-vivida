// The closure in three renders from one camera: open, shut, and with the pin in.

const STEPS = [
  {
    src: "/images/closure-open.webp",
    alt: "Computer render of the band open, with a gap between its wide head and its narrow tail.",
    text: "Open, the band goes around the wrist.",
  },
  {
    src: "/images/closure-shut.webp",
    alt: "Computer render of the band closed, with the tail tucked under the head.",
    text: "The tail tucks under the head.",
  },
  {
    src: "/images/closure-pin.webp",
    alt: "Computer render of the closed band with a small pin on a ring pushed into the hole in its head.",
    text: "To open it, a caregiver pushes a pin into the small hole.",
  },
];

export default function ClosureSteps() {
  return (
    <ol className="grid list-none gap-x-8 gap-y-8 sm:grid-cols-3">
      {STEPS.map((s) => (
        <li key={s.src} className="space-y-3">
          <img
            src={s.src}
            alt={s.alt}
            width={800}
            height={528}
            loading="lazy"
            decoding="async"
            className="block h-auto w-full"
          />
          <p className="leading-snug font-medium text-strong">{s.text}</p>
        </li>
      ))}
    </ol>
  );
}
