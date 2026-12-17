import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { buildRoutes } from '../../app.routes';
import { SITE_CONTENT } from '../../content/site-content';
import { CHOSEN_LANGUAGE_KEY, LANGUAGE } from '../i18n/language';
import { Language } from '../i18n/site-addresses';
import { LanguagePicker } from './language-picker';

async function renderPicker(language: Language, url: string): Promise<HTMLElement> {
  TestBed.configureTestingModule({
    providers: [provideRouter(buildRoutes(language)), { provide: LANGUAGE, useValue: language }],
  });
  await RouterTestingHarness.create(url);
  const fixture = TestBed.createComponent(LanguagePicker);
  await fixture.whenStable();
  return fixture.nativeElement as HTMLElement;
}

function links(picker: HTMLElement): [string | null, string | null][] {
  return [...picker.querySelectorAll('a')].map((link) => [
    link.getAttribute('hreflang'),
    link.getAttribute('href'),
  ]);
}

describe('Language picker', () => {
  afterEach(() => {
    localStorage.clear();
  });

  it('links the current page to its address in the other languages', async () => {
    const picker = await renderPicker('es', '/precios');

    expect(links(picker)).toEqual([
      ['en', '/en/pricing'],
      ['pt', '/pt/precos'],
    ]);
    expect(picker.querySelector('[aria-current="page"]')?.getAttribute('lang')).toBe('es');
  });

  it('works the same from another language', async () => {
    const picker = await renderPicker('pt', '/o-que-automatizar');

    expect(links(picker)).toEqual([
      ['es', '/que-automatizar'],
      ['en', '/en/what-to-automate'],
    ]);
  });

  it('leads to each home from the not-found page', async () => {
    const picker = await renderPicker('en', '/unknown-address');

    expect(links(picker)).toEqual([
      ['es', '/'],
      ['pt', '/pt'],
    ]);
  });

  it('says that it saves the choice', async () => {
    const picker = await renderPicker('es', '/');

    expect(picker.textContent).toContain(SITE_CONTENT.languagePicker.note);
  });

  it('saves the language that the visitor chooses', async () => {
    const picker = await renderPicker('es', '/');
    const english = picker.querySelector<HTMLAnchorElement>('a[hreflang="en"]');
    // The test stays on this page: jsdom does not load another one.
    english?.addEventListener('click', (event) => event.preventDefault());

    english?.click();

    expect(localStorage.getItem(CHOSEN_LANGUAGE_KEY)).toBe('en');
  });

  it('saves nothing until the visitor chooses', async () => {
    await renderPicker('pt', '/');

    expect(localStorage.getItem(CHOSEN_LANGUAGE_KEY)).toBeNull();
  });
});
