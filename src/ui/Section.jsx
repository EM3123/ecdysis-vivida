import { useRef } from "react";
import AsciiSkin from "../components/AsciiSkin.jsx";
import { useEntrance } from "../components/motion.js";
import { cx } from "./logic.js";
import { Display, Lead } from "./Type.jsx";

// A band of the page. Every section has the same rhythm (the same vertical
// padding at the same breakpoints), the same container, and the same way of
// layering its ASCII field behind its content. A page that is built from these
// cannot drift into a different spacing system section by section.

const TONES = {
  canvas: "bg-canvas text-body",
  panel: "bg-panel text-body border-y border-rule",
  well: "bg-well text-body",
  night: "bg-night text-on-night",
};

const PADDING = {
  sm: "py-14 md:py-20",
  md: "py-20 md:py-28",
  lg: "py-28 md:py-36",
};

const WIDTH = {
  page: "max-w-page",
  reading: "max-w-reading",
  full: "max-w-none",
};

export default function Section({
  as: Tag = "section",
  id,
  tone = "canvas",
  size = "md",
  width = "page",
  ascii = false,
  asciiProps = {},
  className = "",
  innerClassName = "",
  children,
  ...rest
}) {
  const dark = tone === "night";
  const inner = useRef(null);
  useEntrance(inner, { children: true });
  return (
    <Tag
      id={id}
      {...rest}
      className={cx(
        "relative isolate overflow-hidden px-6",
        TONES[tone],
        PADDING[size],
        className,
      )}
    >
      {ascii && (
        <AsciiSkin
          className="-z-10"
          tone={dark ? "dark" : "light"}
          {...asciiProps}
        />
      )}
      <div
        ref={inner}
        className={cx(
          "relative mx-auto space-y-10",
          WIDTH[width],
          innerClassName,
        )}
      >
        {children}
      </div>
    </Tag>
  );
}

/**
 * The heading block at the top of a section: a headline and an optional lead. Left-aligned by default, because centred body copy is
 * hard to read and the page is mostly reading.
 */
export function SectionHeader({
  title,
  lead,
  tone = "strong",
  align = "left",
  id,
  className = "",
}) {
  const onNight = tone === "onNight";
  return (
    <header
      className={cx(
        "max-w-reading space-y-5",
        align === "center" && "mx-auto text-center",
        className,
      )}
    >
      <Display as="h2" size="l" tone={onNight ? "onNight" : tone} className="">
        <span id={id}>{title}</span>
      </Display>
      {lead && <Lead tone={onNight ? "onNightMuted" : "muted"}>{lead}</Lead>}
    </header>
  );
}
