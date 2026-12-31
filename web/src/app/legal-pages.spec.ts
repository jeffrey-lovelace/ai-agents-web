import { TestBed } from '@angular/core/testing';
import { Meta } from '@angular/platform-browser';
import { provideRouter, TitleStrategy } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from './app.routes';
import { LEGAL_CONTENT } from './content/legal-content';
import { addressOf, DRAFT_PAGES, PageKey } from './core/i18n/site-addresses';
import { PACKAGE_CATALOG } from './core/pricing/package-catalog';
import { PageMetadataStrategy } from './core/seo/page-metadata-strategy';

describe('Legal pages', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter(routes),
        { provide: TitleStrategy, useExisting: PageMetadataStrategy },
      ],
    });
  });

  async function show(page: PageKey): Promise<HTMLElement> {
    const harness = await RouterTestingHarness.create(addressOf(page, 'es'));
    return harness.routeNativeElement as HTMLElement;
  }

  it.each(DRAFT_PAGES)('marks the %s draft and keeps it out of search results', async (page) => {
    const element = await show(page);

    expect(element.querySelector('[role="note"]')?.textContent).toContain(
      LEGAL_CONTENT.draftNotice,
    );
    expect(TestBed.inject(Meta).getTag('name="robots"')?.content).toBe('noindex');
    // What nobody has decided is a placeholder, which stops a prod release.
    expect(element.textContent).toContain('[[');
  });

  it('says once how long contact requests are kept, in the sentence the prod check reads', async () => {
    const page = await show('privacy');

    expect(page.querySelector('[data-retention]')?.textContent).toContain('12 meses');
    expect(page.textContent?.match(/12 meses/g)?.length).toBe(1);
  });

  it('sells at the prices of the catalog, with no refunds', async () => {
    const text = (await show('terms')).textContent?.replace(/[.,\s]/g, '') ?? '';

    for (const { price } of PACKAGE_CATALOG) {
      expect(text).toContain(`USD${price}`);
    }
    expect(text).toContain('Lospagosnosonreembolsables');
    expect(text).toContain('Sinopagaslasegundamitad');
  });
});
