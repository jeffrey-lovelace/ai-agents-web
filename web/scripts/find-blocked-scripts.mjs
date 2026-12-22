// Kept apart from check-inline-scripts.mjs so that the check always runs: nothing decides whether it starts.
const inlineScript = /<script(?![^>]*\ssrc=)(?![^>]*\stype="application\/(?:ld\+)?json")[^>]*>/g;
const inlineHandler = /<[^>]+\son[a-z]+=/g;

/**
 * What the CSP would block in a page: inline scripts that run, and inline event handlers. Data blocks (JSON
 * and JSON-LD) are not scripts: the browser never runs them, so the CSP does not apply.
 */
export function findBlockedScripts(html) {
  return [...html.matchAll(inlineScript), ...html.matchAll(inlineHandler)].map(([match]) => match);
}
