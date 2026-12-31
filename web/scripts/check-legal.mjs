// Fails while the legal pages are unfinished: a page still marked as a draft, or a "[[...]]" placeholder left in
// any page. It also fails when the retention sentence of the privacy page and the API do not delete contact
// requests after the same period. The prod deployment runs it, so an unfinished or untrue text cannot be published.
// Usage: node check-legal.mjs [site folder]
import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { DRAFT_PAGES } from '../src/app/core/i18n/site-addresses.ts';

const PROD_PARAMETERS = new URL('../../infra/prod.bicepparam', import.meta.url);
const PRIVACY_PAGE = /(privacidad|privacy|privacidade)\/index\.html$/;
/** The months that the prod API keeps a contact request, or 0 when it deletes nothing. */
export async function prodRetentionMonths(parameters = PROD_PARAMETERS) {
  const text = await readFile(parameters, 'utf8');
  return Number(/^param contactRetentionMonths = (\d+)/m.exec(text)?.[1] ?? 0);
}

// Placeholders are proposals, not promises, so their periods do not count.
// A placeholder starts with a word. The nested lists of the scripts in the page start with a value.
const PLACEHOLDER = /\[\[\p{L}/u;

// The page marks the one sentence that states how long requests are kept. Periods elsewhere are other promises.
const RETENTION = /<p\b[^>]*\bdata-retention\b[^>]*>([\s\S]*?)<\/p>/;
const TIME_UNIT =
  /(?<!\p{L})(meses|mes|mês|months?|años?|anos?|years?|semanas?|weeks?|días?|dias?|days?)(?!\p{L})/giu;

function retentionProblems(file, html, retentionMonths) {
  const sentence = RETENTION.exec(html)?.[1];
  if (sentence === undefined) {
    return [`${file}: no paragraph is marked data-retention`];
  }
  const text = sentence.replace(/\[\[[\s\S]*?\]\]/g, '').replaceAll('&nbsp;', ' ');
  const units = text.match(TIME_UNIT) ?? [];
  if (retentionMonths === 0) {
    return units.length === 0
      ? []
      : [`${file}: states a retention period, but prod deletes nothing (contactRetentionMonths)`];
  }
  // In digits: a number in words cannot be compared, so it does not pass.
  const promised = new RegExp(`(?<!\\d)${retentionMonths}\\s*(meses|mes|months?)(?!\\p{L})`, 'iu');
  return units.length === 1 && promised.test(text)
    ? []
    : [
        `${file}: must say that requests are deleted after ${retentionMonths} months, and no other period`,
      ];
}

export async function findUnfinishedLegalText(
  siteFolder,
  drafts = DRAFT_PAGES,
  retentionMonths = 0,
) {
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
    if (PLACEHOLDER.test(html)) {
      problems.push(`${file}: has a placeholder "[[...]]"`);
    }
    if (PRIVACY_PAGE.test(file)) {
      problems.push(...retentionProblems(file, html, retentionMonths));
    }
  }
  return problems;
}

if (import.meta.main) {
  const problems = await findUnfinishedLegalText(
    process.argv[2] ?? 'dist/web/browser',
    DRAFT_PAGES,
    await prodRetentionMonths(),
  );
  for (const problem of problems) {
    console.error(problem);
  }
  if (problems.length > 0) {
    process.exit(1);
  }
  console.log('The legal pages are final.');
}
