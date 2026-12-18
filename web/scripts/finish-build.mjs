// Runs after "ng build": keeps the root-only files at the root and writes the sitemap of the three sites.
// Usage: node finish-build.mjs [site folder]. See docs/adr/0006-three-languages.md.
import { readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { MAIN_FONT_PATTERN, withFontPreload } from './preload-font.mjs';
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

// Each language is a site of its own, with its own copy of the font and its own base address.
const LANGUAGE_FOLDERS = ['en', 'pt'];
for (const folder of ['', ...LANGUAGE_FOLDERS]) {
  const font = (await readdir(join(site, folder, 'media'))).find((file) =>
    MAIN_FONT_PATTERN.test(file),
  );
  const pages = (await readdir(join(site, folder), { recursive: true })).filter(
    (file) =>
      file.endsWith('.html') && (folder !== '' || !LANGUAGE_FOLDERS.includes(file.split('/')[0])),
  );
  for (const page of pages) {
    const path = join(site, folder, page);
    await writeFile(path, withFontPreload(await readFile(path, 'utf8'), font));
  }
}

console.log('Removed the copies of the root files, wrote sitemap.xml and preloaded the main font.');
