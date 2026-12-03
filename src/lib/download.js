// Save a text file from the page. Local only: nothing is sent anywhere.

/** Hand a text file to the browser as a download. */
export function downloadText(
  filename,
  text,
  doc = globalThis.document,
  win = globalThis.window,
) {
  const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
  const url = win.URL.createObjectURL(blob);
  const a = doc.createElement("a");
  a.href = url;
  a.download = filename;
  doc.body.appendChild(a);
  a.click();
  a.remove();
  // Revoke after the click has been handled, or some browsers cancel the save.
  setTimeout(() => win.URL.revokeObjectURL(url), 0);
}
