import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import AsciiSkin from "../components/AsciiSkin.jsx";
import Header from "../components/Header.jsx";
import Footer from "../components/Footer.jsx";
import { routeFor } from "../lib/pageMeta.js";
import Button from "../ui/Button.jsx";
import { Body, Display, Label } from "../ui/Type.jsx";

// A real 404. The old catch-all sent every unknown path to the home page, which
// hides broken links and tells search engines the page exists. This one says so
// honestly, and still offers a way back in one click.
export default function NotFound() {
  const route = routeFor("/404");
  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      <Header />
      <main
        id="top"
        className="relative isolate flex flex-1 flex-col items-center justify-center overflow-hidden px-6 pt-32 pb-24 text-center"
      >
        <AsciiSkin
          className="-z-10"
          color="#57527a"
          opacity={0.1}
          snakeOpacity={0.45}
          snakes={3}
          cell={11}
        />
        <Label as="p">404 · Not found</Label>
        <Display as="h1" size="xl" className="mt-4 max-w-2xl">
          {route.description}
        </Display>
        <Body tone="muted" className="mt-5 max-w-prose">
          The address may be old or mistyped. You can use the button
          below to go back to the home page.
        </Body>
        <div className="mt-10">
          <Button as={Link} to="/" variant="primary" size="lg" icon={ArrowLeft}>
            Go to the home page
          </Button>
        </div>
      </main>
      <Footer />
    </div>
  );
}
