// Fails when a text is not translated: a missing, empty or unreviewed target in a translation file, which
// the build accepts, or a Spanish text in a prerendered page of another language. It also fails on a link to
// a home with a trailing slash, which Static Web Apps redirects, and on two pages of a language with the same
// title or description, which search results could not tell apart. See docs/adr/0006.
// Usage: node check-languages.mjs [--release] [locale folder] [site folder]
// --release, run before a production deployment, also requires every translation to be reviewed.
import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';

/** Languages with a translation file, and the folder of their site in the build. */
export const TRANSLATED_LANGUAGES = ['en', 'pt'];

/**
 * `initial` is what ng-extract-i18n-merge writes for a new or changed text: nobody has translated it yet.
 * `translated` still needs a fluent reader, who marks it `reviewed` or `final` before a release.
 */
const ACCEPTED_STATES = new Set(['translated', 'reviewed', 'final']);
const RELEASE_STATES = new Set(['reviewed', 'final']);

const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };

function decode(text) {
  return text.replace(/&(#x?[0-9a-f]+|\w+);/gi, (entity, name) => {
    if (name.startsWith('#x') || name.startsWith('#X')) {
      return String.fromCodePoint(parseInt(name.slice(2), 16));
    }
    if (name.startsWith('#')) {
      return String.fromCodePoint(Number(name.slice(1)));
    }
    return ENTITIES[name.toLowerCase()] ?? entity;
  });
}

function normalize(text) {
  return text.replace(/[\s\u00a0]+/g, ' ').trim();
}

/** The words of a message without its placeholders, as separate pieces. */
export function plainParts(message) {
  return message
    .split(/<ph\b[^>]*\/>|<\/?pc\b[^>]*>/)
    .map((part) => normalize(decode(part)))
    .filter(Boolean);
}

/** Reads the units of an XLIFF 2 file: id, state, source and target, or null without a target. */
export function parseUnits(xliff) {
  const units = new Map();
  for (const [, id, body] of xliff.matchAll(/<unit id="([^"]+)">([\s\S]*?)<\/unit>/g)) {
    const state = /<segment[^>]*\sstate="([^"]+)"/.exec(body)?.[1] ?? 'initial';
    const source = /<source>([\s\S]*?)<\/source>/.exec(body)?.[1] ?? '';
    const target = /<target>([\s\S]*?)<\/target>/.exec(body)?.[1] ?? null;
    units.set(id, { state, source, target });
  }
  return units;
}

/**
 * Every text of the source that its translation file lacks, leaves empty or has not translated. With
 * `release`, a translated text that nobody has reviewed is a problem too.
 */
export function findTranslationProblems(sourceUnits, targetUnits, { release = false } = {}) {
  const accepted = release ? RELEASE_STATES : ACCEPTED_STATES;
  const problems = [];
  for (const [id, { source }] of sourceUnits) {
    const unit = targetUnits.get(id);
    const text = plainParts(source).join(' ');
    if (!unit) {
      problems.push(`missing ${id} "${text}"`);
    } else if (!unit.target?.trim()) {
      problems.push(`empty ${id} "${text}"`);
    } else if (!accepted.has(unit.state)) {
      problems.push(`unreviewed ${id} (state "${unit.state}") "${text}"`);
    }
  }
  return problems;
}

/** The text a visitor or a search engine reads in a page: its text and its readable attributes. */
export function readableText(html) {
  const page = html
    .replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<!--[\s\S]*?-->/g, ' ');
  const attributes = [
    ...page.matchAll(/\s(?:alt|aria-label|title|placeholder|content)="([^"]*)"/gi),
  ].map(([, value]) => value);
  const texts = page.split(/<[^>]*>/);
  return [...texts, ...attributes]
    .map((text) => normalize(decode(text)))
    .filter(Boolean)
    .join('\n');
}

