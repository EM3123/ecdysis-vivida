import { ChevronDown } from "lucide-react";
import { FAQ } from "../data/faq.js";

// Native <details> elements. They are keyboard-operable, announced by screen
// readers as disclosure widgets, and work with no JavaScript at all.
export default function Faq({ items = FAQ }) {
  return (
    <section aria-labelledby="faq-heading" className="space-y-8">
      <div className="space-y-3">
        <p
          id="faq-heading"
          className="font-sans text-xs tracking-widest text-gold-800 uppercase"
        >
          Questions
        </p>
        <h2 className="text-3xl font-light text-ink-900">
          What people ask before they buy.
        </h2>
      </div>
      <ul className="divide-y divide-bone-200 border-y border-bone-200">
        {items.map((item) => (
          <li key={item.q}>
            <details className="group py-5">
              <summary className="flex cursor-pointer list-none items-start justify-between gap-6 font-sans text-base text-ink-900 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold-800">
                <span>{item.q}</span>
                <ChevronDown
                  size={16}
                  aria-hidden="true"
                  className="mt-1 shrink-0 text-ash-600 transition-transform group-open:rotate-180"
                />
              </summary>
              <p className="mt-3 max-w-2xl font-sans text-sm leading-relaxed text-ash-600">
                {item.a}
              </p>
            </details>
          </li>
        ))}
      </ul>
    </section>
  );
}
