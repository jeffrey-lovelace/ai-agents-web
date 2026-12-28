import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PackagesContent } from '../../content/site-content.model';
import { PageLinkPipe } from '../../core/i18n/page-link';
import {
  COSTS_SECTION,
  PackageView,
  PAYMENTS_SECTION,
} from '../../shared/ui/price-card/package-view';

/** What is paid exactly, for any of the packages, before their prices. */
@Component({
  selector: 'app-shared-terms',
  imports: [PageLinkPipe, RouterLink],
  template: `
    <div class="shared">
      <h2>{{ packages().pay.heading }}</h2>
      <ol>
        <li>
          <h3>{{ packages().pay.once.title }}</h3>
          <p>{{ packages().pay.once.what }}</p>
          <ul class="bought">
            @for (item of packages().pay.once.items; track item) {
              <li>{{ item }}</li>
            }
          </ul>
        </li>
        <li>
          <h3>{{ packages().pay.monthly.title }}</h3>
          <p>{{ packages().pay.monthly.what }}</p>
        </li>
        <li>
          <h3>{{ packages().pay.usage.title }}</h3>
          <p>{{ packages().pay.usage.what }}</p>
        </li>
      </ol>
      <h3>{{ packages().pay.firstYear.heading }}</h3>
      <ul class="years">
        @for (view of views(); track view.id) {
          @if (view.firstYear; as year) {
            <li>
              {{ view.name }}: <strong>{{ year.total }}</strong> = {{ year.sum }}, {{ year.usage }}.
            </li>
          }
        }
      </ul>
      <p>
        <strong>{{ packages().nonRefundable }}.</strong>
        {{ packages().roundsShort }}. {{ packages().payment }}
      </p>
      <ul class="more">
        <li>
          <a
            class="standalone-link"
            [routerLink]="'pricing' | pageLink"
            [fragment]="paymentsSection"
            >{{ packages().paymentTermsLink }}</a
          >
        </li>
        <li>
          <a
            class="standalone-link"
            [routerLink]="'pricing' | pageLink"
            [fragment]="costsSection"
            >{{ packages().monthlyLink }}</a
          >
        </li>
      </ul>
    </div>
  `,
  styles: `
    :host {
      display: block;
    }

    /* What is paid, on the yellow itself and before the prices. */
    .shared {
      display: grid;
      gap: var(--space-3);
      padding-bottom: var(--space-4);
      line-height: 1.45;
    }

    .shared h2 {
      font-size: var(--text-xl);
    }

    .shared h3 {
      font-size: var(--text-base);
    }

    .shared a {
      color: inherit;
    }

    .shared ol {
      display: grid;
      gap: var(--space-4) var(--space-8);
      counter-reset: payment;
    }

    .shared ol > li {
      display: grid;
      align-content: start;
      gap: var(--space-1);
      padding-top: var(--space-3);
      border-top: 3px solid var(--color-ink);
    }

    .shared ol h3::before {
      counter-increment: payment;
      content: counter(payment) '. ';
    }

    .bought {
      padding-left: var(--space-5);
      list-style: disc;
    }

    .shared p {
      max-width: 60ch;
    }

    .more {
      display: flex;
      flex-wrap: wrap;
      gap: 0 var(--space-6);
    }

    @media (min-width: 48rem) {
      .shared ol {
        grid-template-columns: repeat(3, 1fr);
      }
    }
  `,
})
export class SharedTerms {
  readonly packages = input.required<PackagesContent>();
  readonly views = input.required<readonly PackageView[]>();
  protected readonly costsSection = COSTS_SECTION;
  protected readonly paymentsSection = PAYMENTS_SECTION;
}
