import { useEffect, useRef, useState } from "react";
import { useInView, useReducedMotion } from "framer-motion";
import { RotateCcw, Zap } from "lucide-react";
import Button from "../ui/Button.jsx";
import { Label } from "../ui/Type.jsx";

const NODE_W = 148;
const GAP = 35;
const NODE_Y = 74;
const NODE_H = 92;
const MID_Y = NODE_Y + NODE_H / 2;
const LEFT = 10;
const PULSE_DUR = "2.2s";

const cx = (i) => LEFT + i * (NODE_W + GAP) + NODE_W / 2;
const FIRST = cx(0);
const SECOND = cx(1);
const LAST = cx(4);

// The closed cycle. The pulse runs the row, drops, and comes back to stage two,
// because the purchase is never the failure point.
const RETURN_ARC = `M ${LAST} ${NODE_Y + NODE_H + 8} C ${LAST} 250, ${SECOND} 250, ${SECOND} ${NODE_Y + NODE_H + 12}`;
const LOOP_PATH = `M ${FIRST} ${MID_Y} L ${LAST} ${MID_Y} L ${LAST} ${NODE_Y + NODE_H + 8} C ${LAST} 250, ${SECOND} 250, ${SECOND} ${MID_Y}`;
const OPEN_PATH = `M ${FIRST} ${MID_Y} L ${LAST} ${MID_Y}`;

const LOOP_STAGES = [
  { title: "Diagnosis", a: "a child who cannot", b: "say who they are" },
  { title: "ID bought", a: "engraved steel", b: "on a woven strap" },
  { title: "It irritates", a: "the seam and the edge", b: "bother their skin" },
  { title: "Taken off", a: "and not", b: "put back on" },
  { title: "Not worn", a: "when they wander,", b: "the ID is at home" },
];

const OPEN_STAGES = [
  { title: "Diagnosis", a: "a child who cannot", b: "say who they are" },
  { title: "Band chosen", a: "they pick the", b: "design themselves" },
  { title: "Soft on skin", a: "silicone, no metal,", b: "nothing to catch" },
  { title: "Kept on", a: "all day, because", b: "they picked it" },
  { title: "Worn", a: "if they wander,", b: "a phone can read it" },
];

