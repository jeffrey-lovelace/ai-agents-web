import { DOCUMENT } from '@angular/common';
import { PLATFORM_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { LANGUAGE } from '../i18n/language';
import { ORIGIN_PLACEHOLDER, PageKey } from '../i18n/site-addresses';
import { MONTHLY_SUPPORT, PACKAGE_CATALOG, PackageTerms } from '../pricing/package-catalog';
import { PACKAGE_TERMS, PRODUCTION_BUILD } from '../pricing/package-tokens';
import { StructuredData } from './structured-data';

interface Node {
  readonly '@type': string;
  readonly [property: string]: unknown;
}

describe('Structured data', () => {
  function configure(terms: readonly PackageTerms[] = PACKAGE_CATALOG): void {
    TestBed.configureTestingModule({
      providers: [
        { provide: PLATFORM_ID, useValue: 'server' },
        { provide: LANGUAGE, useValue: 'pt' },
        { provide: PACKAGE_TERMS, useValue: terms },
        { provide: PRODUCTION_BUILD, useValue: true },
      ],
    });
  }

  function blocks(): Element[] {
    const head = TestBed.inject(DOCUMENT).head;
    return [...head.querySelectorAll('script[type="application/ld+json"]')];
  }

  function graphOf(page: PageKey): Node[] {
    TestBed.inject(StructuredData).update(page);
    expect(blocks().length).toBe(1);
    return JSON.parse(blocks()[0].textContent ?? '')['@graph'] as Node[];
  }

  const typesOf = (nodes: Node[]) => nodes.map((node) => node['@type']);

  it('names the business and the site on the home page', () => {
    configure();

    const nodes = graphOf('home');

    expect(typesOf(nodes)).toEqual(['Organization', 'WebSite']);
    expect(nodes[0]['url']).toBe(`${ORIGIN_PLACEHOLDER}/`);
  });

  it('offers each package at the price of the catalog, with the support as a monthly add-on', () => {
    configure();

    const services = graphOf('pricing').filter((node) => node['@type'] === 'Service');

    expect(services.map((service) => service['offers'])).toEqual(
      PACKAGE_CATALOG.map(({ price }) =>
        expect.objectContaining({
          price,
          priceCurrency: 'USD',
          addOn: expect.objectContaining({
            priceSpecification: expect.objectContaining({
              price: MONTHLY_SUPPORT.priceMonthly,
              unitCode: 'MON',
            }),
          }),
        }),
      ),
    );
  });

  it('leaves out a package without a price', () => {
    configure([{ id: 'enquiry', price: null, deliveryBusinessDays: 10 }]);

    expect(typesOf(graphOf('pricing'))).toEqual(['BreadcrumbList']);
  });

  it('leads from the home of the language to an inner page', () => {
    configure();

    const [trail] = graphOf('services');

    expect(trail['itemListElement']).toEqual([
      expect.objectContaining({ position: 1, item: `${ORIGIN_PLACEHOLDER}/pt` }),
      expect.objectContaining({ position: 2, item: `${ORIGIN_PLACEHOLDER}/pt/servicos` }),
    ]);
  });

  it('states no reviews, ratings, phone, address or location', () => {
    configure();

    for (const page of ['home', 'pricing'] as const) {
      graphOf(page);
      expect(blocks()[0].textContent).not.toMatch(
        /review|rating|telephone|address|location|areaServed/i,
      );
    }
  });

  it('removes the data of the page before on a page without any', () => {
    configure();
    graphOf('home');

    TestBed.inject(StructuredData).update(undefined);

    expect(blocks()).toEqual([]);
  });
});
