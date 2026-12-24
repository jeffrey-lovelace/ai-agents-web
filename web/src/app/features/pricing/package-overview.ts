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
            <span
              >{{ view.name }} <small>{{ view.deliveryShort }}</small></span
            >
            <strong>{{ view.price }}</strong>
          </a>
        </li>
      }
    </ul>
    <div class="shared">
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

    .price-index {
      margin-bottom: var(--space-8);
      border-top: 3px solid var(--color-ink);
    }

    .price-index a {
      display: flex;
      flex-wrap: wrap;
      gap: 0 var(--space-4);
      align-items: center;
      justify-content: space-between;
      min-height: 3.25rem;
      border-bottom: 1px solid var(--color-line);
    }

    .price-index small {
      display: block;
      color: var(--text-muted);
      font-size: var(--text-sm);
    }

    .price-index strong {
      color: var(--color-ink);
      font-size: var(--text-lg);
      font-stretch: var(--width-display);
      font-variant-numeric: tabular-nums;
      white-space: nowrap;
    }

    /* Side by side the columns already compare: the short list is for a narrow screen. */
    @media (max-width: 40rem) {
      .price-index {
        margin-bottom: var(--space-4);
      }
    }

    @media (min-width: 60rem) {
      .price-index {
        display: none;
      }
    }

    /* What no package repeats, above all of them. */
    .shared {
      display: grid;
      gap: var(--space-3);
      margin-bottom: var(--space-6);
      padding: var(--space-6);
      border-radius: var(--radius);
      background: var(--color-pine-100);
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