export default function ParadoxDiagram() {
  const [open, setOpen] = useState(false);
  const reduced = useReducedMotion();
  const svgRef = useRef(null);
  const pulseRef = useRef(null);
  const inView = useInView(svgRef, { once: true, amount: 0.4 });

  useEffect(() => {
    if (!inView || reduced) return;
    if (document.documentElement.dataset.motion === "off") return;
    pulseRef.current
      ?.querySelectorAll("animate, animateMotion")
      .forEach((el) => el.beginElement?.());
  }, [open, inView, reduced]);

  const stages = open ? OPEN_STAGES : LOOP_STAGES;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Label>
          {open ? "With a soft band they choose" : "With an engraved steel ID"}
        </Label>
        <Button
          variant="secondary"
          size="sm"
          icon={open ? RotateCcw : Zap}
          onClick={() => setOpen((v) => !v)}
          aria-pressed={open}
        >
          {open ? "Show the steel ID" : "Show the soft band"}
        </Button>
      </div>

      <svg
        ref={svgRef}
        viewBox="0 0 900 300"
        className="h-auto w-full"
        role="img"
        aria-label={
          open
            ? "Five stages showing what we hope happens with a soft band. After a diagnosis, the child picks the design. The band is soft silicone with no metal, so it is kept on, and a phone can read it if they wander."
            : "Five stages. After a diagnosis, the family buys an engraved steel ID. It irritates the child's skin, so it is taken off and not put back on, and they are not wearing it when they wander. An arrow leads from the last stage back to buying an ID."
        }
      >
        <defs>
          <marker
            id="pd-arrow"
            viewBox="0 0 10 10"
            refX="9"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 0 L 10 5 L 0 10 z" fill="#57527a" />
          </marker>
          <marker
            id="pd-arrow-gold"
            viewBox="0 0 10 10"
            refX="9"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 0 L 10 5 L 0 10 z" fill="#ff6a4d" />
          </marker>
          <radialGradient id="pd-pulse">
            <stop offset="0%" stopColor="#ff6a4d" stopOpacity="1" />
            <stop offset="100%" stopColor="#ff6a4d" stopOpacity="0" />
          </radialGradient>
          <path id="pd-loop-path" d={LOOP_PATH} />
          <path id="pd-open-path" d={OPEN_PATH} />
        </defs>

        {/* Where the intervention enters */}
        <text
          x={cx(2)}
          y="26"
          textAnchor="middle"
          className="fill-coral-700 font-sans"
          fontSize="11"
        >
          What we change
        </text>
        <text
          x={cx(2)}
          y="44"
          textAnchor="middle"
          className="fill-coral-700/75 font-sans"
          fontSize="10.5"
        >
          {open ? "soft silicone with no metal" : "soft, and chosen by the wearer"}
        </text>
        <line
          x1={cx(2)}
          y1="52"
          x2={cx(2)}
          y2={NODE_Y - 6}
          stroke="#ff6a4d"
          strokeWidth="1.25"
          markerEnd="url(#pd-arrow-gold)"
        />

        {stages.map((stage, i) => {
          const x = LEFT + i * (NODE_W + GAP);
          const lit = open ? i >= 2 : i === 2;
          return (
            <g key={stage.title}>
              <rect
                x={x}
                y={NODE_Y}
                width={NODE_W}
                height={NODE_H}
                rx="4"
                fill={lit ? "#fff1ed" : "#ffffff"}
                stroke={lit ? "#ff6a4d" : "#f2e7d8"}
                strokeWidth="1"
              />
              <text
                x={x + 14}
                y={NODE_Y + 24}
                className="fill-ash-600 font-sans"
                fontSize="9.5"
              >
                {String(i + 1).padStart(2, "0")}
              </text>
              <text
                x={x + 14}
                y={NODE_Y + 47}
                className="fill-ink-900 font-sans"
                fontSize="14"
                fontWeight="600"
              >
                {stage.title}
              </text>
              <text
                x={x + 14}
                y={NODE_Y + 66}
                className="fill-ash-600 font-sans"
                fontSize="10.5"
              >
                {stage.a}
              </text>
              <text
                x={x + 14}
                y={NODE_Y + 80}
                className="fill-ash-600 font-sans"
                fontSize="10.5"
              >
                {stage.b}
              </text>

              {i < stages.length - 1 && (
                <line
                  x1={x + NODE_W + 7}
                  y1={MID_Y}
                  x2={x + NODE_W + GAP - 7}
                  y2={MID_Y}
                  stroke={open && i >= 1 ? "#ff6a4d" : "#57527a"}
                  strokeWidth="1.25"
                  markerEnd={`url(#pd-arrow${open && i >= 1 ? "-gold" : ""})`}
                />
              )}
            </g>
          );
        })}

        {/* The closing arc exists only while the loop is closed. */}
        {!open && (
          <path
            d={RETURN_ARC}
            fill="none"
            stroke="#57527a"
            strokeWidth="1.25"
            strokeDasharray="4 4"
            markerEnd="url(#pd-arrow)"
          />
        )}

        {/* The travelling pulse. It runs the path once when the diagram comes
            into view and once after each toggle. The effect above starts it, and
            leaves it hidden when motion is off. */}
        <circle
          key={open ? "open" : "loop"}
          ref={pulseRef}
          r="9"
          fill="url(#pd-pulse)"
          opacity="0"
        >
          <animate
            attributeName="opacity"
            values="1;1;0"
            keyTimes="0;0.9;1"
            dur={PULSE_DUR}
            begin="indefinite"
          />
          <animateMotion dur={PULSE_DUR} begin="indefinite" rotate="auto">
            <mpath href={open ? "#pd-open-path" : "#pd-loop-path"} />
          </animateMotion>
        </circle>

        <text
          x="450"
          y="272"
          textAnchor="middle"
          className="fill-ash-600 font-sans"
          fontSize="11"
        >
          {open
            ? "This is what we hope will happen. We haven't tested the band on a wrist yet."
            : "The family has paid for an ID, but the child isn't wearing it."}
        </text>
      </svg>
    </div>
  );
}
