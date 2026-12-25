import { useRef, useState } from "react";
import { motion } from "framer-motion";
import { Phone, RotateCcw } from "lucide-react";
import DataStream from "./DataStream.jsx";
import Button from "../ui/Button.jsx";
import { Body } from "../ui/Type.jsx";

// The one thing the band does, as something the visitor does themselves: bring
// a phone to it and the card opens. The motion is the concept. A phone moving
// toward the band is what a stranger does in a car park, so the page lets the
// reader be that stranger for a second.
//
// The phone can be dragged with a pointer, and the button does the same thing
// for anyone on a keyboard or a screen reader. Nothing is read from a real tag
// here: the card shown is an example, and it says so.

const READ_DISTANCE = 120; // px between centres that counts as a tap
const NEAR_DISTANCE = 165; // px at which the circle answers, before the card opens

const EXAMPLE = {
  name: "Sam, age 7",
  lines: ["Autistic. May not speak to you.", "Please keep your voice low."],
  contact: "Call Mom",
};

function centre(el) {
  const r = el.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
}

export default function TapDemo({ species }) {
  const stageRef = useRef(null);
  const bandRef = useRef(null);
  const phoneRef = useRef(null);
  const [read, setRead] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [near, setNear] = useState(false);

  const check = () => {
    if (!bandRef.current || !phoneRef.current) return;
    const a = centre(bandRef.current);
    const b = centre(phoneRef.current);
    const gap = Math.hypot(a.x - b.x, a.y - b.y);
    if (gap < NEAR_DISTANCE) setNear(true);
    if (gap < READ_DISTANCE) setRead(true);
  };

  return (
    <div className="grid items-center gap-8 md:grid-cols-[1fr_1.1fr]">
      <div
        ref={stageRef}
        data-ascii-avoid
        className="relative mx-auto flex h-80 w-full max-w-md items-center justify-between gap-4"
      >
        <div ref={bandRef} className="relative w-40 shrink-0 sm:w-56">
          <img
            src={species.image}
            alt={`The ${species.name} band.`}
            width={960}
            height={600}
            loading="lazy"
            className="block h-auto w-full"
          />
          {/* Where to aim. It goes once the card is open. */}
          {!read && (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-[81%] left-[53%] size-9 -translate-1/2 rounded-full border-3 border-accent-fill sm:size-11"
            />
          )}
          {/* One ring round the circle on the band, once, as the phone comes
              near. It sits 53% across and 81% down in every render. */}
          {(near || read) && (
            <span
              aria-hidden="true"
              className="tap-pulse pointer-events-none absolute top-[81%] left-[53%] -mt-5 -ml-5 size-10 rounded-full border-2 border-accent-fill"
            />
          )}
        </div>

        {/* The screen's radius is the phone's radius less its 1px border and
            0.5rem padding, so the two curves share a centre. */}
        <motion.div
          ref={phoneRef}
          drag
          dragConstraints={stageRef}
          dragSnapToOrigin
          dragElastic={0.05}
          onDragStart={() => setDragging(true)}
          onDrag={check}
          onDragEnd={() => {
            check();
            setDragging(false);
            setNear(false);
          }}
          whileDrag={{ scale: 1.04 }}
          className="relative z-10 w-36 shrink-0 cursor-grab touch-none rounded-[1.6rem] border border-night bg-night p-2 active:cursor-grabbing sm:w-40"
          aria-hidden="true"
        >
          <div className="flex h-60 flex-col justify-between rounded-[calc(1.6rem-1px-0.5rem)] bg-canvas p-3 text-left">
            {read ? (
              <>
                <div className="space-y-2">
                  <p className="text-xs text-muted">Medical ID</p>
                  <p className="text-base font-medium leading-tight text-strong">
                    {EXAMPLE.name}
                  </p>
                  {EXAMPLE.lines.map((l) => (
                    <p key={l} className="text-xs leading-snug text-body">
                      {l}
                    </p>
                  ))}
                </div>
                <p className="btn btn-sm bg-night text-on-night">
                  <Phone aria-hidden="true" />
                  <span>{EXAMPLE.contact}</span>
                </p>
              </>
            ) : (
              <p className="m-auto text-center text-sm leading-snug text-body">
                {dragging
                  ? "Closer…"
                  : "Drag this phone to the ring on the band"}
              </p>
            )}
          </div>
        </motion.div>
        <DataStream from={bandRef} to={phoneRef} play={read} />
      </div>

      <div className="space-y-5">
        <Body tone="body" className="max-w-prose">
          Drag the phone to the band to see what a helper would see. They
          don&rsquo;t need to install an app or make an account.
        </Body>
        <p aria-live="polite" className="min-h-6 text-sm text-strong">
          {read
            ? `The phone shows: ${EXAMPLE.name}. ${EXAMPLE.lines.join(" ")} ${EXAMPLE.contact}.`
            : ""}
        </p>
        <div className="flex flex-wrap items-center gap-3">
          {read ? (
            <Button
              variant="secondary"
              size="sm"
              icon={RotateCcw}
              onClick={() => setRead(false)}
            >
              Reset
            </Button>
          ) : (
            <Button variant="primary" size="sm" onClick={() => setRead(true)}>
              Hold the phone to the band
            </Button>
          )}
          <Body as="span" size="sm" tone="muted">
            This is an example card. A real one shows what the caregiver writes.
          </Body>
        </div>
      </div>
    </div>
  );
}
