import { useMemo } from "react";
import SiteNav from "../components/SiteNav.jsx";
import {
  COLOR_TOKENS,
  MOTION_TOKENS,
  requiredRatio,
  TYPE_TOKENS,
} from "../data/tokens.js";
import { contrastRatio, grade } from "../lib/contrast.js";

// The design system, as a reference page for the three people who build this
// site. Every ratio is computed here from the same tokens the site uses, so a
// colour that quietly stops being readable shows up in red on this page first.

function Swatch({ token }) {
  const g = useMemo(() => grade(contrastRatio(token.value, token.on)), [token]);
  const ok = g.text;
  return (
    <li className="grid grid-cols-[3.5rem_1fr] gap-4 border-t border-bone-200 py-4 font-sans">
      <div
        aria-hidden="true"
        className="flex h-14 w-14 items-center justify-center border border-bone-200 text-[11px] font-semibold"
        style={{ background: token.value, color: token.on }}
      >
        Aa
      </div>
      <div className="min-w-0 space-y-1">
        <div className="flex flex-wrap items-baseline gap-x-3">
          <code className="text-sm text-ink-900">{token.name}</code>
          <span className="text-xs text-ash-600">{token.value}</span>
          <span
            className={`text-xs tracking-wide uppercase ${ok ? "text-teal-700" : "text-coral-700"}`}
          >
            {g.ratio}:1 on {token.on}{" "}
            {ok
              ? "passes body text"
              : g.large
                ? "large text only"
                : "not for text"}
          </span>
        </div>
        <p className="text-sm text-ash-600">{token.use}</p>
      </div>
    </li>
  );
}

function Group({ title, tokens }) {
  return (
    <section aria-labelledby={`group-${title}`} className="space-y-2">
      <h3
        id={`group-${title}`}
        className="font-sans text-xs tracking-widest text-ash-600 uppercase"
      >
        {title}
      </h3>
      <ul>
        {tokens.map((t) => (
          <Swatch key={t.name} token={t} />
        ))}
      </ul>
    </section>
  );
}

export default function System() {
  const groups = useMemo(() => {
    const map = new Map();
    for (const t of COLOR_TOKENS) {
      if (!map.has(t.group)) map.set(t.group, []);
      map.get(t.group).push(t);
    }
    return [...map.entries()];
  }, []);

  // Only colours whose stated use is text can fail for text. A fill is judged
  // as a graphic instead, so a snake colour is not flagged for copy.
  const failing = COLOR_TOKENS.filter((t) => {
    const need = requiredRatio(t);
    return need !== null && contrastRatio(t.value, t.on) < need;
  });

  return (
    <div className="min-h-screen bg-bone-100 font-serif text-ink-800">
      <SiteNav />
      <main className="mx-auto max-w-4xl space-y-16 px-6 pt-32 pb-24">
        <header className="max-w-2xl space-y-4">
          <p className="font-sans text-xs tracking-widest text-ash-600 uppercase">
            Design system
          </p>
          <h1 className="text-4xl font-light tracking-tight text-ink-900">
            Warm paper, indigo ink, and five designs.
          </h1>
          <p className="font-sans text-sm leading-relaxed text-ash-600">
            Tokens live in one place, src/index.css. This page reads them back
            and checks each one against the surface it sits on.
          </p>
          <p className="font-sans text-sm text-ink-800">
            {failing.length === 0
              ? "Every token passes for the use it is given."
              : `${failing.length} text token${failing.length === 1 ? " fails" : "s fail"} body-text contrast on its usual surface. Each is marked in red below.`}
          </p>
        </header>

        <section aria-labelledby="colour-heading" className="space-y-10">
          <h2
            id="colour-heading"
            className="font-sans text-xs tracking-widest text-gold-800 uppercase"
          >
            Colour
          </h2>
          {groups.map(([title, tokens]) => (
            <Group key={title} title={title} tokens={tokens} />
          ))}
        </section>

        <section aria-labelledby="type-heading" className="space-y-6">
          <h2
            id="type-heading"
            className="font-sans text-xs tracking-widest text-gold-800 uppercase"
          >
            Type
          </h2>
          {TYPE_TOKENS.map((t) => (
            <div
              key={t.name}
              className="space-y-2 border-t border-bone-200 pt-4"
            >
              <p className="text-4xl font-light text-ink-900">
                {t.value === "Fredoka"
                  ? "The medical ID that speaks for them."
                  : "Soft silicone, no metal, nothing to catch."}
              </p>
              <p className="font-sans text-xs text-ash-600">
                <code>{t.name}</code> — {t.value}. {t.use}.
              </p>
            </div>
          ))}
        </section>

        <section aria-labelledby="motion-heading" className="space-y-4">
          <h2
            id="motion-heading"
            className="font-sans text-xs tracking-widest text-gold-800 uppercase"
          >
            Motion
          </h2>
          <ul className="font-sans text-sm">
            {MOTION_TOKENS.map((m) => (
              <li
                key={m.name}
                className="flex gap-6 border-t border-bone-200 py-3"
              >
                <code className="w-24 shrink-0 text-ink-900">{m.name}</code>
                <span className="w-20 shrink-0 text-ash-600">{m.value}</span>
                <span className="text-ash-600">{m.use}</span>
              </li>
            ))}
          </ul>
          <p className="font-sans text-xs text-ash-600">
            Every motion respects prefers-reduced-motion and the on-page pause
            control.
          </p>
        </section>
      </main>
    </div>
  );
}
