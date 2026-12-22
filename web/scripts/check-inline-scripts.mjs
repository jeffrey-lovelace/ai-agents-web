// The CSP only allows scripts from files. Fails if a prerendered page has an executable inline one.
// Data blocks (JSON and JSON-LD) are not scripts: the browser never runs them, so the CSP does not apply.
import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';

const inlineScript = /<script(?![^>]*\ssrc=)(?![^>]*type="application\/(?:ld\+)?json")[^>]*>/g;
const inlineHandler = /<[^>]+\son[a-z]+=/g;

/** What the CSP would block in a page: inline scripts that run, and inline event handlers. */
export function findBlockedScripts(html) {
  return [...html.matchAll(inlineScript), ...html.matchAll(inlineHandler)].map(([match]) => match);
}

if (import.meta.main) {
  const site = process.argv[2] ?? 'dist/web/browser';
  const files = (await readdir(site, { recursive: true })).filter((file) => file.endsWith('.html'));
  if (files.length === 0) {
    throw new Error(`No pages found in ${site}. Build the site first.`);
  }

  let failed = false;
  for (const file of files) {
    const html = await readFile(join(site, file), 'utf8');
    for (const match of findBlockedScripts(html)) {
      failed = true;
      console.error(`${file}: the CSP would block ${match}`);
    }
  }

  if (failed) {
    process.exit(1);
  }
  console.log(`${files.length} pages without inline scripts.`);
}
