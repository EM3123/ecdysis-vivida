// Renders real components to HTML and checks what a reader and a screen reader
// get. The components are JSX, which Node cannot load directly, so Vite's SSR
// loader compiles them. This is the part of the suite that proves the
// accessibility wiring is in the markup, not just in the intent.
import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { StaticRouter } from "react-router-dom";
import { createServer } from "vite";

let server;
let load;

before(async () => {
  server = await createServer({
    root: new URL("..", import.meta.url).pathname.replace(
      /^\/([A-Za-z]:)/,
      "$1",
    ),
    logLevel: "silent",
    appType: "custom",
    server: { middlewareMode: true, hmr: false },
    optimizeDeps: { noDiscovery: true, include: [] },
  });
  load = (path) => server.ssrLoadModule(path);
});

after(async () => {
  await server?.close();
});

const html = (el) => renderToStaticMarkup(el);
const routed = (el) =>
  renderToStaticMarkup(createElement(StaticRouter, { location: "/" }, el));

test("a missing figure renders the pending badge, never a zero", async () => {
  const { Stat } = await load("/src/ui/Badge.jsx");
  const missing = html(
    createElement(Stat, { label: "Cash on hand", value: null }),
  );
  assert.match(missing, /not yet supplied/);
  assert.doesNotMatch(
    missing,
    />0</,
    "a missing value must not render as zero",
  );

  const zero = html(createElement(Stat, { label: "Stipends", value: 0 }));
  assert.doesNotMatch(zero, /not yet supplied/, "a real zero is a real value");
});

test("a NaN figure is treated as missing too", async () => {
  const { Stat } = await load("/src/ui/Badge.jsx");
  const out = html(createElement(Stat, { label: "Runway", value: Number.NaN }));
  assert.match(out, /not yet supplied/);
});

test("a disabled button is disabled and says so to assistive technology", async () => {
  const { default: Button } = await load("/src/ui/Button.jsx");
  const native = html(createElement(Button, { disabled: true }, "Save"));
  assert.match(native, /disabled=""/);
  assert.match(
    native,
    /type="button"/,
    "buttons default to type=button, never submit by accident",
  );

  const link = html(
    createElement(Button, { as: "a", href: "#x", disabled: true }, "Go"),
  );
  assert.match(
    link,
    /aria-disabled="true"/,
    "a disabled link is announced, since it has no disabled attribute",
  );
});

test("a loading button is busy, and says so", async () => {
  const { default: Button } = await load("/src/ui/Button.jsx");
  const out = html(createElement(Button, { loading: true }, "Join"));
  assert.match(out, /aria-busy="true"/);
  assert.match(out, /Working…/);
});

test("tabs use the roving tab index: only the selected tab is in the tab order", async () => {
  const { Tabs } = await load("/src/ui/Tabs.jsx");
  const items = [
    { id: "a", label: "Alpha" },
    { id: "b", label: "Beta" },
    { id: "c", label: "Gamma" },
  ];
  const out = html(
    createElement(Tabs, {
      label: "Pick",
      idPrefix: "t",
      items,
      value: "b",
      onChange: () => {},
    }),
  );
  assert.match(out, /role="tablist"/);
  const tabs = out.match(/<button[^>]*role="tab"[^>]*>/g) ?? [];
  assert.equal(tabs.length, 3);
  const selected = tabs.filter((t) => t.includes('aria-selected="true"'));
  assert.equal(selected.length, 1, "exactly one tab is selected");
  assert.match(selected[0], /tabindex="0"/, "the selected tab is focusable");
  for (const t of tabs.filter((x) => !x.includes('aria-selected="true"'))) {
    assert.match(t, /tabindex="-1"/, "unselected tabs leave the tab order");
  }
  assert.match(
    out,
    /aria-controls="t-panel-b"/,
    "a tab names the panel it controls",
  );
});

test("a data table is a labelled, focusable region, so a narrow screen can still reach every column", async () => {
  const { default: DataTable } = await load("/src/ui/DataTable.jsx");
  const out = html(
    createElement(DataTable, {
      caption: "Runway under three scenarios",
      columns: [{ key: "a", label: "Scenario" }],
      rows: [{ a: "Base" }],
    }),
  );
  assert.match(out, /role="region"/);
  assert.match(out, /aria-label="Runway under three scenarios"/);
  assert.match(out, /tabindex="0"/);
  assert.match(
    out,
    /<caption class="sr-only">/,
    "the table has a caption for assistive technology",
  );
  assert.match(out, /scope="col"/, "headers are column headers");
});

test("an empty data table says it is empty instead of showing a blank box", async () => {
  const { default: DataTable } = await load("/src/ui/DataTable.jsx");
  const out = html(
    createElement(DataTable, {
      caption: "Nothing",
      columns: [{ key: "a", label: "A" }],
      rows: [],
      empty: "Nothing to show yet.",
    }),
  );
  assert.match(out, /Nothing to show yet\./);
});

test("an alert callout is a note, and carries its title in words", async () => {
  const { default: Callout } = await load("/src/ui/Callout.jsx");
  const out = html(
    createElement(Callout, { tone: "alert", title: "Check this" }, "Body"),
  );
  assert.match(out, /role="note"/);
  assert.match(out, /aria-label="Check this"/);
});

