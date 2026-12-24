import { CORAL, HELPER, INK, MOM, MUTED, PAPER, SAM } from "./cast.js";
import { Bubble, Forearm, Person, Phone } from "./people.jsx";

// One picture for each thing that happens to the band. Every scene uses the
// same 300 x 300 frame and stands on the same ground, so any of them can sit
// next to any other. The words are in the caption and in the label a screen
// reader gets, so a scene never carries a fact on its own.

const GROUND = 284;

function Scene({ label, ground = true, children }) {
  return (
    <svg
      viewBox="0 0 300 300"
      role="img"
      aria-label={label}
      className="block h-auto w-full font-sans"
    >
      {ground && (
        <line
          x1={14}
          x2={286}
          y1={GROUND}
          y2={GROUND}
          stroke="#6f6a93"
          strokeWidth={2}
        />
      )}
      {children}
    </svg>
  );
}

export function FoundScene() {
  return (
    <Scene label="An adult holds out a hand to a child who is alone and asks, What's your name? The child doesn't answer. The child is wearing a coral band.">
      <Person
        who={SAM}
        x={82}
        y={GROUND}
        scale={0.72}
        head={1.22}
        band="left"
        left={[
          [-38, -120],
          [-52, -84],
        ]}
      />
      <Person
        who={HELPER}
        x={210}
        y={GROUND}
        left={[
          [-38, -122],
          [-64, -112],
        ]}
      />
      <Bubble x={50} y={8} w={212} tail={[206, 72]}>
        What&rsquo;s your name?
      </Bubble>
    </Scene>
  );
}

export function TapScene() {
  return (
    <Scene
      ground={false}
      label="A close-up of a child's wrist with the band on it. A hand holds a phone just above the circle on the band."
    >
      <Forearm y={232} />
      <circle
        cx={129}
        cy={233}
        r={12}
        fill="none"
        stroke={PAPER}
        strokeWidth={3}
      />
      <g fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round">
        <path d="M118 188 q11 -9 22 0" />
        <path d="M109 177 q20 -16 40 0" />
      </g>
      {/* The helper's hand: palm behind the phone, fingers round its edge. */}
      <path
        d="M310 44 L236 86"
        stroke={HELPER.shirt}
        strokeWidth={46}
        fill="none"
      />
      <path
        d="M248 79 L186 98"
        stroke={HELPER.skin}
        strokeWidth={38}
        strokeLinecap="round"
        fill="none"
      />
      <g transform="rotate(8 129 90)">
        <Phone x={86} y={12} w={86} h={150}>
          <text
            x={43}
            y={52}
            textAnchor="middle"
            fontSize={21}
            fontWeight={600}
            fill={INK}
          >
            Sam
          </text>
          <rect x={18} y={66} width={50} height={5} rx={2.5} fill="#c9c4e6" />
          <rect x={18} y={77} width={38} height={5} rx={2.5} fill="#c9c4e6" />
          <rect x={16} y={106} width={54} height={22} rx={11} fill={INK} />
        </Phone>
        <g stroke={HELPER.skin} strokeWidth={13} strokeLinecap="round">
          <path d="M82 62 h9 M81 79 h10 M82 96 h9" />
          <path d="M184 96 L160 74" strokeWidth={16} />
        </g>
      </g>
    </Scene>
  );
}

function CardLines({ w }) {
  return (
    <>
      <text x={24} y={58} fontSize={31} fontWeight={600} fill={INK}>
        Sam, 7
      </text>
      <text x={24} y={96} fontSize={21} fill={INK}>
        Autistic.
      </text>
      <text x={24} y={123} fontSize={21} fill={INK}>
        May not speak.
      </text>
      <rect x={22} y={178} width={w - 44} height={50} rx={25} fill={INK} />
      <text
        x={w / 2}
        y={210}
        textAnchor="middle"
        fontSize={22}
        fontWeight={600}
        fill={PAPER}
      >
        Call Mom
      </text>
    </>
  );
}

export function CardScene() {
  return (
    <Scene
      ground={false}
      label="The phone's screen. It says: Sam, 7. Autistic. May not speak. Below that is a button, Call Mom."
    >
      <Phone x={53} y={14} w={194} h={270}>
        <CardLines w={194} />
      </Phone>
    </Scene>
  );
}

