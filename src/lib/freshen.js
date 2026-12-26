const KEY = "vivida:reloaded";

/**
 * Reload to pick up a new version of the site. At most once a minute, so a file
 * that is really gone can't put the page in a loop. Returns whether it reloaded.
 */
export function reloadOnce(env = window, now = Date.now()) {
  try {
    if (now - Number(env.sessionStorage.getItem(KEY)) < 60_000) return false;
    env.sessionStorage.setItem(KEY, String(now));
  } catch {
    return false; // Without a note of the last reload, a loop is possible.
  }
  env.location.reload();
  return true;
}
