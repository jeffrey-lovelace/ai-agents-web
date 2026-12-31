// Kept apart from check-inline-scripts.mjs so that the check always runs: nothing decides whether it starts.
const scriptStart = /<script/gi;
// One attribute as the browser reads it, so that text inside a quoted value is never taken for another one.
// HTML white space is narrower than `\s`: to a browser, a non-breaking space is part of a name.
const attribute =
  /[\t\n\f\r /]*([^\t\n\f\r />"'=<]+)(?:[\t\n\f\r ]*=[\t\n\f\r ]*(?:"([^"]*)"|'([^']*)'|([^\t\n\f\r >"'=<`]+)))?/y;
const tagEnd = /[\t\n\f\r /]*>/y;
const inlineHandler = /<[^>]+\son[a-z]+=/g;
const DATA_TYPES = new Set(['application/json', 'application/ld+json']);

/** True for a tag that runs no inline code. A tag that cannot be read to its end counts as blocked. */
function isAllowed(html, start) {
  const attributes = new Map();
  let position = start;
  attribute.lastIndex = position;
  for (let match = attribute.exec(html); match; match = attribute.exec(html)) {
    const [, name, double, single, bare] = match;
    const key = name.toLowerCase();
    // HTML keeps the first of repeated attributes.
    if (!attributes.has(key)) {
      attributes.set(key, double ?? single ?? bare ?? '');
    }
    position = attribute.lastIndex;
  }
  tagEnd.lastIndex = position;
  return tagEnd.test(html) && (!!attributes.get('src') || DATA_TYPES.has(attributes.get('type')));
}

/**
 * What the CSP would block in a page: inline scripts that run, and inline event handlers. Data blocks (JSON
 * and JSON-LD) are not scripts: the browser never runs them, so the CSP does not apply.
 */
export function findBlockedScripts(html) {
  const scripts = [...html.matchAll(scriptStart)]
    .filter(({ 0: tag, index }) => !isAllowed(html, index + tag.length))
    .map(({ index }) => html.slice(index, html.indexOf('>', index) + 1 || undefined));
  return [...scripts, ...[...html.matchAll(inlineHandler)].map(([match]) => match)];
}
