import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import {
  PACKAGE_CATALOG,
  MONTHLY_SUPPORT,
  PRICE_CURRENCY,
} from '../../core/pricing/package-catalog';
import { PACKAGE_TEXTS, PACKAGES_CONTENT } from '../../content/packages-content';
import { buildPackageView, formatPrice } from '../../shared/ui/price-card/package-view';
import { PricingPage } from './pricing-page';

describe('PricingPage', () => {
  let fixture: ComponentFixture<PricingPage>;
  let element: HTMLElement;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    fixture = TestBed.createComponent(PricingPage);
    fixture.detectChanges();
    element = fixture.nativeElement as HTMLElement;
  });

  const cards = () => Array.from(element.querySelectorAll<HTMLElement>('app-price-card'));
  const labelsOf = (card: HTMLElement) =>
    Array.from(card.querySelectorAll('dt')).map((term) => term.textContent?.trim());
  const factOf = (card: HTMLElement, label: string): HTMLElement => {
    const term = Array.from(card.querySelectorAll('dt')).find(
      (item) => item.textContent?.trim() === label,
    );
    const fact = term?.closest<HTMLElement>('.fact');
    if (!fact) {
      throw new Error(`Missing fact: ${label}`);
    }
    return fact;
  };

  it('shows one card for each package of the catalog', () => {
    expect(cards()).toHaveLength(PACKAGE_CATALOG.length);
  });

  it('shows the price with its currency, the facts and the refund rule of each package', () => {
    const { labels } = PACKAGES_CONTENT;
    PACKAGE_CATALOG.forEach((terms, index) => {
      const card = cards()[index];
      const text = PACKAGE_TEXTS[terms.id];
      expect(factOf(card, labels.price).textContent).toContain(PRICE_CURRENCY);
      expect(factOf(card, labels.price).textContent).toContain(
        formatPrice(terms.price ?? 0, 'es').replace(`${PRICE_CURRENCY} `, ''),
      );
      expect(factOf(card, labels.includes).textContent).toContain(text.includes[0]);
      expect(factOf(card, labels.excludes).textContent).toContain(text.excludes[0]);
      expect(factOf(card, labels.provides).textContent).toContain(text.provides[0]);
      expect(factOf(card, labels.delivery).textContent).toContain(`${terms.deliveryBusinessDays}`);
      expect(factOf(card, labels.rounds).textContent).toContain(PACKAGES_CONTENT.roundsText);
      expect(factOf(card, labels.refund).textContent).toContain(PACKAGES_CONTENT.refund[0]);
    });
  });

  it('shows the same facts in the same order in every package', () => {
    const [first, ...others] = cards().map(labelsOf);
    expect(first).toEqual([
      ...Object.values(PACKAGES_CONTENT.labels).slice(0, 1),
      PACKAGES_CONTENT.labels.includes,
      PACKAGES_CONTENT.labels.excludes,
      PACKAGES_CONTENT.labels.provides,
      PACKAGES_CONTENT.labels.delivery,
      PACKAGES_CONTENT.labels.rounds,
      PACKAGES_CONTENT.labels.monthly,
      PACKAGES_CONTENT.labels.refund,
    ]);
    for (const labels of others) {
      expect(labels).toEqual(first);
    }
  });

  it('keeps the one-time price apart from the monthly costs and says who is paid', () => {
    const card = cards()[0];
    const price = factOf(card, PACKAGES_CONTENT.labels.price).textContent ?? '';
    const monthly = factOf(card, PACKAGES_CONTENT.labels.monthly);
    expect(price).toContain(PACKAGES_CONTENT.labels.oneTime);
    expect(price).not.toContain(`${MONTHLY_SUPPORT.priceMonthly}`);
    expect(monthly.textContent).toContain(`${MONTHLY_SUPPORT.priceMonthly}`);
    expect(monthly.textContent).toContain('Meta');
    expect(monthly.textContent).toContain('proveedor de IA');
  });

  it('does not charge the WhatsApp cost to the package that has no WhatsApp', () => {
    const documents = cards()[PACKAGE_CATALOG.findIndex((terms) => terms.id === 'documents')];
    expect(factOf(documents, PACKAGES_CONTENT.labels.monthly).textContent).not.toContain('Meta');
  });

  it('puts every value inside the fact with its label, so nothing floats away from it', () => {
    for (const card of cards()) {
      expect(card.querySelectorAll('dl > .fact > dt + dd')).toHaveLength(labelsOf(card).length);
    }
  });

  it('says how a task that fits no package is answered, without a custom quote', () => {
    expect(element.textContent).toContain(PACKAGES_CONTENT.outsideScope.text);
  });

  it('says that every customer pays the same amount and how BNB customers pay', () => {
    expect(element.textContent).toContain(PACKAGES_CONTENT.payment);
  });

  it('describes the monthly support as a separate plan', () => {
    expect(element.textContent).toContain(PACKAGES_CONTENT.support.priceText);
    expect(element.textContent).toContain(PACKAGES_CONTENT.support.without);
  });
});

describe('buildPackageView', () => {
  it('shows a message instead of a price while the owner has not set it', () => {
    const view = buildPackageView(
      { id: 'documents', price: null, deliveryBusinessDays: 7 },
      PACKAGE_TEXTS.documents,
      PACKAGES_CONTENT,
      'es',
    );
    expect(view.price).toBe(PACKAGES_CONTENT.unavailable);
  });

  it('writes the amount for the language of the page', () => {
    expect(formatPrice(1090, 'en')).toBe('USD 1,090');
    expect(formatPrice(1090, 'pt')).toMatch(/^USD 1\.090$/);
  });
});
