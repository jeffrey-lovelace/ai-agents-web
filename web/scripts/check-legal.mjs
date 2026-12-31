// Fails while the legal pages are unfinished: a page still marked as a draft, or a "[[...]]" placeholder left in
// any page. The prod deployment runs it, so an unfinished text cannot be published.
// Usage: node check-legal.mjs [site folder]
import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { DRAFT_PAGES } from '../src/app/core/i18n/site-addresses.ts';

export async function findUnfinishedLegalText(siteFolder, drafts = DRAFT_PAGES) {
  const problems = drafts.map(
    (page) => `${page}: still a draft (DRAFT_PAGES in site-addresses.ts)`,
  );
  const files = (await readdir(siteFolder, { recursive: true }).catch(() => [])).filter((file) =>
    file.endsWith('.html'),
  );
  if (files.length === 0) {
    problems.push(`no pages in ${siteFolder}. Build the site first.`);
  }
  for (const file of files) {
    const html = await readFile(join(siteFolder, file), 'utf8');
    if (html.replace(/<script\b[\s\S]*?<\/script>/g, '').includes('[[')) {
      problems.push(`${file}: has a placeholder "[[...]]"`);
    }
  }
  return problems;
}

if (import.meta.main) {
  const problems = await findUnfinishedLegalText(process.argv[2] ?? 'dist/web/browser');
  for (const problem of problems) {
    console.error(problem);
  }
  if (problems.length > 0) {
    process.exit(1);
  }
  console.log('The legal pages are final.');
}
