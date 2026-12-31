import { DOCUMENT } from '@angular/common';
import { LOCALE_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { routes } from '../../app.routes';
import { PACKAGE_TEXTS } from '../../content/packages-content';
import { SITE_CONTENT } from '../../content/site-content';
import {
  GUIDE_REVIEWED_ON,
  inUsd,
  MARKET_BANDS,
  monthlyBounds,
  providerCount,
  PriceRange,
  setupBounds,
} from '../../core/pricing/market-bands';
import {
  firstYearTotal,
  MONTHLY_SUPPORT,
  PACKAGE_CATALOG,
} from '../../core/pricing/package-catalog';
import { LATAM_OFFERS } from '../../core/pricing/latam-offers';
import { EXCHANGE_RATE_SOURCE } from '../../core/pricing/exchange-rates';
import { PACKAGE_TERMS, PRODUCTION_BUILD } from '../../core/pricing/package-tokens';
import { formatPrice } from '../../shared/ui/price-card/package-view';
import { formatDay, formatRange } from './price-guide-format';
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

  it('shows the one-time price, the monthly fee and the first year together', () => {
    const { element } = render();
    const { monthlyExtra, oneTime } = SITE_CONTENT.pricing.packages;
    const cards = [...element.querySelectorAll('.packages article')];

    PACKAGE_CATALOG.forEach((terms, index) => {
      const text = cards[index].textContent;
      expect(text).toContain(oneTime);
      expect(text).toContain(monthlyExtra(formatPrice(MONTHLY_SUPPORT.priceMonthly, 'es')));
      expect(text).toContain(formatPrice(firstYearTotal(terms.price ?? 0), 'es'));
    });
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

  const comparisons = (element: HTMLElement) => [
    ...element.querySelectorAll('app-total-comparison'),
  ];

  it('leads with what a customer pays in all, before our prices', () => {
    const { element } = render();
    const headings = [...element.querySelectorAll('h2')].map((node) => node.textContent?.trim());

    expect(headings[0]).toBe(SITE_CONTENT.priceGuide.totals.heading);
    expect(element.textContent).toContain(
      SITE_CONTENT.priceGuide.totals.method(MONTHLY_SUPPORT.includedMonths + 1),
    );
  });

  it('publishes these counts of providers for each package and term', () => {
    const { element } = render();
    const words = SITE_CONTENT.priceGuide.totals;
    const counts = (
      providers: number,
      cheaper: number,
      startingCheaper: number,
      dearer: number,
    ) => ({
      providers,
      cheaper,
      startingCheaper,
      dearer,
    });
    const [enquiry, appointment] = comparisons(element).map((node) => node.textContent);

    expect(enquiry).toContain(words.installDearer(29, 19, formatPrice(690, 'es')));
    expect(enquiry).toContain(words.summary(3, formatPrice(888, 'es'), counts(25, 6, 8, 11)));
    expect(enquiry).toContain(words.summary(12, formatPrice(1779, 'es'), counts(25, 5, 8, 12)));
    expect(enquiry).toContain(words.summary(24, formatPrice(2967, 'es'), counts(25, 4, 8, 13)));
    expect(appointment).toContain(words.installDearer(15, 11, formatPrice(1090, 'es')));
    expect(appointment).toContain(words.summary(3, formatPrice(1288, 'es'), counts(12, 6, 3, 3)));
    expect(appointment).toContain(words.summary(12, formatPrice(2179, 'es'), counts(12, 3, 3, 6)));
    expect(appointment).toContain(words.summary(24, formatPrice(3367, 'es'), counts(12, 3, 3, 6)));
  });

  it('says in each row who pays the AI', () => {
    const { element } = render();
    const { ai } = SITE_CONTENT.priceGuide.totals;

    for (const row of element.querySelectorAll('app-total-comparison tbody tr:not(.ours)')) {
      expect(Object.values(ai).some((text) => row.textContent?.includes(text))).toBe(true);
    }
  });

  it('shows the range, the summary and the exchange rate of the market', () => {
    const { element } = render();
    const { bands, exchangeNote, range } = SITE_CONTENT.priceGuide.market;
    const cards = [...element.querySelectorAll('app-market-comparison article')];

    MARKET_BANDS.forEach((band, index) => {
      const headline = cards[index].querySelector('.range')?.textContent;
      expect(headline).toContain(formatRange(setupBounds(band), 'es', range));
      expect(headline).toContain(formatRange(monthlyBounds(band) as PriceRange, 'es', range));
      expect(cards[index].textContent).toContain(bands[band.id].summary);
    });
    const exchange = element.querySelector('app-market-comparison .exchange');
    expect(exchange?.textContent).toContain(
      exchangeNote(formatDay(EXCHANGE_RATE_SOURCE.date, 'es')),
    );
    expect(exchange?.querySelector('a')?.getAttribute('href')).toBe(EXCHANGE_RATE_SOURCE.url);
  });

  it('shows the country, the monthly price and the published amounts of each offer', () => {
    const { element } = render();
    const { range, published } = SITE_CONTENT.priceGuide.market;
    const items = [...element.querySelectorAll('app-market-comparison article:nth-of-type(2) li')];
    const countries = new Intl.DisplayNames('es', { type: 'region' });

    expect(items).toHaveLength(LATAM_OFFERS.length);
    LATAM_OFFERS.forEach((offer, index) => {
      const text = items[index].textContent?.replace(/\s+/g, ' ');
      const tidy = (value: string) => value.replace(/\s+/g, ' ');
      expect(text, offer.id).toContain(`(${countries.of(offer.country ?? '')})`);
      const { monthly } = inUsd(offer);
      if (monthly) {
        expect(text, offer.id).toContain(tidy(formatRange(monthly, 'es', range)));
      }
      if (offer.currency) {
        for (const amounts of [offer.setup, offer.monthly]) {
          if (amounts) {
            const original = formatRange(amounts, 'es', range, offer.currency);
            expect(text, offer.id).toContain(tidy(published(original)));
          }
        }
      }
    });
  });

  it('does not ask for a monthly fee that the provider calls optional', () => {
    const { element } = render();
    const { optional } = SITE_CONTENT.priceGuide.market.notes;
    const latech = [...element.querySelectorAll('app-market-comparison li')].find((item) =>
      item.textContent?.includes('Latech'),
    );

    expect(latech?.textContent).toContain(optional);
  });

  it('calls a band a range only with three providers or more', () => {
    const { element } = render();
    const { count } = SITE_CONTENT.priceGuide.market;
    const cards = [...element.querySelectorAll('app-market-comparison article')];

    MARKET_BANDS.forEach((band, index) => {
      const words = band.id === 'latam' ? count.range : count.few;
      expect(cards[index].textContent, band.id).toContain(
        words(band.figures.length, providerCount(band)),
      );
    });
  });

  it('shows the answers, the date of the review and the update date of a source', () => {
    const { element } = render();
    const { faq, updatedLabel } = SITE_CONTENT.priceGuide;
    const answers = [...element.querySelectorAll('.questions p')].map((node) => node.textContent);

    for (const question of faq.others) {
      expect(answers).toContain(question.answer);
    }
    expect(answers).toHaveLength(faq.others.length + 1);
    expect(element.querySelector('.updated')?.textContent).toBe(
      updatedLabel(formatDay(GUIDE_REVIEWED_ON, 'es')),
    );
    expect(element.querySelector('app-market-comparison')?.textContent).toContain(
      SITE_CONTENT.priceGuide.market.dateText.updated(formatDay('2026-12-23', 'es')),
    );
  });

  it('gives the structured data the address of the page', () => {
    render();
    const article = jsonLd()['@graph'].find((node) => node['@type'] === 'Article');
    const origin = TestBed.inject(DOCUMENT).location.origin;

    expect(article?.['mainEntityOfPage']).toMatchObject({
      '@id': `${origin}/cuanto-cuesta-agente-ia-whatsapp`,
    });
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

    const { faq } = SITE_CONTENT.priceGuide;
    expect(comparisons(element)).toHaveLength(1);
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
    const links = [
      ...element.querySelectorAll<HTMLAnchorElement>('app-market-comparison article a'),
    ];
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