/** Spanish texts that a page shows although they have a different translation. */
export function findSpanishLeaks(text, targetUnits) {
  const leaks = new Set();
  for (const { source, target } of targetUnits.values()) {
    const translated = plainParts(target ?? '').join(' ');
    for (const part of plainParts(source)) {
      if (translated.includes(part)) {
        continue;
      }
      const escaped = part.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      if (new RegExp(`(?<![\\p{L}\\p{N}])${escaped}(?![\\p{L}\\p{N}])`, 'u').test(text)) {
        leaks.add(part);
      }
    }
  }
  return [...leaks];
}

/**
 * Links to `/en/` or `/pt/`. Static Web Apps (trailingSlash "never") answers them with a redirect, and the
 * address of each home is `/en` or `/pt`. The `<base href>` of the page keeps its slash and is not a link.
 */
export function findTrailingSlashHomeLinks(html) {
  return [...html.matchAll(/<a\b[^>]*\shref="(\/(?:en|pt)\/)"/gi)].map(([, href]) => href);
}

/** Titles and descriptions that more than one page of the same site has. */
export function findRepeatedMetadata(pages) {
  const patterns = {
    title: /<title>([^<]*)<\/title>/,
    description: /<meta name="description" content="([^"]*)"/,
  };
  return Object.entries(patterns).flatMap(([name, pattern]) => {
    const files = Map.groupBy(pages, ({ html }) => pattern.exec(html)?.[1] ?? '');
    return [...files]
      .filter(([, same]) => same.length > 1)
      .map(
        ([value, same]) => `${same.map(({ file }) => file).join(', ')}: same ${name} "${value}"`,
      );
  });
}

async function readPages(folder) {
  const files = (await readdir(folder, { recursive: true })).filter((file) =>
    file.endsWith('index.html'),
  );
  return Promise.all(
    files.map(async (file) => ({ file, html: await readFile(join(folder, file), 'utf8') })),
  );
}

export async function checkLanguages(localeFolder, siteFolder, { release = false } = {}) {
  const problems = [];
  const sourceUnits = parseUnits(await readFile(join(localeFolder, 'messages.xlf'), 'utf8'));
  for (const language of TRANSLATED_LANGUAGES) {
    const file = `messages.${language}.xlf`;
    const targetUnits = parseUnits(await readFile(join(localeFolder, file), 'utf8'));
    problems.push(
      ...findTranslationProblems(sourceUnits, targetUnits, { release }).map((p) => `${file}: ${p}`),
    );

    const pages = await readPages(join(siteFolder, language));
    problems.push(...findRepeatedMetadata(pages).map((p) => `${language}: ${p}`));
    if (pages.length === 0) {
      problems.push(`${language}: no prerendered pages in ${siteFolder}. Build the site first.`);
    }
    for (const { file: page, html } of pages) {
      for (const leak of findSpanishLeaks(readableText(html), targetUnits)) {
        problems.push(`${language}/${page}: shows the Spanish text "${leak}"`);
      }
      for (const href of findTrailingSlashHomeLinks(html)) {
        problems.push(
          `${language}/${page}: links to "${href}", which redirects. Link to the home without the slash.`,
        );
      }
    }
  }
  const spanish = (await readPages(siteFolder)).filter(
    ({ file }) => !TRANSLATED_LANGUAGES.includes(file.split('/')[0]),
  );
  problems.push(...findRepeatedMetadata(spanish).map((p) => `es: ${p}`));
  return problems;
}

if (import.meta.main) {
  const args = process.argv.slice(2);
  const release = args.includes('--release');
  const [localeFolder = 'src/locale', siteFolder = 'dist/web/browser'] = args.filter(
    (arg) => arg !== '--release',
  );
  const problems = await checkLanguages(localeFolder, siteFolder, { release });
  for (const problem of problems) {
    console.error(problem);
  }
  if (problems.length > 0) {
    process.exit(1);
  }
  const reviewed = release ? ' and reviewed' : '';
  console.log(`Every text is translated${reviewed} into ${TRANSLATED_LANGUAGES.join(' and ')}.`);
}
