// Fails while the legal pages are unfinished: a page still marked as a draft, or a "[[...]]" placeholder left in
// any page. It also fails when the privacy page and the API would not delete contact requests after the same
// period. The prod deployment runs it, so an unfinished or untrue text cannot be published.
// Usage: node check-legal.mjs [site folder]
import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { DRAFT_PAGES } from '../src/app/core/i18n/site-addresses.ts';

const PROD_PARAMETERS = new URL('../../infra/prod.bicepparam', import.meta.url);
const PRIVACY_PAGE = /(privacidad|privacy|privacidade)\/index\.html$/;
const PERIOD = /(\d+)\s*(meses|mes|months?|años?|anos?|years?|días?|dias?|days?)(?![\p{L}])/giu;
const MONTHS = /^(meses|mes|months?)$/i;

/** The months that the prod API keeps a contact request, or 0 when it deletes nothing. */
export async function prodRetentionMonths(parameters = PROD_PARAMETERS) {
  const text = await readFile(parameters, 'utf8');
  return Number(/^param contactRetentionMonths = (\d+)/m.exec(text)?.[1] ?? 0);
}

// Placeholders are proposals, not promises, so their periods do not count.
// A placeholder starts with a word. The nested lists of the scripts in the page start with a value.
const PLACEHOLDER = /\[\[\p{L}/u;

/** What the page says, without the scripts that follow it. */
function mainContent(html) {
  return html.slice(html.indexOf('<main'), html.lastIndexOf('</main>'));
}

function periodProblems(file, visibleHtml, retentionMonths) {
  const text = visibleHtml.replace(/\[\[[\s\S]*?\]\]/g, '').replace(/<[^>]*>/g, ' ');
  const periods = [...text.matchAll(PERIOD)];
  const promised = (match) => MONTHS.test(match[2]) && Number(match[1]) === retentionMonths;
  const problems = periods
    .filter((match) => !promised(match))
    .map(
      ([period]) =>
        `${file}: says "${period}", but prod keeps contact requests ` +
        `${retentionMonths ? `${retentionMonths} months` : 'with no limit'} (contactRetentionMonths)`,
    );
  if (retentionMonths && !periods.some(promised)) {
    problems.push(
      `${file}: does not say that requests are deleted after ${retentionMonths} months`,
    );
  }
  return problems;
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
      problems.push(...periodProblems(file, mainContent(html), retentionMonths));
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
