// The CSP only allows scripts from files. Fails if a prerendered page has an executable inline one.
import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';

const site = process.argv[2] ?? 'dist/web/browser';
const files = (await readdir(site, { recursive: true })).filter((file) => file.endsWith('.html'));
if (files.length === 0) {
  throw new Error(`No pages found in ${site}. Build the site first.`);
}

const inlineScript = /<script(?![^>]*\ssrc=)(?![^>]*type="application\/(?:ld\+)?json")[^>]*>/g;
const inlineHandler = /<[^>]+\son[a-z]+=/g;
let failed = false;
for (const file of files) {
  const html = await readFile(join(site, file), 'utf8');
  for (const [match] of [...html.matchAll(inlineScript), ...html.matchAll(inlineHandler)]) {
    failed = true;
    console.error(`${file}: the CSP would block ${match}`);
  }
}

if (failed) {
  process.exit(1);
}
console.log(`${files.length} pages without inline scripts.`);
