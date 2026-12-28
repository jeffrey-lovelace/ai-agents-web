import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PackagesContent } from '../../content/site-content.model';
import { PageLinkPipe } from '../../core/i18n/page-link';
import {
  COSTS_SECTION,
  PackageView,
  PAYMENTS_SECTION,
} from '../../shared/ui/price-card/package-view';

/** What comes before the packages: their prices in a short list and what is paid for any of them. */
@Component({
  selector: 'app-package-overview',
  imports: [PageLinkPipe, RouterLink],
  template: `
    <ul class="price-index">
      @for (view of views(); track view.id) {
        <li>
          <a [routerLink]="'pricing' | pageLink" [fragment]="'package-' + view.id">
            <span class="name display"
              >{{ view.name }} <small>{{ view.deliveryShort }}</small></span
            >
            <strong class="display">{{ view.price }}</strong>
          </a>
        </li>
      }
    </ul>
    <div class="shared piece">
      <h2>{{ packages().sharedHeading }}</h2>
      <dl>
        @for (line of packages().money; track line.when) {
          <div>
            <dt>{{ line.when }}</dt>
            <dd>{{ line.what }}</dd>
          </div>
        }
      </dl>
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

    /* The prices of the page, large enough to compare at a glance. */
    .price-index {
      margin-bottom: var(--space-8);
      border-top: 3px solid var(--color-ink);
    }

    .price-index a {
      display: flex;
      flex-wrap: wrap;
      gap: var(--space-2) var(--space-6);
      align-items: center;
      justify-content: space-between;
      padding-block: clamp(1rem, 2.5vw, 1.75rem);
      border-bottom: 3px solid var(--color-ink);
      color: inherit;
      text-decoration: none;
    }

    .name {
      text-decoration: underline;
      text-decoration-thickness: 2px;
      font-size: clamp(1.375rem, 2.6vw, 2.5rem);
    }

    .price-index small {
      display: block;
      font-family: var(--font-family);
      font-size: var(--text-base);
      font-stretch: var(--width-text);
      font-weight: 500;
      letter-spacing: 0;
      line-height: 1.6;
    }

    .price-index strong {
      font-size: clamp(2.375rem, 5.4vw, 5.25rem);
      white-space: nowrap;
    }

    /* What no package repeats, right under the prices. */
    .shared {
      display: grid;
      gap: var(--space-3);
    }

    .shared h2 {
      font-size: var(--text-lg);
    }

    .shared dl {
      display: grid;
      gap: var(--space-3) var(--space-8);
      margin: 0;
    }

    .shared dt {
      font-weight: 680;
    }

    .shared dd {
      margin: 0;
    }

    .shared p {
      max-width: none;
    }

    .more {
      display: flex;
      flex-wrap: wrap;
      gap: 0 var(--space-6);
    }

    @media (min-width: 48rem) {
      .shared dl {
        grid-template-columns: repeat(3, 1fr);
      }
    }
  `,
})
export class PackageOverview {
  readonly views = input.required<readonly PackageView[]>();
  readonly packages = input.required<PackagesContent>();
  protected readonly costsSection = COSTS_SECTION;
  protected readonly paymentsSection = PAYMENTS_SECTION;
}
