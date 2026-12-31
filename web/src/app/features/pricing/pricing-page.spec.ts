import { ApplicationRef, LOCALE_ID } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ContactDraftStore } from '../../core/contact-draft/contact-draft-store';
import { FunnelCounter } from '../../core/funnel/funnel-counter';
import { PACKAGE_CATALOG, PackageTerms, PRICE_CURRENCY } from '../../core/pricing/package-catalog';
import { PACKAGE_TERMS, PRODUCTION_BUILD } from '../../core/pricing/package-tokens';
import { PACKAGE_TEXTS, PACKAGES_CONTENT } from '../../content/packages-content';
import { SITE_CONTENT } from '../../content/site-content';
import { formatPrice } from '../../shared/ui/price-card/package-view';
import { PricingPage } from './pricing-page';

function render(
  options: { locale?: string; terms?: readonly PackageTerms[]; production?: boolean } = {},
): HTMLElement {
  TestBed.configureTestingModule({
    providers: [
      provideRouter([{ path: '**', children: [] }]),
      { provide: LOCALE_ID, useValue: options.locale ?? 'es' },
      { provide: PACKAGE_TERMS, useValue: options.terms ?? PACKAGE_CATALOG },
      { provide: PRODUCTION_BUILD, useValue: options.production ?? false },
    ],
  });
  const fixture: ComponentFixture<PricingPage> = TestBed.createComponent(PricingPage);
  fixture.detectChanges();
  return fixture.nativeElement as HTMLElement;
}

const { labels } = PACKAGES_CONTENT;

