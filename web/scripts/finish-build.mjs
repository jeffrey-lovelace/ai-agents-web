// Runs after "ng build": keeps the root-only files at the root and writes the sitemap of the three sites.
// Usage: node finish-build.mjs [site folder]. See docs/adr/0006-three-languages.md.
import { rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { buildSitemap } from './sitemap.mjs';

const site = process.argv[2] ?? 'dist/web/browser';

// The build copies public/ into every language. Only the files at the root count.
const ROOT_ONLY_FILES = ['staticwebapp.config.json', 'app-config.json', 'robots.txt'];
for (const language of ['en', 'pt']) {
  for (const file of ROOT_ONLY_FILES) {
    await rm(join(site, language, file), { force: true });
  }
}

await writeFile(join(site, 'sitemap.xml'), buildSitemap());
console.log('Removed the copies of the root files and wrote sitemap.xml.');
