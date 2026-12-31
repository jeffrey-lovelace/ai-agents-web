import { Component, inject, input, LOCALE_ID, computed } from '@angular/core';
import { SITE_CONTENT } from '../../content/site-content';
import { LATAM_OFFERS, LatamOffer } from '../../core/pricing/latam-offers';
import { providerCount, providersStartingBelow } from '../../core/pricing/market-bands';
import {
  COMPARED_MONTHS,
  compareTotals,
  isStartingTotal,
  offerTotal,
} from '../../core/pricing/total-cost';
import { totalAfter } from '../../core/pricing/package-catalog';
import { formatPrice } from '../../shared/ui/price-card/package-view';
import { offerNotes } from './offer-notes';

interface Row {
  readonly id: string;
  readonly name: string;
  readonly url: string | null;
  readonly notes: readonly string[];
  readonly totals: readonly Total[];
}

interface Total {
  readonly amount: number;
  readonly from: boolean;
}

/** One of our packages against the offers of Latin America, by what a customer pays in all. */
export interface ComparedPackage {
  readonly name: string;
  readonly price: number;
  /** Only offers whose page lists appointment booking. */
  readonly booking: boolean;
}

/** Every provider with a computable total, ours among them, ordered by the middle term. */
@Component({
  selector: 'app-total-comparison',
  template: `
    <h3>{{ item().name }}</h3>
    <p>{{ install() }}</p>
    <ul>
      @for (line of summary(); track line) {
        <li>{{ line }}</li>
      }
    </ul>
    <table>
      <caption>
        {{
          content.caption(item().name)
        }}
      </caption>
      <thead>
        <tr>
          <th [attr.scope]="'col'">{{ content.provider }}</th>
          @for (months of terms; track months) {
            <th [attr.scope]="'col'">{{ content.months(months) }}</th>
          }
        </tr>
      </thead>
      <tbody>
        @for (row of rows(); track row.id) {
          <tr [class.ours]="row.url === null">
            <th [attr.scope]="'row'">
              @if (row.url) {
                <a [href]="row.url">{{ row.name }}</a>
              } @else {
                {{ row.name }}
              }
              @for (note of row.notes; track note) {
                <span class="note">{{ note }}</span>
              }
            </th>
            @for (total of row.totals; track $index) {
              <td>{{ cell(total) }}</td>
            }
          </tr>
        }
      </tbody>
    </table>
  `,
  styles: `
    :host {
      display: grid;
      align-content: start;
      gap: var(--space-3);
      min-width: 0;
    }

    h3 {
      font-size: var(--text-xl);
    }

    table {
      width: 100%;
      border-collapse: collapse;
      font-size: var(--text-sm);
    }

    caption {
      text-align: left;
      color: var(--text-muted);
      padding-bottom: var(--space-2);
    }

    th,
    td {
      padding: var(--space-2) var(--space-1);
      border-bottom: 1px solid var(--color-line);
      vertical-align: top;
      text-align: right;
    }

    th:first-child {
      text-align: left;
      overflow-wrap: anywhere;
    }

    .note {
      display: block;
      color: var(--text-muted);
      font-weight: 400;
    }

    .ours {
      background: var(--surface-muted);
      font-weight: 680;
    }
  `,
})
export class TotalComparison {
  readonly item = input.required<ComparedPackage>();
  private readonly locale = inject(LOCALE_ID);
  protected readonly content = SITE_CONTENT.priceGuide.totals;
  protected readonly terms = COMPARED_MONTHS;

  private readonly offers = computed(() =>
    LATAM_OFFERS.filter((offer) => !this.item().booking || offer.booking),
  );

  protected readonly install = computed(() => {
    const figures = { figures: this.offers() };
    const providers = providerCount(figures);
    const below = providersStartingBelow(figures, this.item().price);
    const words = below * 2 > providers ? this.content.installDearer : this.content.installOther;
    return words(providers, below, this.price(this.item().price));
  });

  protected readonly summary = computed(() =>
    this.terms.map((months) => {
      const ours = totalAfter(this.item().price, months);
      const counts = compareTotals(this.offers(), ours, months);
      return this.content.summary(months, this.price(ours), counts);
    }),
  );

  protected readonly rows = computed<readonly Row[]>(() => {
    const ours: Row = {
      id: 'ours',
      name: this.content.us,
      url: null,
      notes: [],
      totals: this.terms.map((months) => ({
        amount: totalAfter(this.item().price, months),
        from: false,
      })),
    };
    const theirs = this.offers().flatMap((offer) => this.rowOf(offer));
    return [...theirs, ours].sort((a, b) => a.totals[1].amount - b.totals[1].amount);
  });

  private rowOf(offer: LatamOffer): readonly Row[] {
    const totals = this.terms.flatMap((months) => {
      const amount = offerTotal(offer, months);
      return amount === null ? [] : [{ amount, from: isStartingTotal(offer, months) }];
    });
    if (totals.length < this.terms.length) {
      return [];
    }
    return [
      {
        id: offer.id,
        name: offer.source.publisher,
        url: offer.source.url,
        notes: [
          this.content.ai[offer.ai],
          ...offerNotes(offer, SITE_CONTENT.priceGuide.market.notes),
        ],
        totals,
      },
    ];
  }

  private price(amount: number): string {
    return formatPrice(amount, this.locale);
  }

  protected cell({ amount, from }: Total): string {
    const grouping = { useGrouping: 'always' as unknown as boolean };
    const number = new Intl.NumberFormat(this.locale, grouping).format(amount);
    return from ? this.content.from(number) : number;
  }
}
