import { DOCUMENT } from '@angular/common';
import { LOCALE_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { routes } from '../../app.routes';
import { PACKAGE_TEXTS } from '../../content/packages-content';
import { SITE_CONTENT } from '../../content/site-content';
import { MARKET_BANDS } from '../../core/pricing/market-bands';
import { MONTHLY_SUPPORT, PACKAGE_CATALOG } from '../../core/pricing/package-catalog';
import { PACKAGE_TERMS, PRODUCTION_BUILD } from '../../core/pricing/package-tokens';
import { formatPrice } from '../../shared/ui/price-card/package-view';
import { PriceGuidePage } from './price-guide-page';

describe('PriceGuidePage', () => {
  function render(production = true) {
    TestBed.configureTestingModule({
      providers: [
        provideRouter(routes),
        { provide: LOCALE_ID, useValue: 'es' },
        { provide: PRODUCTION_BUILD, useValue: production },
      ],
    });
    const fixture = TestBed.createComponent(PriceGuidePage);
    fixture.detectChanges();
    return { fixture, element: fixture.nativeElement as HTMLElement };
  }

  function jsonLd(): { '@graph': Record<string, unknown>[] } {
    const block = TestBed.inject(DOCUMENT).head.querySelector('script[type="application/ld+json"]');
    return JSON.parse(block?.textContent ?? '{}');
  }

  it('shows the price of every package from the catalog, not a retyped one', () => {
    const { element } = render();
    for (const terms of PACKAGE_CATALOG) {
      const card = [...element.querySelectorAll('.packages article')].find((item) =>
        item.textContent?.includes(PACKAGE_TEXTS[terms.id].name),
      );
      expect(card?.textContent, terms.id).toContain(formatPrice(terms.price ?? 0, 'es'));
    }
  });

  it('shows the support price from the catalog', () => {
    const { element } = render();
    expect(element.querySelector('aside')?.textContent).toContain(
      formatPrice(MONTHLY_SUPPORT.priceMonthly, 'es'),
    );
  });

  it('does not show a package that has no price in production', () => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter(routes),
        { provide: PRODUCTION_BUILD, useValue: true },
        {
          provide: PACKAGE_TERMS,
          useValue: PACKAGE_CATALOG.map((terms) =>
            terms.id === 'documents' ? { ...terms, price: null } : terms,
          ),
        },
      ],
    });
    const fixture = TestBed.createComponent(PriceGuidePage);
    fixture.detectChanges();

    const cards = fixture.nativeElement.querySelectorAll('.packages article');
    expect(cards).toHaveLength(PACKAGE_CATALOG.length - 1);
  });

  it('says where our prices stand in the market', () => {
    const { element } = render();
    const { heading, text } = SITE_CONTENT.priceGuide.market.placement;
    const prices = {
      enquiry: formatPrice(690, 'es'),
      appointment: formatPrice(1090, 'es'),
      support: formatPrice(MONTHLY_SUPPORT.priceMonthly, 'es'),
    };

    expect(element.textContent).toContain(heading);
    expect(element.textContent).toContain(text(prices));
  });

  it('shows what is paid every month', () => {
    const { element } = render();
    const block = element.querySelector('app-monthly-costs');

    expect(block?.textContent).toContain(SITE_CONTENT.pricing.monthlyCosts.messages.name);
  });

  it('does not quote or place a chat package that has no price', () => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter(routes),
        {
          provide: PACKAGE_TERMS,
          useValue: PACKAGE_CATALOG.map((terms) =>
            terms.id === 'enquiry' ? { ...terms, price: null } : terms,
          ),
        },
      ],
    });
    const fixture = TestBed.createComponent(PriceGuidePage);
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;

    const { faq, market } = SITE_CONTENT.priceGuide;
    expect(element.textContent).not.toContain(market.placement.heading);
    const names = jsonLd()['@graph'].find((node) => node['@type'] === 'FAQPage')?.['mainEntity'];
    expect((names as { name: string }[]).map((question) => question.name)).toEqual(
      faq.others.map((question) => question.question),
    );
  });

  it('gives the article the headline that the page shows', () => {
    const { element } = render();
    const article = jsonLd()['@graph'].find((node) => node['@type'] === 'Article');

    expect(article?.['headline']).toBe(element.querySelector('h1')?.textContent?.trim());
  });

  it('gives every market figure a link to its source and the date of the source', () => {
    const { element } = render();
    const links = [...element.querySelectorAll<HTMLAnchorElement>('app-market-comparison a')];
    const figures = MARKET_BANDS.flatMap((band) => band.figures);

    expect(links.map((link) => link.getAttribute('href'))).toEqual(
      figures.map((figure) => figure.source.url),
    );
    const items = [...element.querySelectorAll('app-market-comparison .figures li')];
    expect(items).toHaveLength(figures.length);
    for (const item of items) {
      expect(item.textContent).toMatch(/20\d\d/);
    }
  });

  it('labels every market figure', () => {
    for (const figure of MARKET_BANDS.flatMap((band) => band.figures)) {
      expect(SITE_CONTENT.priceGuide.market.figures[figure.id], figure.id).toBeTruthy();
    }
  });

  it('has one h1, then sections with h2 and no skipped level', () => {
    const { element } = render();
    const levels = [...element.querySelectorAll('h1, h2, h3')].map((node) =>
      Number(node.tagName.slice(1)),
    );
    expect(levels.filter((level) => level === 1)).toHaveLength(1);
    levels.forEach((level, index) => {
      expect(level - (levels[index - 1] ?? 1)).toBeLessThanOrEqual(1);
    });
  });

  it('leads to the packages, the guide and the contact form', () => {
    const { element } = render();
    const hrefs = [...element.querySelectorAll('a')].map((link) => link.getAttribute('href'));
    expect(hrefs).toContain('/precios');
    expect(hrefs).toContain('/que-automatizar');
    expect(hrefs).toContain('/contacto');
  });

  it('writes the structured data with the same questions that it shows', () => {
    const { element } = render();
    const graph = jsonLd()['@graph'];
    const faq = graph.find((node) => node['@type'] === 'FAQPage');
    const names = (faq?.['mainEntity'] as { name: string }[]).map((question) => question.name);

    expect(names.length).toBeGreaterThan(0);
    for (const name of names) {
      expect(element.textContent).toContain(name);
    }
    expect(graph.find((node) => node['@type'] === 'Article')).toMatchObject({
      publisher: { name: SITE_CONTENT.brandName },
    });
  });

  it('removes the structured data when the visitor leaves the page', () => {
    const { fixture } = render();

    fixture.destroy();

    expect(
      TestBed.inject(DOCUMENT).head.querySelector('script[type="application/ld+json"]'),
    ).toBeNull();
  });
});
