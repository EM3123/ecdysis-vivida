import Cover, { CoverRow } from "./Cover.jsx";

// A row of covers, each with one sentence over its picture. Four go two by two
// on a phone, so the order still reads left to right.

export default function PictureSteps({ steps, ordered = true }) {
  return (
    <CoverRow as={ordered ? "ol" : "ul"} cols={steps.length}>
      {steps.map(({ picture, color, text, detail }) => (
        <Cover key={text} as="li" color={color} title={text} detail={detail}>
          <img
            src={picture.src}
            alt={picture.alt}
            width={900}
            height={900}
            loading="lazy"
            decoding="async"
            className="block h-auto w-full"
          />
        </Cover>
      ))}
    </CoverRow>
  );
}
