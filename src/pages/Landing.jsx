import { useState } from "react";
import { Link } from "react-router-dom";
import AsciiSkin from "../components/AsciiSkin.jsx";
import Footer from "../components/Footer.jsx";
import Header from "../components/Header.jsx";
import Button from "../ui/Button.jsx";
import { Body, Display, Label, Lead } from "../ui/Type.jsx";

// The 10-second page: one claim, one number, the object, and one way on. The
// page takes its colour from the band the reader picks, and the snakes in the
// background keep off the words and come to wherever the reader taps.

const WAYS = [
  { id: "black", name: "Onyx", ring: "#2b2b2e", accent: "#1c1a3a", fill: "#ffc940" },
  { id: "cobalt", name: "Cobalt", ring: "#2742c9", accent: "#2a3fd0", fill: "#9aa8ff" },
  { id: "green", name: "Fern", ring: "#12855f", accent: "#1a7d6e", fill: "#2bb5a0" },
  { id: "cream", name: "Shell", ring: "#d9d2bd", accent: "#8a5f00", fill: "#fed468" },
  { id: "coral", name: "Coral", ring: "#f0654a", accent: "#c23a22", fill: "#ff6a4d" },
];

const SPECS = [
  ["Width", "10 mm"],
  ["Thickness", "2.8 mm"],
  ["Weight", "about 5 g"],
  ["Battery", "none"],
];

export default function Landing() {
  const [way, setWay] = useState(WAYS[4]);

  return (
    <div
      className="flex min-h-screen flex-col bg-canvas"
      style={{ "--color-accent": way.accent, "--color-accent-fill": way.fill }}
    >
      <Header />

      <main className="relative isolate flex flex-1 flex-col overflow-hidden pt-24 pb-16">
        <AsciiSkin
          className="-z-10"
          color="#57527a"
          opacity={0.08}
          snakeOpacity={0.5}
          snakes={4}
          cell={11}
          palette={[way.accent, "#2bb5a0", "#4257f5", "#ff6a4d"]}
        />

        <div className="relative mx-auto grid w-full max-w-page flex-1 items-center gap-12 px-6 py-10 md:grid-cols-[1.15fr_1fr] md:py-16">
          <div className="space-y-7">
            <Label as="p" tone="muted">
              Carnegie Mellon
            </Label>

            <Display
              as="h1"
              size="xl"
              className="text-[clamp(2.4rem,1.3rem+3.2vw,3.9rem)]! leading-[1.05]! tracking-[-0.03em]"
            >
              A medical ID band
              <br />
              <span className="text-accent">a phone can read</span>
            </Display>

            <Lead tone="body">
              <strong className="font-medium text-strong">
                About 1 in 2 autistic kids try to wander from safety.
              </strong>{" "}
              Many of them can&apos;t tell the person who finds them their name
              or who to call. Vivida is a soft silicone band with that
              information on it. When someone holds a phone to the band, the
              phone shows a name and a number to call.
            </Lead>

            <dl
              aria-label="Design targets"
              className="grid max-w-md grid-cols-4 gap-x-4 border-y border-rule py-3"
            >
              {SPECS.map(([k, v]) => (
                <div key={k}>
                  <dt className="font-mono text-[0.7rem] text-muted">{k}</dt>
                  <dd className="text-sm font-medium text-strong">{v}</dd>
                </div>
              ))}
            </dl>
            <p className="font-mono text-[0.7rem] text-muted">
              Design targets from the CAD model.
            </p>

            <div className="flex flex-wrap items-center gap-5">
              <Button as={Link} to="/consumer" variant="accent" size="lg">
                See the band
              </Button>
              <Link
                to="/research"
                className="text-sm font-medium text-strong underline decoration-rule-strong underline-offset-4 hover:text-accent"
              >
                Read the evidence
              </Link>
            </div>
          </div>

          <figure className="mx-auto w-full max-w-sm space-y-4" data-ascii-avoid>
              <img
                key={way.id}
                src={`/images/band-${way.id}.webp`}
                width={900}
                height={900}
                alt={`The Vivida band in ${way.name}: a slim silicone band covered in fine scales, with a Star of Life on top.`}
                className="block h-auto w-full"
              />
            <div
              role="group"
              aria-label="Band colour"
              className="flex items-center justify-center gap-3"
            >
              {WAYS.map((w) => (
                <button
                  key={w.id}
                  type="button"
                  aria-label={w.name}
                  aria-pressed={w.id === way.id}
                  onClick={() => setWay(w)}
                  className="h-11 w-11 rounded-full border-[7px] transition-transform duration-150 hover:scale-105 aria-pressed:scale-110"
                  style={{ borderColor: w.ring }}
                />
              ))}
            </div>
            <figcaption className="text-center">
              <Body as="span" size="sm" tone="muted">
                This is a computer render of the band in {way.name}, because the
                first bands aren&apos;t made yet. You can tap the page to feed
                the snakes in the background.
              </Body>
            </figcaption>
          </figure>
        </div>
      </main>

      <Footer />
    </div>
  );
}
