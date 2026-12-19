import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, FlaskConical, Heart } from "lucide-react";
import AsciiSkin from "../components/AsciiSkin.jsx";
import Band from "../components/Band.jsx";
import BandTilt from "../components/BandTilt.jsx";
import Footer from "../components/Footer.jsx";
import Header from "../components/Header.jsx";
import { SPECIES } from "../components/species.js";
import Button from "../ui/Button.jsx";
import Card from "../ui/Card.jsx";
import { Body, Display, Label, Lead } from "../ui/Type.jsx";

// The 10-second page. Nielsen, on Liu, White and Dumais's Weibull analysis of
// more than two billion dwell times: the first 10 seconds are triage, and the
// next 30 are earned by one clear claim. So the page makes one claim, shows one
// number, shows the object, and offers a fork. It does not scroll on a laptop.

const DOORS = [
  {
    to: "/consumer",
    icon: Heart,
    label: "I care for someone",
    line: "The band, the designs they pick, and the list for the first run.",
  },
  {
    to: "/research",
    icon: FlaskConical,
    label: "Show me the evidence",
    line: "Wandering, the identification gap, and why bracelets come off.",
  },
];

export default function Landing() {
  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      <Header />

      <main className="relative isolate flex flex-1 flex-col overflow-hidden pt-24 pb-16">
        <AsciiSkin
          className="-z-10"
          color="#57527a"
          opacity={0.1}
          snakeOpacity={0.5}
          snakes={4}
          cell={11}
        />

        <div className="relative mx-auto grid w-full max-w-page flex-1 items-center gap-14 px-6 py-12 md:grid-cols-[1.2fr_1fr] md:py-20">
          <div className="space-y-8">
            <Label as="p" tone="muted">
              Carnegie Mellon · Vivida
            </Label>

            <Display as="h1" size="xl">
              A medical ID that
              <br />
              <span className="text-accent">speaks for them.</span>
            </Display>

            <Lead tone="body">
              <strong className="font-medium text-strong">
                About 1 in 2 autistic kids try to wander from safety.
              </strong>{" "}
              Many cannot say their name, their condition, or who to call once
              they are found. Most wear nothing, because the IDs that exist feel
              wrong on the skin and look like medical equipment.
            </Lead>

            <div className="grid gap-3 sm:grid-cols-2">
              {DOORS.map((d) => (
                <Card
                  key={d.to}
                  as={Link}
                  to={d.to}
                  interactive
                  tone="canvas"
                  padding="sm"
                  className="group flex flex-col gap-3 text-strong"
                >
                  <span className="flex items-center justify-between gap-2 text-sm font-medium">
                    <span className="flex items-center gap-2">
                      <d.icon
                        size={16}
                        aria-hidden="true"
                        className="text-accent"
                      />
                      {d.label}
                    </span>
                    <ArrowRight
                      size={15}
                      aria-hidden="true"
                      className="text-muted transition-transform duration-300 group-hover:translate-x-1"
                    />
                  </span>
                  <Body as="span" size="sm" tone="muted">
                    {d.line}
                  </Body>
                </Card>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <Button as={Link} to="/consumer" variant="accent" size="lg">
                See the band
              </Button>
              <Body as="span" size="sm" tone="muted">
                Nothing to install. Nothing to charge.
              </Body>
            </div>
          </div>

          <motion.div
            initial={{ opacity: 0, scale: 0.9, rotate: -8 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            transition={{ duration: 1.1, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="mx-auto w-52 sm:w-64 md:w-full md:max-w-sm"
          >
            <BandTilt>
              <Band species={SPECIES[0]} />
            </BandTilt>
          </motion.div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
