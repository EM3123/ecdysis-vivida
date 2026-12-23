import { useState } from "react";
import { SPECIES } from "./species.js";

/**
 * The design a page is showing. Pointing at a colour, or tabbing to it, previews
 * it. Leaving goes back to the one that was picked. Picking it keeps it, and
 * `theme` then holds the page's accent colours.
 *
 * The leave handlers go on the group and not on each control, so crossing the
 * gap between two colours doesn't flash the picked one.
 */
export function useDesign(initialKey = SPECIES[0].key) {
  const [picked, setPicked] = useState(() =>
    SPECIES.find((s) => s.key === initialKey),
  );
  const [preview, setPreview] = useState(null);

  return {
    picked,
    shown: preview ?? picked,
    theme: {
      "--color-accent": picked.accent,
      "--color-accent-fill": picked.fill,
    },
    pick: setPicked,
    // A touch also fires pointerenter, but a finger can't preview.
    choice: (s) => ({
      onPointerEnter: (e) => e.pointerType === "mouse" && setPreview(s),
      onFocus: () => setPreview(s),
    }),
    group: {
      onPointerLeave: () => setPreview(null),
      onBlur: (e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setPreview(null);
      },
    },
  };
}
