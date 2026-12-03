import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import AsciiSkin from "../components/AsciiSkin.jsx";
import { routeFor } from "../lib/pageMeta.js";

// A real 404. The old catch-all sent every unknown path to the home page, which
// hides broken links and tells search engines the page exists. This one says so
// honestly, and still offers a way back.
export default function NotFound() {
  const route = routeFor("/404");
  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-bone-100 px-6 text-center font-serif text-ink-800">
      <AsciiSkin
        className="-z-10"
        color="#57527a"
        opacity={0.1}
        snakes={3}
        cell={11}
      />
      <p className="font-sans text-xs tracking-widest text-ash-600 uppercase">
        404
      </p>
      <h1 className="mt-4 text-4xl font-light tracking-tight text-ink-900 md:text-5xl">
        {route.description}
      </h1>
      <p className="mt-4 max-w-md font-sans text-sm leading-relaxed text-ash-600">
        The address may be old, or mistyped. The band is still here.
      </p>
      <Link
        to="/"
        className="mt-8 inline-flex items-center gap-2 border border-ink-800 bg-ink-800 px-5 py-3 font-sans text-sm text-bone-50 hover:opacity-90"
      >
        <ArrowLeft size={14} />
        Back to the home page
      </Link>
    </main>
  );
}
