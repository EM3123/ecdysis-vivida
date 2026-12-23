import { useState } from "react";
import Button from "../ui/Button.jsx";
import { Body, Label } from "../ui/Type.jsx";

// What happens after a family gets an ID, as one ruled row of five stages. The
// button swaps the steel ID for the soft band, so the two can be compared stage
// by stage. The stages are numbered because they happen in this order.

const STEEL_STAGES = [
  { title: "Diagnosis", body: "The child can't say who they are." },
  {
    title: "ID bought",
    body: "The family buys engraved steel on a woven strap.",
  },
  {
    title: "It irritates",
    body: "The seam and the edge bother the child's skin.",
  },
  { title: "Taken off", body: "The ID comes off and isn't put back on." },
  { title: "Not worn", body: "The ID is at home when the child wanders." },
];

const SOFT_STAGES = [
  { title: "Diagnosis", body: "The child can't say who they are." },
  { title: "Band chosen", body: "The child picks the design." },
  { title: "Soft on skin", body: "The band is silicone with no metal." },
  { title: "Kept on", body: "We hope the child wears it all day." },
  {
    title: "Worn",
    body: "If the child wanders, a helper can read the band with a phone.",
  },
];

export default function ParadoxDiagram() {
  const [soft, setSoft] = useState(false);
  const stages = soft ? SOFT_STAGES : STEEL_STAGES;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Label>
          {soft ? "With a soft band they choose" : "With an engraved steel ID"}
        </Label>
        <Button
          variant="secondary"
          size="sm"
          onClick={() => setSoft((v) => !v)}
        >
          {soft ? "Show the steel ID" : "Show the soft band"}
        </Button>
      </div>

      <ol className="grid gap-y-6 md:grid-cols-5 md:gap-x-6">
        {stages.map((stage, i) => (
          <li key={stage.title} className="spec-row space-y-1">
            <span
              aria-hidden="true"
              className="block font-mono text-label text-muted"
            >
              {i + 1}
            </span>
            <h3 className="text-base font-medium">{stage.title}</h3>
            <Body size="sm">{stage.body}</Body>
          </li>
        ))}
      </ol>

      <Body size="sm" tone="muted" className="max-w-prose">
        {soft
          ? "This is what we hope will happen. We haven't tested the band on a wrist yet."
          : "The family has paid for an ID, but the child isn't wearing it."}
      </Body>
    </div>
  );
}
