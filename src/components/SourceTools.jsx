import { useEffect, useRef, useState } from "react";
import { Copy, Download, Share2 } from "lucide-react";
import { NOTES } from "./notes.js";
import {
  bibliographyText,
  sourceCounts,
  sourcesFilename,
  sharePage,
} from "../lib/citations.js";
import { downloadText } from "../lib/download.js";

// The evidence page's source tools. Each action runs locally: the copy and the
// download never touch a server, and the share sheet is the system's own.

const MESSAGES = {
  copied: "Copied",
  shared: "Shared",
  cancelled: "",
  failed: "Could not do that here",
};

export default function SourceTools({ notes = NOTES }) {
  const [message, setMessage] = useState("");
  const timer = useRef(null);
  const counts = sourceCounts(notes);

  useEffect(() => () => clearTimeout(timer.current), []);

  const flash = (text) => {
    setMessage(text);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setMessage(""), 2000);
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(bibliographyText(notes));
      flash(MESSAGES.copied);
    } catch {
      flash(MESSAGES.failed);
    }
  };

  const download = () => {
    downloadText(sourcesFilename(), bibliographyText(notes));
    flash("Downloaded");
  };

  const share = async () => {
    const outcome = await sharePage({
      url: window.location.href,
      title: "Vivida: the evidence",
      text: `${counts.cited} published sources on why identification bracelets come off.`,
    });
    flash(MESSAGES[outcome] ?? "");
  };

  const button =
    "inline-flex items-center gap-2 border border-bone-200 bg-bone-50 px-3 py-2 font-sans text-xs text-ink-800 transition-colors hover:bg-bone-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-800";

  return (
    <div className="flex flex-wrap items-center gap-3">
      <button type="button" onClick={copy} className={button}>
        <Copy size={13} /> Copy sources
      </button>
      <button type="button" onClick={download} className={button}>
        <Download size={13} /> Download .txt
      </button>
      <button type="button" onClick={share} className={button}>
        <Share2 size={13} /> Share this page
      </button>
      <p
        role="status"
        aria-live="polite"
        className="font-sans text-xs text-ash-600"
      >
        {message}
      </p>
    </div>
  );
}
