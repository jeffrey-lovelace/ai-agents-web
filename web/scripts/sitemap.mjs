// The sitemap of the three sites, from the address table that the routes use.
import {
  addressOf,
  isDraft,
  LANGUAGES,
  ORIGIN_PLACEHOLDER,
  PAGE_KEYS,
  SOURCE_LANGUAGE,
} from '../src/app/core/i18n/site-addresses.ts';

/** Every page in every language, each with its translations. Drafts are left out. */
export function buildSitemap(origin = ORIGIN_PLACEHOLDER) {
  const urls = PAGE_KEYS.filter((page) => !isDraft(page)).flatMap((page) =>
    LANGUAGES.map((language) => {
      const alternates = [
        ...LANGUAGES.map((other) => [other, addressOf(page, other)]),
        ['x-default', addressOf(page, SOURCE_LANGUAGE)],
      ].map(
        ([hreflang, address]) =>
          `    <xhtml:link rel="alternate" hreflang="${hreflang}" href="${origin}${address}"/>`,
      );
      return [
        '  <url>',
        `    <loc>${origin}${addressOf(page, language)}</loc>`,
        ...alternates,
        '  </url>',
      ].join('\n');
    }),
  );
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
    ...urls,
    '</urlset>',
    '',
  ].join('\n');
}
