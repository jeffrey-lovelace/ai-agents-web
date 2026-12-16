import { TestBed } from '@angular/core/testing';
import { Meta, Title } from '@angular/platform-browser';
import { provideRouter, TitleStrategy } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from './app.routes';
import { SITE_CONTENT } from './content/site-content';
import { PageMetadataStrategy } from './core/seo/page-metadata-strategy';

const { pages } = SITE_CONTENT;

describe('Site pages', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter(routes),
        { provide: TitleStrategy, useExisting: PageMetadataStrategy },
      ],
    });
  });

  it.each([
    ['/', pages.home],
    ['/servicios', pages.services],
    ['/demos', pages.demos],
    ['/precios', pages.pricing],
    ['/contacto', pages.contact],
    ['/unknown-address', pages.notFound],
  ])('renders %s with its heading and metadata', async (url, page) => {
    const harness = await RouterTestingHarness.create(url);

    const headings = harness.routeNativeElement?.querySelectorAll('h1');
    expect(headings?.length).toBe(1);
    expect(headings?.[0].textContent).toContain(page.heading);
    expect(TestBed.inject(Title).getTitle()).toBe(`${page.title} | ${SITE_CONTENT.brandName}`);
    expect(TestBed.inject(Meta).getTag('name="description"')?.content).toBe(page.description);
  });
});
