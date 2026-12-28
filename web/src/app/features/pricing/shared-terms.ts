import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PackagesContent } from '../../content/site-content.model';
import { PageLinkPipe } from '../../core/i18n/page-link';
import { COSTS_SECTION, PAYMENTS_SECTION } from '../../shared/ui/price-card/package-view';

/** What is paid for any of the packages, said once before them. */
@Component({
  selector: 'app-shared-terms',
  imports: [PageLinkPipe, RouterLink],
  template: `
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

    /* What no package repeats, on the yellow itself and tight, so that the large prices stay close. */
    .shared {
      display: grid;
      gap: var(--space-2);
      padding-bottom: var(--space-2);
      font-size: var(--text-sm);
      line-height: 1.45;
    }

    .shared h2 {
      font-size: var(--text-lg);
    }

    .shared a {
      color: inherit;
    }

    .shared dl {
      display: grid;
      gap: var(--space-1) var(--space-8);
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
export class SharedTerms {
  readonly packages = input.required<PackagesContent>();
  protected readonly costsSection = COSTS_SECTION;
  protected readonly paymentsSection = PAYMENTS_SECTION;
}