describe('PricingPage', () => {
  afterEach(() => vi.restoreAllMocks());
  let element: HTMLElement;

  beforeEach(() => {
    element = render();
  });

  it('says in three lines before the prices what is paid, and in full after them', () => {
    const summary = element.querySelector('app-pay-summary') as HTMLElement;
    const full = element.querySelector('.shared') as HTMLElement;
    const firstCard = element.querySelector('app-price-card') as Element;

    for (const { when, what } of PACKAGES_CONTENT.pay.short) {
      expect(summary.textContent).toContain(`${when} ${what}`);
    }
    for (const { title, what } of [PACKAGES_CONTENT.pay.monthly, PACKAGES_CONTENT.pay.usage]) {
      expect(full.textContent).toContain(title);
      expect(full.textContent).toContain(what);
    }
    expect(full.textContent).toContain(PACKAGES_CONTENT.nonRefundable);
    expect(summary.compareDocumentPosition(firstCard)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    expect(firstCard.compareDocumentPosition(full)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
  });

  it('lists everything that the one-time payment buys', () => {
    const items = [...element.querySelectorAll('.shared .bought li')];

    expect(items.map((item) => item.textContent?.trim())).toEqual(PACKAGES_CONTENT.pay.once.items);
  });

  it('marks the package that adds to the one before it', () => {
    const [enquiry, appointment] = cards();
    expect(enquiry.querySelector('.fact--adds')).toBeNull();
    expect(appointment.querySelector('.fact--adds')).not.toBeNull();
    expect(appointment.textContent).toContain(PACKAGE_TEXTS.appointment.includes[0]);
  });

  it('states the rounds of changes once, for every package', () => {
    const shared = element.querySelector('.shared')?.textContent ?? '';
    expect(shared).toContain(PACKAGES_CONTENT.roundsShort);
    expect(shared).toContain(PACKAGES_CONTENT.payment);
    for (const card of cards()) {
      expect(card.textContent).not.toContain(PACKAGES_CONTENT.roundsShort);
    }
  });

  it('puts what is paid before the request button, with payments not refundable', () => {
    for (const card of element.querySelectorAll('app-price-card')) {
      const button = card.querySelector('a[appbutton]') as Element;
      const price = card.querySelector('.price-line') as Element;
      const refund = Array.from(card.querySelectorAll('dd')).find((item) =>
        item.textContent?.includes(PACKAGES_CONTENT.nonRefundable),
      ) as Element;
      expect(price.compareDocumentPosition(refund)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
      expect(refund.compareDocumentPosition(button)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
      expect(refund.closest('details')).toBeNull();
    }
  });

  it('lets the yellow field hold the packages, each price once in them', () => {
    const field = element.querySelector('.on-yellow') as HTMLElement;

    expect(field.querySelectorAll('app-price-card')).toHaveLength(PACKAGE_CATALOG.length);
    expect(element.querySelector('.price-index')).toBeNull();
  });

  it('says what stops without support before the first request button', () => {
    const summary = element.querySelector('app-pay-summary')?.textContent ?? '';

    expect(summary).toContain('99');
    expect(summary).toContain('se apaga');
  });

  it('adds up the first year inside the card of each package', () => {
    ['USD 1.779', 'USD 2.179', 'USD 1.639'].forEach((total, index) => {
      expect(cards()[index].querySelector('.price-line .year')?.textContent).toContain(total);
    });
  });

  it('says each half beside every price, and in the terms when the agent is activated', () => {
    ['USD 345', 'USD 545', 'USD 275'].forEach((half, index) => {
      expect(cards()[index].querySelector('.price-line .halves')?.textContent).toContain(
        `${half} al empezar y ${half} en la entrega`,
      );
    });
    const terms = element.querySelector('#payments-and-changes')?.textContent ?? '';
    expect(terms).toContain('El agente se activa cuando recibimos la segunda mitad.');
    expect(terms).toContain('Lo pagado no se devuelve.');
  });

  it('adds the WhatsApp cost to the first year only of the packages that use it', () => {
    const years = cards().map((card) => card.querySelector('.year')?.textContent ?? '');

    expect(years[0]).toContain('más el consumo de IA y WhatsApp.');
    expect(years[1]).toContain('más el consumo de IA y WhatsApp.');
    expect(years[2]).toContain('más el consumo de IA.');
    expect(years[2]).not.toContain('WhatsApp');
  });

  it('counts the choice of a package', () => {
    const count = vi
      .spyOn(TestBed.inject(FunnelCounter), 'count')
      .mockImplementation(() => undefined);

    element.querySelector<HTMLAnchorElement>('app-price-card a[appbutton]')?.click();

    expect(count.mock.calls).toEqual([['packageSelected']]);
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

  it('shows one card for each package, named by its heading', () => {
    expect(cards()).toHaveLength(PACKAGE_CATALOG.length);
    for (const card of cards()) {
      const heading = card.querySelector('h2');
      expect(card.getAttribute('aria-labelledby')).toBe(heading?.id);
    }
  });

  it('shows the price with its currency and "one time" right under the summary', () => {
    PACKAGE_CATALOG.forEach((terms, index) => {
      const line = cards()[index].querySelector('.price-line')?.textContent ?? '';
      expect(line).toContain(formatPrice(terms.price ?? 0, 'es'));
      expect(line).toContain(PRICE_CURRENCY);
      expect(line).toContain(PACKAGES_CONTENT.oneTime);
      expect(cards()[index].querySelector('.price-line .visually-hidden')?.textContent).toContain(
        labels.price,
      );
    });
  });

  it('shows includes, delivery, payments and monthly costs, with exclusions and what to provide folded', () => {
    PACKAGE_CATALOG.forEach((terms, index) => {
      const card = cards()[index];
      const text = PACKAGE_TEXTS[terms.id];
      expect(factOf(card, labels.includes).textContent).toContain(text.includes[0]);
      expect(factOf(card, labels.delivery).textContent).toContain(`${terms.deliveryBusinessDays}`);
      expect(factOf(card, labels.payments).textContent).toContain(PACKAGES_CONTENT.nonRefundable);
      expect(factOf(card, labels.monthly).textContent).toContain(
        text.usesWhatsApp
          ? PACKAGES_CONTENT.monthlyWithWhatsApp
          : PACKAGES_CONTENT.monthlyWithoutWhatsApp,
      );
      const details = card.querySelector('details');
      expect(details?.hasAttribute('open')).toBe(false);
      expect(details?.textContent).toContain(text.excludes[0]);
      expect(details?.textContent).toContain(text.provides[0]);
    });
  });

  it('shows the same facts in the same order in every package', () => {
    const [first, ...others] = cards().map(labelsOf);
    expect(first).toEqual([
      labels.payments,
      labels.delivery,
      labels.includes,
      labels.monthly,
      labels.excludes,
      labels.provides,
    ]);
    for (const order of others) {
      expect(order).toEqual(first);
    }
  });

  it('links the payment terms and the monthly costs to one section each, and the sections exist', () => {
    const hrefs = Array.from(element.querySelectorAll('.shared a')).map((link) =>
      link.getAttribute('href'),
    );
    expect(hrefs).toHaveLength(2);
    for (const card of cards()) {
      expect(card.querySelector('details dd a')?.getAttribute('href')).toContain('#monthly-costs');
    }
    expect(element.querySelector('#payments-and-changes h2')?.textContent).toContain(
      PACKAGES_CONTENT.terms.heading,
    );
    expect(element.querySelector('#monthly-costs')).not.toBeNull();
  });

  it('keeps the long texts out of the cards and states them once in the page', () => {
    for (const card of cards()) {
      expect(card.textContent).not.toContain(PACKAGES_CONTENT.terms.payments[2]);
      expect(card.textContent).not.toContain(PACKAGES_CONTENT.terms.changes[2]);
    }
    const terms = element.querySelector('#payments-and-changes')?.textContent ?? '';
    for (const line of [...PACKAGES_CONTENT.terms.payments, ...PACKAGES_CONTENT.terms.changes]) {
      expect(terms).toContain(line);
    }
    expect(terms).toContain(PACKAGES_CONTENT.terms.payments[0]);
  });

  it('shows the support plan once, as the first row of what the customer pays each month', () => {
    const work = SITE_CONTENT.pricing.monthlyCosts.work;
    const section = element.querySelector('#monthly-costs');
    expect((section?.textContent ?? '').split(work.support.price).length - 1).toBe(1);
    const firstArticle = element.querySelector('#monthly-costs article');
    expect(firstArticle?.textContent).toContain(work.support.price);
  });

  it('states in the card that payments are not refundable and who is paid each month, per package', () => {
    const [enquiry, , documents] = cards();
    expect(factOf(documents, labels.payments).textContent).toContain(
      PACKAGES_CONTENT.nonRefundable,
    );
    const enquiryMonthly = factOf(enquiry, labels.monthly).textContent ?? '';
    const documentsMonthly = factOf(documents, labels.monthly).textContent ?? '';
    expect(enquiryMonthly).toContain('Meta');
    expect(enquiryMonthly).toContain('99');
    expect(documentsMonthly).not.toContain('Meta');
    expect(documentsMonthly).toContain('99');
    expect(factOf(enquiry, labels.payments).textContent).toContain(PACKAGES_CONTENT.nonRefundable);
  });

  it('promises no refund anywhere in the page', () => {
    const text = (element.textContent ?? '').replaceAll('Lo pagado no se devuelve', '');
    expect(text).not.toMatch(/reembols(?!ables?\b)|devolv|devuelv|devoluci/i);
    expect(element.textContent).toContain(PACKAGES_CONTENT.terms.payments[1]);
  });

  it('shows the sample support report and how to cancel support', () => {
    const report = element.querySelector('app-support-report')?.textContent ?? '';
    const { heading, sample, cancel } = SITE_CONTENT.pricing.supportReport;
    for (const text of [heading, sample.notice, cancel.heading, ...cancel.steps, cancel.notice]) {
      expect(report).toContain(text);
    }
  });

  it('says that every customer pays the same amount, from any country', () => {
    expect(element.textContent).toContain(PACKAGES_CONTENT.payment);
  });

  it('answers a task that fits no package in its own section with a link to the form', () => {
    expect(element.textContent).toContain(PACKAGES_CONTENT.outsideScope.text);
    const links = Array.from(element.querySelectorAll('a')).filter(
      (link) => link.textContent?.trim() === PACKAGES_CONTENT.outsideScope.label,
    );
    expect(links).toHaveLength(1);
  });

  it('leaves a message with the package name for the contact form', async () => {
    const store = TestBed.inject(ContactDraftStore);
    const button = Array.from(cards()[1].querySelectorAll('a')).find(
      (link) => link.textContent?.trim() === PACKAGES_CONTENT.request.label,
    );
    button?.click();
    await TestBed.inject(ApplicationRef).whenStable();
    expect(store.read()?.message).toBe(
      PACKAGES_CONTENT.request.message(PACKAGE_TEXTS[PACKAGE_CATALOG[1].id].name),
    );
  });
});

describe('PricingPage requests', () => {
  const requestFrom = async (index: number) => {
    const link = Array.from(
      document.querySelectorAll('app-price-card')[index].querySelectorAll('a'),
    ).find((item) => item.textContent?.trim() === PACKAGES_CONTENT.request.label);
    link?.click();
    await TestBed.inject(ApplicationRef).whenStable();
  };

  it('keeps a draft that the visitor already wrote and adds the package line after it', async () => {
    render();
    const store = TestBed.inject(ContactDraftStore);
    store.save({ message: 'My own words', startedAt: 1 });
    await requestFrom(0);
    const line = PACKAGES_CONTENT.request.message(PACKAGE_TEXTS[PACKAGE_CATALOG[0].id].name);
    expect(store.read()?.message).toBe(`My own words\n${line}`);
    expect(store.read()?.startedAt).toBe(1);
    await requestFrom(0);
    expect(store.read()?.message).toBe(`My own words\n${line}`);
  });
});

describe('PricingPage prices', () => {
  it.each([
    ['es', 'USD 1.090'],
    ['en', 'USD 1,090'],
    ['pt', 'USD 1.090'],
  ])('writes 1,090 in %s as %s', (locale, expected) => {
    const element = render({ locale });
    const prices = Array.from(element.querySelectorAll('.price')).map((item) => item.textContent);
    expect(prices).toContain(expected);
  });

  it('does not publish a package without a price in a production build', () => {
    const unpriced: PackageTerms = { id: 'documents', price: null, deliveryBusinessDays: 7 };
    const element = render({ terms: [PACKAGE_CATALOG[0], unpriced], production: true });
    expect(element.querySelectorAll('app-price-card')).toHaveLength(1);
  });

  it('shows a package without a price in development, to review it', () => {
    const unpriced: PackageTerms = { id: 'documents', price: null, deliveryBusinessDays: 7 };
    const element = render({ terms: [PACKAGE_CATALOG[0], unpriced], production: false });
    expect(element.querySelectorAll('app-price-card')).toHaveLength(2);
    expect(element.textContent).toContain(PACKAGES_CONTENT.unavailable);
  });
});
