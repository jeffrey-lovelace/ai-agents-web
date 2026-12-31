import { LOCALE_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { routes } from '../../app.routes';
import { PACKAGE_TEXTS } from '../../content/packages-content';
import { SITE_CONTENT } from '../../content/site-content';
import { MARKET_RANGES, MARKET_READ_ON } from '../../core/pricing/market-ranges';
import {
  firstYearTotal,
  paymentHalf,
  MONTHLY_SUPPORT,
  PACKAGE_CATALOG,
} from '../../core/pricing/package-catalog';
import { priceGuideQuestions } from '../../core/pricing/price-guide-questions';
import { PACKAGE_TERMS, PRODUCTION_BUILD } from '../../core/pricing/package-tokens';
import { formatPrice } from '../../shared/ui/price-card/package-view';
import { PricingPage } from '../pricing/pricing-page';
import { formatDay, formatRange } from './price-guide-format';
import { PriceGuidePage } from './price-guide-page';

const content = SITE_CONTENT.priceGuide;

describe('PriceGuidePage', () => {
  function render(terms = PACKAGE_CATALOG) {
    TestBed.configureTestingModule({
      providers: [
        provideRouter(routes),
        { provide: LOCALE_ID, useValue: 'es' },
        { provide: PRODUCTION_BUILD, useValue: true },
        { provide: PACKAGE_TERMS, useValue: terms },
      ],
    });
    const fixture = TestBed.createComponent(PriceGuidePage);
    fixture.detectChanges();
    return { fixture, element: fixture.nativeElement as HTMLElement };
  }

  const withoutPrice = (id: string) =>
    PACKAGE_CATALOG.map((terms) => (terms.id === id ? { ...terms, price: null } : terms));

  it('answers in order: our prices, the market, why, what to ask, what ours includes, questions', () => {
    const { element } = render();
    const headings = [...element.querySelectorAll('h2')].map((node) => node.textContent?.trim());

    expect(headings).toEqual(
      [content.ours, content.market, content.why, content.ask, content.scope, content.faq].map(
        (section) => section.heading,
      ),
    );
  });

  it('shows the catalog price, the monthly fee and the first year of every package together', () => {
    const { element } = render();
    const { monthlyExtra } = SITE_CONTENT.pricing.packages;
    const cards = [...element.querySelectorAll('.packages li')];

    expect(cards).toHaveLength(PACKAGE_CATALOG.length);
    PACKAGE_CATALOG.forEach((terms, index) => {
      const text = cards[index].textContent;
      expect(text).toContain(PACKAGE_TEXTS[terms.id].name);
      expect(text).toContain(formatPrice(terms.price ?? 0, 'es'));
      expect(text).toContain(monthlyExtra(formatPrice(MONTHLY_SUPPORT.priceMonthly, 'es')));
      expect(text).toContain(formatPrice(firstYearTotal(terms.price ?? 0), 'es'));
    });
  });

  it('says the two halves next to each price', () => {
    const { element } = render();
    const { halves } = SITE_CONTENT.pricing.packages;
    const cards = [...element.querySelectorAll('.packages li')];

    PACKAGE_CATALOG.forEach((terms, index) => {
      const half = formatPrice(paymentHalf(terms.price ?? 0), 'es');
      expect(cards[index].textContent).toContain(halves(half));
    });
  });

  it('does not show a package that has no price in production', () => {
    const { element } = render(withoutPrice('documents'));

    expect(element.querySelectorAll('.packages li')).toHaveLength(PACKAGE_CATALOG.length - 1);
  });

  it('shows each range of the market with the number of offers behind it', () => {
    const { element } = render();
    const segments = [...element.querySelectorAll('.segments li')];

    expect(segments).toHaveLength(MARKET_RANGES.length);
    MARKET_RANGES.forEach((range, index) => {
      const text = segments[index].textContent;
      expect(text).toContain(formatRange(range.installation, 'es', content.market.range));
      expect(text).toContain(formatRange(range.monthly, 'es', content.market.range));
      expect(text).toContain(content.market.offers(range.offers));
      if (range.estimates) {
        expect(text).toContain(content.market.estimates(range.estimates));
      }
    });
  });

  it('dates the market and says that ours is not the cheapest', () => {
    const { element } = render();
    const market = element.querySelector('.market')?.textContent;

    expect(market).toContain(content.market.intro(formatDay(MARKET_READ_ON, 'es')));
    for (const caveat of content.market.caveats) {
      expect(market).toContain(caveat);
    }
  });

  it('names and links no other company', () => {
    const { element } = render();
    const hrefs = [...element.querySelectorAll('a')].map((link) => link.getAttribute('href'));

    expect(hrefs).toEqual(['/precios', '/contacto']);
    expect(element.querySelector('table')).toBeNull();
  });

  it('shows exactly the questions that the structured data repeats', () => {
    const { element } = render();
    const shown = [...element.querySelectorAll('.questions h3')].map((node) => ({
      question: node.textContent,
      answer: node.nextElementSibling?.textContent,
    }));

    expect(shown).toEqual(priceGuideQuestions(PACKAGE_CATALOG, 'es'));
    expect(shown).toHaveLength(content.faq.others.length + 1);
  });

  it('is linked from the pricing page', () => {
    TestBed.configureTestingModule({ providers: [provideRouter(routes)] });
    const fixture = TestBed.createComponent(PricingPage);
    fixture.detectChanges();

    const link = (fixture.nativeElement as HTMLElement).querySelector(
      'a[href="/cuanto-cuesta-agente-ia-whatsapp"]',
    );

    expect(link?.textContent).toContain(SITE_CONTENT.pricing.packages.marketGuideLink);
  });

  it('does not quote a chat package that has no price', () => {
    const { element } = render(withoutPrice('enquiry'));

    expect(element.querySelectorAll('.questions h3')).toHaveLength(content.faq.others.length);
  });
});
