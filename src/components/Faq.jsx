import Disclosure from "../ui/Disclosure.jsx";
import { FAQ } from "../data/faq.js";

// The questions, as disclosure widgets. The data lives in src/data/faq.js, where
// the content tests read it. This file only lays it out, one rule per answer, so
// a reader can scan the questions and open the ones they need.
export default function Faq({ items = FAQ }) {
  return (
    <div className="border-t-2 border-strong">
      {items.map((item, i) => (
        <Disclosure key={item.q} summary={item.q} defaultOpen={i === 0}>
          <p>{item.a}</p>
        </Disclosure>
      ))}
    </div>
  );
}
