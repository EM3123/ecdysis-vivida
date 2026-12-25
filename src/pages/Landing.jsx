import { Link } from "react-router-dom";
import BandStack from "../components/BandStack.jsx";
import DesignDots from "../components/DesignDots.jsx";
import Footer from "../components/Footer.jsx";
import Header from "../components/Header.jsx";
import PhoneFilm from "../components/PhoneFilm.jsx";
import TextSnake from "../components/TextSnake.jsx";
import { useDesign } from "../components/useDesign.js";
import Button from "../ui/Button.jsx";
import Section, { SectionHeader } from "../ui/Section.jsx";
import { Body, Display, Lead } from "../ui/Type.jsx";

// The home page: what the band is for, what a helper sees, what it is made of,
// and why it might stay on. The snake round the band takes the colours of
// whichever design is picked.

function TextLink({ to, children }) {
  return (
    <Link
      to={to}
      className="inline-flex min-h-11 items-center font-medium text-strong no-underline"
    >
      <span className="link">{children}</span>
    </Link>
  );
}

export default function Landing() {
  const design = useDesign("coral");
  const { shown, theme } = design;

  return (
    <div className="flex min-h-screen flex-col bg-canvas" style={theme}>
      <Header />

      <main className="flex-1">
        <Section
          size="sm"
          className="flex min-h-[min(100svh,56rem)] items-center pt-24 md:pt-24"
          innerClassName="grid w-full items-center gap-x-12 md:grid-cols-[1fr_1.25fr]"
        >
          <div className="space-y-6">
            <Display as="h1" size="xl">
              A wristband that tells a stranger who to call
            </Display>
            <Lead tone="body">
              Some kids and adults can&rsquo;t say who they are when
              they&rsquo;re lost. A helper holds a phone to this band and sees
              their name, what to know about them, and your number.
            </Lead>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
              <Button as={Link} to="/consumer" variant="accent" size="lg">
                See the band
              </Button>
              <TextLink to="/research">Why medical IDs come off</TextLink>
            </div>
          </div>

          <figure className="space-y-5">
            <TextSnake
              colors={shown.snake}
              className="grid aspect-[1/0.86] cursor-crosshair place-items-center"
            >
              <BandStack shown={shown} className="w-[58%]" />
            </TextSnake>
            <DesignDots design={design} />
            <figcaption className="text-center">
              <Body size="sm" tone="muted">
                <span className="pointer-coarse:hidden">
                  The snake follows your cursor. Click to feed it.
                </span>
                <span className="hidden pointer-coarse:inline">
                  Tap to feed the snake.
                </span>{" "}
                The band is a computer render, because the first ones
                aren&rsquo;t made yet.
              </Body>
            </figcaption>
          </figure>
        </Section>

        <Section innerClassName="grid items-center gap-x-16 md:grid-cols-[1.1fr_1fr]">
          <PhoneFilm className="mx-auto max-w-lg max-md:order-last" />
          <div className="space-y-6">
            <SectionHeader
              title="What the helper sees"
              lead="They hold the top of their phone near the circle. The card tells them how to help Sam, and one button calls his mom."
            />
            <Body tone="muted" className="max-w-prose">
              Sam is made up. On a real band, you write the card. We&rsquo;re
              still testing which phones can read the band by tap, so it will
              also have a QR code.
            </Body>
          </div>
        </Section>

        <Section
          size="sm"
          width="full"
          className="px-0!"
          innerClassName="grid grid-cols-1 gap-10"
        >
          <img
            src="/images/band-close.webp"
            width={2000}
            height={1000}
            loading="lazy"
            alt="Close-up render of a green band. Overlapping scales with a ridge down each one run up to a smooth round circle."
            className="block h-[60svh] w-full object-cover md:h-[80svh]"
          />
          <div className="px-6">
            <SectionHeader
              className="mx-auto max-w-page!"
              title="Soft silicone, no buckle, no battery"
              lead="The design is 10 mm wide and should weigh about 5 grams. The phone that reads it supplies the power."
            />
          </div>
        </Section>

        <Section>
          <SectionHeader
            title="About half of autistic kids try to wander off"
            lead="In one survey, 49% had tried it after they turned four. In another, only 24% of caregivers used an ID bracelet or shoe tag. We think more kids would wear one that's comfortable and that they chose."
          />
          <TextLink to="/research">Read the evidence</TextLink>
        </Section>
      </main>

      <Footer />
    </div>
  );
}
