import { Body, Display } from "../ui/Type.jsx";

// What happens after a family gets an ID, told twice: once with the engraved
// steel one, and once with the soft band we hope does better. They sit side by
// side so the two can be compared.

export default function ParadoxDiagram() {
  return (
    <div className="grid gap-x-14 gap-y-10 md:grid-cols-2">
      <div className="space-y-3">
        <Display as="h3" size="m">
          With an engraved steel ID
        </Display>
        <Body>
          We think it often goes like this. A child who can&rsquo;t say who they
          are gets a diagnosis, and the family buys an engraved steel plate on a
          woven strap. The seam and the edge bother the child&rsquo;s skin, so
          the ID comes off and isn&rsquo;t put back on. When the child wanders,
          it&rsquo;s at home.
        </Body>
      </div>
      <div className="space-y-3">
        <Display as="h3" size="m">
          With a soft band they choose
        </Display>
        <Body>
          The child picks the design, and the band is silicone with no metal
          plate. We hope that means they wear it all day, so a helper can read it with a
          phone if they wander. We haven&rsquo;t tested the band on a wrist yet.
        </Body>
      </div>
    </div>
  );
}
