// Fails when a text is not translated: a missing, empty or unreviewed target in a translation file, which
// the build accepts, or a Spanish text in a prerendered page of another language. See docs/adr/0006.
// Usage: node check-languages.mjs [locale folder] [site folder]
import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';

/** Languages with a translation file, and the folder of their site in the build. */
export const TRANSLATED_LANGUAGES = ['en', 'pt'];

/**
 * `initial` is what ng-extract-i18n-merge writes for a new or changed text: nobody has translated it yet.
 * `translated` still needs a fluent reader, who marks it `reviewed` or `final`.
 */
const ACCEPTED_STATES = new Set(['translated', 'reviewed', 'final']);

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

/** Every text of the source that its translation file lacks, leaves empty or has not translated. */
export function findTranslationProblems(sourceUnits, targetUnits) {
  const problems = [];
  for (const [id, { source }] of sourceUnits) {
    const unit = targetUnits.get(id);
    const text = plainParts(source).join(' ');
    if (!unit) {
      problems.push(`missing ${id} "${text}"`);
    } else if (!unit.target?.trim()) {
      problems.push(`empty ${id} "${text}"`);
    } else if (!ACCEPTED_STATES.has(unit.state)) {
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

async function readPages(folder) {
  const files = (await readdir(folder, { recursive: true })).filter((file) =>
    file.endsWith('index.html'),
  );
  return Promise.all(
    files.map(async (file) => ({ file, html: await readFile(join(folder, file), 'utf8') })),
  );
}

export async function checkLanguages(localeFolder, siteFolder) {
  const problems = [];
  const sourceUnits = parseUnits(await readFile(join(localeFolder, 'messages.xlf'), 'utf8'));
  for (const language of TRANSLATED_LANGUAGES) {
    const file = `messages.${language}.xlf`;
    const targetUnits = parseUnits(await readFile(join(localeFolder, file), 'utf8'));
    problems.push(...findTranslationProblems(sourceUnits, targetUnits).map((p) => `${file}: ${p}`));

    const pages = await readPages(join(siteFolder, language));
    if (pages.length === 0) {
      problems.push(`${language}: no prerendered pages in ${siteFolder}. Build the site first.`);
    }
    for (const { file: page, html } of pages) {
      for (const leak of findSpanishLeaks(readableText(html), targetUnits)) {
        problems.push(`${language}/${page}: shows the Spanish text "${leak}"`);
      }
    }
  }
  return problems;
}

if (import.meta.main) {
  const [localeFolder = 'src/locale', siteFolder = 'dist/web/browser'] = process.argv.slice(2);
  const problems = await checkLanguages(localeFolder, siteFolder);
  for (const problem of problems) {
    console.error(problem);
  }
  if (problems.length > 0) {
    process.exit(1);
  }
  console.log(`Every text is translated into ${TRANSLATED_LANGUAGES.join(' and ')}.`);
}