test("a field links its label, hint and error to the control", async () => {
  const { Field, TextInput } = await load("/src/ui/Form.jsx");
  const out = html(
    createElement(
      Field,
      {
        id: "name",
        label: "Name",
        hint: "First name is enough.",
        error: "Required.",
      },
      createElement(TextInput, {
        id: "name",
        hint: "First name is enough.",
        error: "Required.",
      }),
    ),
  );
  assert.match(out, /<label[^>]*for="name"/, "the label points at the control");
  assert.match(out, /aria-invalid="true"/);
  assert.match(out, /aria-describedby="name-error"/);
  assert.match(
    out,
    /id="name-error"/,
    "the error the control names exists in the DOM",
  );
});

test("a required field says so in words, not only with an asterisk", async () => {
  const { Field, TextInput } = await load("/src/ui/Form.jsx");
  const out = html(
    createElement(
      Field,
      { id: "p", label: "Phone", required: true },
      createElement(TextInput, { id: "p" }),
    ),
  );
  assert.match(out, /\(required\)/);
});

test("each FAQ answer is a disclosure, and the first one starts open", async () => {
  const { default: Faq } = await load("/src/components/Faq.jsx");
  const { FAQ } = await load("/src/data/faq.js");
  const out = html(createElement(Faq));
  const details = out.match(/<details/g) ?? [];
  assert.equal(details.length, FAQ.length);
  assert.match(
    out,
    /<details[^>]*open=""/,
    "the first answer is open so a reader sees one at once",
  );
});

test("the footer carries the regulatory sentence on every page that uses it", async () => {
  const { default: Footer, LEGAL } = await load("/src/components/Footer.jsx");
  const out = routed(createElement(Footer));
  assert.ok(
    out.includes(LEGAL.slice(0, 40)),
    "the footer shows the legal sentence",
  );
  assert.match(out, /<footer/);
  assert.match(out, /aria-label="Footer"/);
});

test("the section wrapper puts its ASCII field behind the content", async () => {
  const { default: Section } = await load("/src/ui/Section.jsx");
  const out = html(
    createElement(
      Section,
      { ascii: true, asciiProps: { color: "#57527a", opacity: 0.1 } },
      createElement("p", null, "hi"),
    ),
  );
  assert.match(out, /-z-10/, "the field sits behind content");
  assert.match(
    out,
    /isolate/,
    "the section is its own stacking context, so the field cannot escape it",
  );
  assert.match(
    out,
    /aria-hidden="true"/,
    "the field is hidden from assistive technology",
  );
});

test("a section header puts its label before its headline", async () => {
  const { SectionHeader } = await load("/src/ui/Section.jsx");
  const out = html(
    createElement(SectionHeader, {
      label: "I · Wandering",
      title: "A headline",
    }),
  );
  assert.ok(out.indexOf("I · Wandering") < out.indexOf("A headline"));
});

test("the closed store offers nothing to buy, and the open one asks before adding a second band", async () => {
  const { default: Store } = await load("/src/pages/Store.jsx");
  // The page reads the visitor's motion settings while it renders.
  globalThis.document = { documentElement: { dataset: {} } };
  globalThis.window = { matchMedia: () => ({ matches: false }) };
  const closed = routed(createElement(Store, { selling: false }));
  assert.match(closed, /You can’t have me yet\./);
  assert.match(closed, /Shed day/);
  for (const bad of ["Pay $", "Do you want one too", "a kid’s size"])
    assert.ok(!closed.includes(bad), `the closed store must not say "${bad}"`);

  const open = routed(createElement(Store, { selling: true }));
  assert.match(open, /can’t take money/, "an open store with no links says it is a preview");
  assert.match(open, /<button[^>]*disabled=""[^>]*>Pay \$29</, "one band until the visitor says yes");
  assert.doesNotMatch(open, /aria-pressed="true"/, "neither answer is picked for them");
  delete globalThis.document;
  delete globalThis.window;
});

test("every public page is written out in full, with one main heading, and unlisted ones are left empty", async () => {
  // No browser here, as in the build. An earlier test fakes one.
  delete globalThis.document;
  delete globalThis.window;
  const { FILES, renderFile } = await load("/src/prerender.jsx");
  const { FAQ } = await load("/src/data/faq.js");
  const { ROUTES } = await load("/src/lib/pageMeta.js");
  assert.equal(FILES.length, ROUTES.length + 1);
  const pages = {};
  for (const f of FILES) {
    const { body } = await renderFile(f);
    pages[f.file] = body;
    if (!f.words) {
      assert.equal(body, "", `${f.file} gives its words away`);
      continue;
    }
    assert.equal(body.match(/<h1/g)?.length, 1, `${f.file} has one h1`);
    assert.ok(!body.includes('aria-busy="true"'), `${f.file} is only a loading screen`);
  }
  for (const f of FAQ) assert.ok(pages["consumer.html"].includes(html(createElement("p", null, f.a))));
  assert.match(pages["research.html"], /doi\.org\/10\.1542/);
  assert.match(pages["404.html"], /can’t find this page/);
  // Without its code, the form must not put the email in the page's address.
  assert.match(pages["index.html"], /<form[^>]*action="\/api\/waitlist"[^>]*method="post"/);
});
