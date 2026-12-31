import { DOCUMENT } from '@angular/common';
import { PLATFORM_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { SITE_CONTENT } from '../../content/site-content';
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

  it('prices each package as the catalog does, together with the monthly support', () => {
    configure();

    const offers = graphOf('pricing').map((service) => service['offers']);

    expect(offers).toEqual(
      PACKAGE_CATALOG.map(({ price }) =>
        expect.objectContaining({
          priceSpecification: expect.objectContaining({
            '@type': 'CompoundPriceSpecification',
            priceComponent: [
              expect.objectContaining({ price, priceCurrency: 'USD' }),
              expect.objectContaining({
                price: MONTHLY_SUPPORT.priceMonthly,
                unitCode: 'MON',
                billingStart: 1,
              }),
            ],
          }),
        }),
      ),
    );
    // A price on the offer itself would read as the whole cost.
    for (const offer of offers) {
      expect(offer).not.toHaveProperty('price');
    }
  });

  it('describes the price guide with its title, description and questions', () => {
    configure();

    const [guide] = graphOf('priceGuide');

    expect(guide).toEqual(
      expect.objectContaining({
        '@type': 'FAQPage',
        name: SITE_CONTENT.pages.priceGuide.title,
        description: SITE_CONTENT.pages.priceGuide.description,
        url: `${ORIGIN_PLACEHOLDER}/pt/quanto-custa-agente-ia-whatsapp`,
      }),
    );
    expect(guide['mainEntity']).toHaveLength(2);
  });

  it('leaves out a package without a price', () => {
    configure([{ id: 'enquiry', price: null, deliveryBusinessDays: 10 }]);

    TestBed.inject(StructuredData).update('pricing');

    expect(blocks()).toEqual([]);
  });

  it('writes no data for a page that shows nothing to describe', () => {
    configure();

    TestBed.inject(StructuredData).update('services');

    expect(blocks()).toEqual([]);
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
