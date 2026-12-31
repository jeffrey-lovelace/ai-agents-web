import { DOCUMENT } from '@angular/common';
import { inject, Injectable } from '@angular/core';
import { PACKAGE_TEXTS } from '../../content/packages-content';
import { SITE_CONTENT } from '../../content/site-content';
import { LANGUAGE } from '../i18n/language';
import { addressOf, PageKey } from '../i18n/site-addresses';
import { MONTHLY_SUPPORT, PRICE_CURRENCY, publishedPackages } from '../pricing/package-catalog';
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
  private readonly origin = inject(SiteOrigin).value;
  private readonly terms = publishedPackages(inject(PACKAGE_TERMS), inject(PRODUCTION_BUILD));

  update(page: PageKey | undefined): void {
    this.document.head.querySelector('script[type="application/ld+json"]')?.remove();
    if (!page) {
      return;
    }
    const script = this.document.createElement('script');
    script.setAttribute('type', 'application/ld+json');
    // Escaped so that no text can close the element.
    script.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@graph': this.graphOf(page),
    }).replaceAll('<', '\\u003c');
    this.document.head.appendChild(script);
  }

  private graphOf(page: PageKey): object[] {
    if (page === 'home') {
      return [this.organization(), this.website()];
    }
    const services = page === 'pricing' ? this.services() : [];
    return [this.breadcrumbs(page), ...services];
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

  private breadcrumbs(page: PageKey) {
    const trail: readonly PageKey[] = ['home', page];
    return {
      '@type': 'BreadcrumbList',
      itemListElement: trail.map((step, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: SITE_CONTENT.pages[step].name,
        item: this.urlOf(step),
      })),
    };
  }

  /** One service per package on sale, with its one-time price and the monthly support added to it. */
  private services(): object[] {
    const { pay } = SITE_CONTENT.pricing.packages;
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
            price,
            priceCurrency: PRICE_CURRENCY,
            addOn: {
              '@type': 'Offer',
              name: pay.monthly.title,
              priceSpecification: {
                '@type': 'UnitPriceSpecification',
                price: MONTHLY_SUPPORT.priceMonthly,
                priceCurrency: PRICE_CURRENCY,
                unitCode: MONTH_UNIT,
              },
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
