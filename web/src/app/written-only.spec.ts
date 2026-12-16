import { provideHttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from './app.routes';
import { SITE_CONTENT } from './content/site-content';
import { SiteFooter } from './core/layout/site-footer';
import { SiteHeader } from './core/layout/site-header';

const LIVE_CONTACT =
  /llamada|ll[aá]m[ae]nos|reuni[oó]n|videoconferencia|tel[eé]fono|\bhabl(?:ar|emos)\b|conversemos|\bzoom\b|agenda(?:r)? (?:una|tu) /i;

describe('Support in writing only', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideRouter(routes)] });
  });

  it('has no text that offers a call or a meeting', () => {
    expect(JSON.stringify(SITE_CONTENT)).not.toMatch(LIVE_CONTACT);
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
