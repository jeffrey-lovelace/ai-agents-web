import { Component, LOCALE_ID, inject, isDevMode } from '@angular/core';
import { PACKAGE_CATALOG, publishedPackages } from '../../core/pricing/package-catalog';
import { PACKAGE_TEXTS } from '../../content/packages-content';
import { SITE_CONTENT } from '../../content/site-content';
import { CallToAction } from '../../shared/ui/call-to-action/call-to-action';
import { PageHeader } from '../../shared/ui/page-header/page-header';
import { buildPackageView } from '../../shared/ui/price-card/package-view';
import { PriceCard } from '../../shared/ui/price-card/price-card';
import { SectionHeading } from '../../shared/ui/section-heading/section-heading';
import { MonthlyCosts } from './monthly-costs';

@Component({
  selector: 'app-pricing-page',
  imports: [CallToAction, MonthlyCosts, PageHeader, PriceCard, SectionHeading],
  template: `
    <app-page-header [heading]="page.heading" [intro]="page.intro" />
    <div class="section container">
      <div class="packages">
        @for (view of views; track view.id) {
          <app-price-card [view]="view" [priceLabel]="packages.labels.price" />
        }
      </div>
      <p class="note">{{ packages.payment }}</p>
      <h2 class="outside">{{ packages.outsideScope.heading }}</h2>
      <p class="note">{{ packages.outsideScope.text }}</p>
    </div>
    <div class="section container">
      <app-section-heading [heading]="packages.support.heading" [intro]="packages.support.intro" />
      <dl class="support">
        <dt>{{ packages.support.priceLabel }}</dt>
        <dd>{{ packages.support.priceText }}</dd>
        <dt>{{ packages.support.coversLabel }}</dt>
        <dd>
          <ul>
            @for (item of packages.support.covers; track item) {
              <li>{{ item }}</li>
            }
          </ul>
        </dd>
        <dt>{{ packages.support.withoutLabel }}</dt>
        <dd>{{ packages.support.without }}</dd>
      </dl>
    </div>
    <div class="section container">
      <app-monthly-costs [costs]="pricing.monthlyCosts" />
    </div>
    <app-call-to-action />
  `,
  styles: `
    .packages {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(min(100%, 18rem), 1fr));
      align-items: start;
      gap: var(--space-6);
    }

    .note {
      margin-top: var(--space-6);
      color: var(--text-muted);
    }

    .outside {
      margin-top: var(--space-8);
      font-size: var(--text-xl);
    }

    .outside + .note {
      margin-top: var(--space-2);
    }

    .support {
      display: grid;
      gap: var(--space-2);
      overflow-wrap: anywhere;
    }

    .support dt {
      font-weight: 680;
    }

    .support dd {
      margin: 0 0 var(--space-3);
      color: var(--text-muted);
    }

    .support ul {
      padding-left: var(--space-5);
      list-style: disc;
    }
  `,
})
export class PricingPage {
  protected readonly page = SITE_CONTENT.pages.pricing;
  protected readonly pricing = SITE_CONTENT.pricing;
  protected readonly packages = SITE_CONTENT.pricing.packages;
  protected readonly views = publishedPackages(PACKAGE_CATALOG, !isDevMode()).map((terms) =>
    buildPackageView(terms, PACKAGE_TEXTS[terms.id], this.packages, inject(LOCALE_ID)),
  );
}
