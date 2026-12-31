import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HOME_CONTENT } from '../../content/home-content';
import { PageLinkPipe } from '../../core/i18n/page-link';
import {
  COSTS_SECTION,
  PackageView,
  PAYMENTS_SECTION,
} from '../../shared/ui/price-card/package-view';

/** The prices on the yellow that the sphere leaves, with what is paid and when right under them. */
@Component({
  selector: 'app-home-prices',
  imports: [PageLinkPipe, RouterLink],
  template: `
    <h2>{{ text.heading }}</h2>
    <ul class="packages">
      @for (view of views(); track view.id) {
        <li>
          <h3>
            <a [routerLink]="'pricing' | pageLink" [fragment]="'package-' + view.id">{{
              view.name
            }}</a>
          </h3>
          <p class="when">
            <span class="visually-hidden">{{ view.delivery.label }}: </span
            >{{ view.delivery.values[0] }}
          </p>
          <p class="price">{{ view.price }}</p>
          @if (view.halves) {
            <p class="halves">{{ view.halves }}</p>
          }
          <p class="monthly">{{ view.monthlyNote }}</p>
          @if (view.firstYear; as year) {
            <p class="year">
              <strong>{{ year.label }} {{ year.total }}</strong> = {{ year.sum }}, {{ year.usage }}.
            </p>
          }
        </li>
      }
    </ul>
    <div class="terms">
      @for (term of text.terms; track term.when) {
        <p>
          <strong>{{ term.when }}</strong> {{ term.what }}
        </p>
      }
    </div>
    <p class="more">
      <a [routerLink]="'pricing' | pageLink" [fragment]="paymentsSection">{{
        text.conditionsLink
      }}</a>
      <a [routerLink]="'pricing' | pageLink" [fragment]="costsSection">{{ text.monthlyLink }}</a>
    </p>
  `,
  styles: `
    :host {
      display: block;
      color: var(--color-ink);
    }

    h2,
    h3 {
      font-stretch: var(--width-stage);
      font-weight: 750;
      line-height: 1;
      letter-spacing: -0.03em;
    }

    h2 {
      max-width: 10ch;
      font-size: var(--text-stage-prices);
    }

    .packages {
      margin-top: clamp(2.25rem, 6vw, 5rem);
    }

    li {
      display: grid;
      grid-template-columns: minmax(0, 1fr) auto;
      gap: var(--space-2) var(--space-8);
      align-items: baseline;
      padding-block: var(--space-6);
      border-top: 3px solid var(--color-ink);
    }

    h3 {
      font-size: clamp(1.5rem, 2.6vw, 2.5rem);
      align-self: center;
    }

    a {
      color: inherit;
    }

    h3 a {
      display: inline-block;
      padding-block: var(--space-2);
      text-decoration-thickness: 2px;
    }

    .when {
      grid-row: 2;
      grid-column: 1 / -1;
      font-weight: 500;
    }

    .price {
      font-size: clamp(2.375rem, 5.4vw, 5.25rem);
      font-stretch: var(--width-stage);
      font-weight: 750;
      letter-spacing: -0.04em;
      line-height: 0.9;
      text-align: right;
      white-space: nowrap;
    }

    .halves,
    .monthly {
      grid-column: 1 / -1;
      justify-self: end;
      text-align: right;
      font-weight: 700;
    }

    .year {
      grid-column: 1 / -1;
      font-size: var(--text-sm);
    }

    .terms {
      display: grid;
      gap: var(--space-4) var(--space-12);
      padding-top: var(--space-6);
      border-top: 3px solid var(--color-ink);
    }

    .terms p {
      max-width: 38ch;
    }

    .more {
      display: flex;
      flex-wrap: wrap;
      gap: 0 var(--space-6);
      margin-top: var(--space-4);
    }

    .more a {
      display: inline-flex;
      align-items: center;
      min-height: 2.75rem;
      font-weight: 700;
    }

    :focus-visible {
      outline-color: var(--color-ink);
    }

    @media (min-width: 51.3125rem) {
      li {
        grid-template-columns: minmax(0, 1.3fr) minmax(0, 1fr) auto;
      }

      h3 {
        align-self: baseline;
      }

      .when {
        grid-row: auto;
        grid-column: auto;
      }

      .terms {
        grid-template-columns: repeat(3, minmax(0, 1fr));
      }
    }
  `,
})
export class HomePrices {
  readonly views = input.required<readonly PackageView[]>();
  protected readonly text = HOME_CONTENT.prices;
  protected readonly costsSection = COSTS_SECTION;
  protected readonly paymentsSection = PAYMENTS_SECTION;
}
