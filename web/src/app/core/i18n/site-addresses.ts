// The one table of public addresses. Routes, links, the language picker, hreflang and the sitemap read it.
// It has no imports, so scripts/finish-build.mjs can load it with Node. See docs/adr/0006-three-languages.md.

export const LANGUAGES = ['es', 'en', 'pt'] as const;
export type Language = (typeof LANGUAGES)[number];

/** Spanish is the source language, and the default for search engines and other devices. */
export const SOURCE_LANGUAGE: Language = 'es';

/** Written in canonical links, hreflang and the sitemap, and replaced by scripts/configure-deployment.mjs. */
export const ORIGIN_PLACEHOLDER = 'https://site.invalid';

/** Where each site lives. Keep it in step with the `subPath` of each locale in angular.json. */
const SITE_ROOTS: Readonly<Record<Language, string>> = { es: '', en: '/en', pt: '/pt' };

/** Each page in each language, relative to the root of its site. After launch they are public: never change one. */
export const PAGE_ADDRESSES = {
  home: { es: '', en: '', pt: '' },
  services: { es: 'servicios', en: 'services', pt: 'servicos' },
  demos: { es: 'demos', en: 'demos', pt: 'demos' },
  pricing: { es: 'precios', en: 'pricing', pt: 'precos' },
  contact: { es: 'contacto', en: 'contact', pt: 'contato' },
  firstTask: { es: 'que-automatizar', en: 'what-to-automate', pt: 'o-que-automatizar' },
  privacy: { es: 'privacidad', en: 'privacy', pt: 'privacidade' },
  terms: { es: 'terminos', en: 'terms', pt: 'termos' },
  priceGuide: {
    es: 'cuanto-cuesta-agente-ia-whatsapp',
    en: 'whatsapp-ai-agent-cost',
    pt: 'quanto-custa-agente-ia-whatsapp',
  },
} as const satisfies Readonly<Record<string, Readonly<Record<Language, string>>>>;

export type PageKey = keyof typeof PAGE_ADDRESSES;

export const PAGE_KEYS = Object.keys(PAGE_ADDRESSES) as readonly PageKey[];

/**
 * Pages that a lawyer has not approved. They show a draft notice, ask not to be indexed, stay out of the
 * sitemap and stop a prod release. Take a page off this list only with its final text.
 */
export const DRAFT_PAGES: readonly PageKey[] = ['privacy', 'terms'];

export function isDraft(page: PageKey): boolean {
  return DRAFT_PAGES.includes(page);
}

/** The prerendered page that Static Web Apps serves for every unknown address. It speaks the three languages. */
export const NOT_FOUND_ADDRESS = '/no-encontrada';

/** The path of a page in the router of its own site, such as `services`. */
export function routePathOf(page: PageKey, language: Language): string {
  return PAGE_ADDRESSES[page][language];
}

/** The address of a page from the root of the whole site, such as `/en/services`. */
export function addressOf(page: PageKey, language: Language): string {
  const path = routePathOf(page, language);
  const root = SITE_ROOTS[language];
  if (!path) {
    return root || '/';
  }
  return `${root}/${path}`;
}

export function isLanguage(value: unknown): value is Language {
  return LANGUAGES.some((language) => language === value);
}

export function isPageKey(value: unknown): value is PageKey {
  return PAGE_KEYS.some((page) => page === value);
}
