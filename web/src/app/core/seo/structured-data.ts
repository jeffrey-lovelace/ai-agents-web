import { DOCUMENT } from '@angular/common';
import { inject, Injectable, LOCALE_ID } from '@angular/core';
import { PACKAGE_TEXTS } from '../../content/packages-content';
import { SITE_CONTENT } from '../../content/site-content';
import { LANGUAGE } from '../i18n/language';
import { addressOf, PageKey } from '../i18n/site-addresses';
import { MONTHLY_SUPPORT, PRICE_CURRENCY, publishedPackages } from '../pricing/package-catalog';
import { priceGuideQuestions } from '../pricing/price-guide-questions';
import { PACKAGE_TERMS, PRODUCTION_BUILD } from '../pricing/package-tokens';
import { SiteOrigin } from './site-origin';

/** UN/CEFACT code of a month. */
const MONTH_UNIT = 'MON';

/**
 * Describes a page to search engines in schema.org words (JSON-LD). It only repeats what the page shows.
 * A data block is never run, so the Content Security Policy does not apply to it.
 */
@Injectable({ providedIn: 'root' })
export class StructuredData {
  private readonly document = inject(DOCUMENT);
  private readonly language = inject(LANGUAGE);
  private readonly locale = inject(LOCALE_ID);
  private readonly origin = inject(SiteOrigin).value;
  private readonly terms = publishedPackages(inject(PACKAGE_TERMS), inject(PRODUCTION_BUILD));

  update(page: PageKey | undefined): void {
    this.document.head.querySelector('script[type="application/ld+json"]')?.remove();
    if (!page) {
      return;
    }
    const nodes = this.graphOf(page);
    if (nodes.length === 0) {
      return;
    }
    const script = this.document.createElement('script');
    script.setAttribute('type', 'application/ld+json');
    // Escaped so that no text can close the element.
    script.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@graph': nodes,
    }).replaceAll('<', '\\u003c');
    this.document.head.appendChild(script);
  }

  private graphOf(page: PageKey): object[] {
    if (page === 'home') {
      return [this.organization(), this.website()];
    }
    if (page === 'priceGuide') {
      return [this.priceGuide()];
    }
    return page === 'pricing' ? this.services() : [];
  }

  private priceGuide() {
    const { title, description } = SITE_CONTENT.pages.priceGuide;
    return {
      '@type': 'FAQPage',
      name: title,
      description,
      url: this.urlOf('priceGuide'),
      inLanguage: this.language,
      mainEntity: priceGuideQuestions(this.terms, this.locale).map(({ question, answer }) => ({
        '@type': 'Question',
        name: question,
        acceptedAnswer: { '@type': 'Answer', text: answer },
      })),
    };
  }

  private organization() {
    return {
      '@type': 'Organization',
      '@id': `${this.origin}/#organization`,
      name: SITE_CONTENT.brandName,
      url: `${this.origin}/`,
      logo: `${this.origin}/brand/logo-mark.svg`,
    };
  }

  private website() {
    return {
      '@type': 'WebSite',
      name: SITE_CONTENT.brandName,
      url: `${this.origin}/`,
      inLanguage: this.language,
    };
  }

  /**
   * One service per package on sale. The package price and the monthly support are components of one
   * price, because both are needed: without the support the agent stops.
   */
  private services(): object[] {
    const { labels, pay } = SITE_CONTENT.pricing.packages;
    return this.terms.flatMap(({ id, price }) => {
      if (price === null) {
        return [];
      }
      const url = `${this.urlOf('pricing')}#package-${id}`;
      return [
        {
          '@type': 'Service',
          name: PACKAGE_TEXTS[id].name,
          description: PACKAGE_TEXTS[id].summary,
          url,
          provider: this.organization(),
          offers: {
            '@type': 'Offer',
            url,
            priceSpecification: {
              '@type': 'CompoundPriceSpecification',
              priceCurrency: PRICE_CURRENCY,
              priceComponent: [
                {
                  '@type': 'UnitPriceSpecification',
                  name: labels.price,
                  price,
                  priceCurrency: PRICE_CURRENCY,
                },
                {
                  '@type': 'UnitPriceSpecification',
                  name: pay.monthly.title,
                  price: MONTHLY_SUPPORT.priceMonthly,
                  priceCurrency: PRICE_CURRENCY,
                  unitCode: MONTH_UNIT,
                  // The first month comes with the package.
                  billingStart: 1,
                },
              ],
            },
          },
        },
      ];
    });
  }

  private urlOf(page: PageKey): string {
    return `${this.origin}${addressOf(page, this.language)}`;
  }
}
