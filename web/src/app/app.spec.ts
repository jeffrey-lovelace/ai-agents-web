import { DOCUMENT } from '@angular/common';
import { TestBed } from '@angular/core/testing';
import { Meta, Title } from '@angular/platform-browser';
import { provideRouter, TitleStrategy } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { buildRoutes, routes } from './app.routes';
import { NOT_FOUND_CONTENT } from './content/multilingual-content';
import { SITE_CONTENT } from './content/site-content';
import { LANGUAGE } from './core/i18n/language';
import {
  addressOf,
  Language,
  LANGUAGES,
  NOT_FOUND_ADDRESS,
  PAGE_KEYS,
  routePathOf,
} from './core/i18n/site-addresses';
import { PageMetadataStrategy } from './core/seo/page-metadata-strategy';

const { pages } = SITE_CONTENT;

function linkHrefs(selector: string): (string | null)[] {
  return [...TestBed.inject(DOCUMENT).head.querySelectorAll(selector)].map((link) =>
    link.getAttribute('href'),
  );
}

describe('Site pages', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter(routes),
        { provide: TitleStrategy, useExisting: PageMetadataStrategy },
      ],
    });
  });

  it.each(PAGE_KEYS)('renders the %s page with its heading and metadata', async (page) => {
    const harness = await RouterTestingHarness.create(addressOf(page, 'es'));

    const headings = harness.routeNativeElement?.querySelectorAll('h1');
    expect(headings?.length).toBe(1);
    expect(headings?.[0].textContent).toContain(pages[page].heading);
    expect(TestBed.inject(Title).getTitle()).toBe(
      `${pages[page].title} | ${SITE_CONTENT.brandName}`,
    );
    expect(TestBed.inject(Meta).getTag('name="description"')?.content).toBe(
      pages[page].description,
    );
  });

  it('gives every page a title and a description of its own', () => {
    for (const field of ['title', 'description'] as const) {
      const values = PAGE_KEYS.map((page) => pages[page][field]);
      expect(new Set(values).size).toBe(values.length);
    }
  });

  it('keeps only the not-found page out of search results', async () => {
    const robots = () => TestBed.inject(Meta).getTag('name="robots"')?.content;
    const harness = await RouterTestingHarness.create('/unknown-address');
    expect(robots()).toBe('noindex');

    await harness.navigateByUrl('/servicios');

    expect(robots()).toBeUndefined();
  });

  it.each(PAGE_KEYS)('links the %s page to itself and to its translations', async (page) => {
    await RouterTestingHarness.create(addressOf(page, 'es'));

    const { origin } = TestBed.inject(DOCUMENT).location;
    const url = (language: Language) => `${origin}${addressOf(page, language)}`;
    expect(linkHrefs('link[rel="canonical"]')).toEqual([url('es')]);
    for (const language of LANGUAGES) {
      expect(linkHrefs(`link[hreflang="${language}"]`)).toEqual([url(language)]);
    }
    expect(linkHrefs('link[hreflang="x-default"]')).toEqual([url('es')]);
  });

  it.each([NOT_FOUND_ADDRESS, '/unknown-address'])(
    'renders %s as the not-found page in the three languages',
    async (url) => {
      const harness = await RouterTestingHarness.create('/servicios');
      await harness.navigateByUrl(url);

      const text = harness.routeNativeElement?.textContent;
      for (const language of LANGUAGES) {
        expect(text).toContain(NOT_FOUND_CONTENT.texts[language].heading);
      }
      expect(harness.routeNativeElement?.querySelectorAll('h1').length).toBe(1);
      expect(TestBed.inject(Title).getTitle()).toContain(NOT_FOUND_CONTENT.title);
      const description = document
        .querySelector('meta[name="description"]')
        ?.getAttribute('content');
      expect(description).toContain('no existe');
      expect(description).toContain('does not exist');
      expect(description).toContain('não existe');
      // A page that does not exist has no address of its own: the links of the last page go away.
      expect(linkHrefs('link[rel="canonical"], link[hreflang]')).toEqual([]);
    },
  );
});

describe('Routes of each language', () => {
  it.each(LANGUAGES)('gives every page its address in %s', (language) => {
    const paths = buildRoutes(language).map((route) => route.path);

    for (const page of PAGE_KEYS) {
      expect(paths).toContain(routePathOf(page, language));
    }
    expect(paths.at(-1)).toBe('**');
  });

  it('prerenders the not-found page in the Spanish site only', () => {
    const notFound = NOT_FOUND_ADDRESS.slice(1);

    expect(buildRoutes('es').map((route) => route.path)).toContain(notFound);
    expect(buildRoutes('en').map((route) => route.path)).not.toContain(notFound);
    expect(buildRoutes('pt').map((route) => route.path)).not.toContain(notFound);
  });

  it('links an English page to its English address', async () => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter(buildRoutes('en')),
        { provide: LANGUAGE, useValue: 'en' },
        { provide: TitleStrategy, useExisting: PageMetadataStrategy },
      ],
    });

    await RouterTestingHarness.create('/what-to-automate');

    const { origin } = TestBed.inject(DOCUMENT).location;
    expect(linkHrefs('link[rel="canonical"]')).toEqual([`${origin}/en/what-to-automate`]);
  });
});
