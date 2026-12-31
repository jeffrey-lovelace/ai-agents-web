import { DOCUMENT } from '@angular/common';
import { LOCALE_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { routes } from '../../app.routes';
import { PACKAGE_TEXTS } from '../../content/packages-content';
import { SITE_CONTENT } from '../../content/site-content';
import { MARKET_RANGES, MARKET_READ_ON } from '../../core/pricing/market-ranges';
import {
  firstYearTotal,
  MONTHLY_SUPPORT,
  PACKAGE_CATALOG,
} from '../../core/pricing/package-catalog';
import { PACKAGE_TERMS, PRODUCTION_BUILD } from '../../core/pricing/package-tokens';
import { formatPrice } from '../../shared/ui/price-card/package-view';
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

  const faqData = () =>
    TestBed.inject(DOCUMENT).head.querySelector('script[type="application/ld+json"]');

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

  it('does not say that a package is paid in one payment', () => {
    const { element } = render();

    expect(element.textContent).not.toContain(SITE_CONTENT.pricing.packages.oneTime);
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

  it('writes as FAQ data exactly the questions and answers that it shows', () => {
    const { element } = render();
    const data = JSON.parse(faqData()?.textContent ?? '{}');
    const shown = [...element.querySelectorAll('.questions h3')].map((node) => [
      node.textContent,
      node.nextElementSibling?.textContent,
    ]);

    expect(data['@type']).toBe('FAQPage');
    expect(
      (data.mainEntity as { name: string; acceptedAnswer: { text: string } }[]).map((item) => [
        item.name,
        item.acceptedAnswer.text,
      ]),
    ).toEqual(shown);
    expect(shown).toHaveLength(content.faq.others.length + 1);
  });

  it('does not quote a chat package that has no price', () => {
    const { element } = render(withoutPrice('enquiry'));

    expect(element.querySelectorAll('.questions h3')).toHaveLength(content.faq.others.length);
  });

  it('removes the FAQ data when the visitor leaves the page', () => {
    const { fixture } = render();

    fixture.destroy();

    expect(faqData()).toBeNull();
  });
});
