import { provideHttpClient } from '@angular/common/http';
import { readFileSync } from 'node:fs';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from './app.routes';
import { NOT_FOUND_CONTENT } from './content/multilingual-content';
import { SITE_CONTENT } from './content/site-content';
import { SiteFooter } from './core/layout/site-footer';
import { SiteHeader } from './core/layout/site-header';

// Offers of a call or a meeting, in Spanish, English and Portuguese.
const LIVE_CONTACT = new RegExp(
  [
    'llamada|ll[aá]m[ae]nos|reuni[oó]n|videoconferencia|tel[eé]fono|\\bhabl(?:ar|emos)\\b|conversemos',
    '\\bzoom\\b|agenda(?:r)? (?:una|tu) ',
    '\\bcall(?:s|ing)?\\b|\\bmeeting|\\bphone|\\btalk|\\bvideo ?conference|\\bbook (?:a|your) ',
    'liga[çc][ãa]o|\\bligue|reuni[ãa]o|telefone|videochamada|\\bconvers(?:ar|emos)\\b|\\bfal(?:ar|e) com',
  ].join('|'),
  'i',
);

/** The translated texts, which the tests do not render: the build puts them in the other sites. */
function translations(language: string): string[] {
  const file = readFileSync(`src/locale/messages.${language}.xlf`, 'utf8');
  return [...file.matchAll(/<target>([\s\S]*?)<\/target>/g)].map(([, target]) => target);
}

describe('Support in writing only', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideRouter(routes)] });
  });

  it('has no text that offers a call or a meeting', () => {
    expect(JSON.stringify([SITE_CONTENT, NOT_FOUND_CONTENT])).not.toMatch(LIVE_CONTACT);
  });

  it.each(['en', 'pt'])(
    'has no translation into %s that offers a call or a meeting',
    (language) => {
      const texts = translations(language);

      expect(texts.length).toBeGreaterThan(0);
      expect(texts.filter((text) => LIVE_CONTACT.test(text))).toEqual([]);
    },
  );

  it.each([
    'Book a call with us',
    'Schedule a meeting',
    'Call us',
    'Agende uma reunião',
    'Ligue para nós',
    'Fale com a gente por telefone',
  ])('recognizes "%s" as an offer of a call or a meeting', (text) => {
    expect(text).toMatch(LIVE_CONTACT);
  });

  it.each(routes.filter(({ path }) => path !== '**').map(({ path }) => `/${path}`))(
    'offers no call or meeting in %s',
    async (url) => {
      const harness = await RouterTestingHarness.create(url);
      await harness.fixture.whenStable();

      const text = harness.routeNativeElement?.textContent;
      expect(text).toBeTruthy();
      expect(text).not.toMatch(LIVE_CONTACT);
    },
  );

  it.each([
    ['header', SiteHeader],
    ['footer', SiteFooter],
  ])('offers no call or meeting in the %s', async (_, component) => {
    const fixture = TestBed.createComponent<unknown>(component);
    await fixture.whenStable();

    expect((fixture.nativeElement as HTMLElement).textContent).not.toMatch(LIVE_CONTACT);
  });
});
