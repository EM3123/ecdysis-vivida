// Runs before the page draws. It is a file, not inline, so the site's content
// security policy can refuse every inline script.
try {
  if (localStorage.getItem("vivida:motion") === "off")
    document.documentElement.dataset.motion = "off";
} catch {}

window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); };
// Count visits to the public pages only. The chip page and unlisted pages are left out.
window.va("beforeSend", function (event) {
  var path = new URL(event.url).pathname;
  return /^\/(write|system|investors)(\/|$)/.test(path) ? null : event;
});