export function CallScene() {
  return (
    <Scene label="Sam's mom holds a phone to her ear and says, I'm on my way.">
      <Person
        who={MOM}
        x={150}
        y={GROUND}
        right={[
          [44, -128],
          [25, -170],
        ]}
      >
        <rect
          x={18}
          y={-192}
          width={11}
          height={34}
          rx={3}
          fill={INK}
          transform="rotate(8 23 -175)"
        />
        <circle cx={29} cy={-169} r={6} fill={MOM.skin} />
      </Person>
      <Bubble x={64} y={8} w={172} tail={[150, 66]}>
        I&rsquo;m on my way.
      </Bubble>
    </Scene>
  );
}

const FIELDS = [
  ["Name", "Sam, 7"],
  ["To know", "May not speak"],
  ["Call", "Mom"],
];

export function SetUpScene() {
  return (
    <Scene
      ground={false}
      label="A caregiver's phone with three boxes filled in. Name: Sam, 7. To know: May not speak. Call: Mom."
    >
      <Phone x={53} y={14} w={194} h={270}>
        {FIELDS.map(([name, value], i) => (
          <g key={name} transform={`translate(22 ${42 + i * 72})`}>
            <text fontSize={18} fill={MUTED}>
              {name}
            </text>
            <rect
              y={8}
              width={150}
              height={36}
              rx={4}
              fill="none"
              stroke="#6f6a93"
              strokeWidth={2}
            />
            <text x={9} y={33} fontSize={19.5} fontWeight={500} fill={INK}>
              {value}
            </text>
          </g>
        ))}
      </Phone>
    </Scene>
  );
}

export function WearScene() {
  return (
    <Scene label="Sam waves. The coral band is on Sam's wrist.">
      <Person
        who={SAM}
        x={142}
        y={GROUND}
        scale={1.08}
        head={1.22}
        band="right"
        right={[
          [46, -136],
          [62, -180],
        ]}
      />
    </Scene>
  );
}

export function AlertScene() {
  return (
    <Scene
      ground={false}
      label="A phone drawn with a dashed outline, because this part is only planned. Its message says: Sam's band was scanned."
    >
      <Phone x={53} y={14} w={194} h={270} dashed>
        <rect x={18} y={62} width={158} height={88} rx={10} fill="#f2e7d8" />
        <text x={32} y={98} fontSize={21} fontWeight={600} fill={INK}>
          Sam&rsquo;s band
        </text>
        <text x={32} y={126} fontSize={21} fill={INK}>
          was scanned
        </text>
      </Phone>
    </Scene>
  );
}

// A picture of a QR code, not a working one: three corner squares and a fixed
// scatter of dots between them.
const QR = 15;
const corner = (r, c) => {
  const inBox = (r0, c0) => {
    const y = r - r0;
    const x = c - c0;
    if (y < 0 || x < 0 || y > 4 || x > 4) return null;
    const edge = y === 0 || x === 0 || y === 4 || x === 4;
    return edge || (y === 2 && x === 2);
  };
  return inBox(0, 0) ?? inBox(0, QR - 5) ?? inBox(QR - 5, 0);
};
const gap = (r, c) =>
  (r < 6 && c < 6) || (r < 6 && c > QR - 7) || (r > QR - 7 && c < 6);
const MODULES = Array.from({ length: QR * QR }, (_, i) => {
  const r = Math.floor(i / QR);
  const c = i % QR;
  const on = corner(r, c) ?? (!gap(r, c) && (r * 7 + c * 5 + r * c) % 3 === 0);
  return on ? { r, c } : null;
}).filter(Boolean);

export function ScanScene() {
  const m = 5;
  return (
    <Scene
      ground={false}
      label="A phone's camera pointed at the band. The square QR code on the band fills the middle of the screen."
    >
      <Forearm y={170} />
      <Phone x={62} y={26} w={150} h={248}>
        <rect x={8} y={74} width={134} height={128} fill={SAM.skin} />
        <rect x={22} y={74} width={106} height={128} fill={CORAL} />
        <rect x={32} y={95} width={86} height={86} rx={3} fill={PAPER} />
        <g fill={INK} transform="translate(37.5 100.5)">
          {MODULES.map(({ r, c }) => (
            <rect
              key={`${r}-${c}`}
              x={c * m}
              y={r * m}
              width={m + 0.2}
              height={m + 0.2}
            />
          ))}
        </g>
        <circle
          cx={75}
          cy={222}
          r={11}
          fill="none"
          stroke={INK}
          strokeWidth={3}
        />
        <text
          x={75}
          y={50}
          textAnchor="middle"
          fontSize={20}
          fontWeight={500}
          fill={INK}
        >
          Camera
        </text>
      </Phone>
    </Scene>
  );
}
