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
  PriceRange,
  providerCount,
  providersStartingBelow,
  setupBounds,
} from '../../core/pricing/market-bands';
import { MONTHLY_SUPPORT, PACKAGE_CATALOG } from '../../core/pricing/package-catalog';
import { LATAM_OFFERS } from '../../core/pricing/latam-offers';
import { EXCHANGE_RATE_SOURCE } from '../../core/pricing/exchange-rates';
import {
  compareTotals,
  COMPARED_MONTHS,
  offerTotal,
  ownTotal,
} from '../../core/pricing/total-cost';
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

  it('counts the providers that cost less and more than each package at each term', () => {
    const { element } = render();
    const words = SITE_CONTENT.priceGuide.totals;

    comparisons(element).forEach((comparison, index) => {
      const price = [690, 1090][index];
      const offers = LATAM_OFFERS.filter((offer) => index === 0 || offer.booking);
      for (const months of COMPARED_MONTHS) {
        const ours = ownTotal(price, months);
        expect(comparison.textContent).toContain(
          words.summary(months, formatPrice(ours, 'es'), compareTotals(offers, ours, months)),
        );
      }
      const providers = providerCount({ figures: offers });
      const below = providersStartingBelow({ figures: offers }, price);
      const install = below * 2 > providers ? words.installDearer : words.installOther;
      expect(comparison.textContent).toContain(install(providers, below, formatPrice(price, 'es')));
    });
  });

  it('lists every offer with a total beside ours, and only booking offers for appointments', () => {
    const { element } = render();
    const [enquiry, appointment] = comparisons(element).map((comparison) =>
      [...comparison.querySelectorAll('tbody tr')].map((row) => ({
        link: row.querySelector('a')?.getAttribute('href') ?? null,
        totals: [...row.querySelectorAll('td')].map((cell) => cell.textContent?.trim()),
      })),
    );
    const computed = LATAM_OFFERS.filter((offer) => offerTotal(offer, 12) !== null);

    expect(enquiry).toHaveLength(computed.length + 1);
    expect(appointment).toHaveLength(computed.filter((offer) => offer.booking).length + 1);
    expect(enquiry.find((row) => row.link === null)?.totals).toEqual(['888', '1.779', '2.967']);
    const simphony = enquiry.find((row) => row.link?.includes('simphony'));
    expect(simphony?.totals).toEqual(['1.500', '4.191', '7.779']);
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
      SITE_CONTENT.priceGuide.market.dateText.updated(formatDay('2026-12-05', 'es')),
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
