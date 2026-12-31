import { NgTemplateOutlet } from '@angular/common';
import { Component, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PageLinkPipe } from '../../../core/i18n/page-link';
import { Button } from '../button/button';
import { PackageView } from './package-view';

@Component({
  selector: 'app-price-card',
  imports: [Button, NgTemplateOutlet, PageLinkPipe, RouterLink],
  host: { role: 'group', '[attr.aria-labelledby]': 'headingId()' },
  template: `
    <ng-template #fact let-item>
      <dt>{{ item.label }}</dt>
      <dd>
        @if (item.values.length === 1) {
          {{ item.values[0] }}
        } @else {
          <ul>
            @for (value of item.values; track value) {
              <li [class.restated]="item.restated?.includes(value)">{{ value }}</li>
            }
          </ul>
        }
        @if (item.share) {
          <span class="dimension" aria-hidden="true" [style.--share]="item.share"></span>
        }
        @if (item.link; as link) {
          <a [routerLink]="'pricing' | pageLink" [fragment]="link.fragment">{{ link.text }}</a>
        }
      </dd>
    </ng-template>
    <div class="head">
      <h2 [id]="headingId()">{{ view().name }}</h2>
      <p class="summary">{{ view().summary }}</p>
    </div>
    <p class="price-line">
      <span class="visually-hidden">{{ priceLabel() }}: </span>
      <span class="price display">{{ view().price }}</span>
      <span class="note">{{ view().priceNote }}</span>
      @if (view().halves) {
        <span class="halves">{{ view().halves }}</span>
      }
      <span class="monthly">{{ view().monthlyNote }}</span>
      <span class="pays-for">{{ view().paysFor }}</span>
      @if (view().firstYear; as year) {
        <span class="year">
          <strong>{{ year.label }} {{ year.total }}</strong> = {{ year.sum }}, {{ year.usage }}.
        </span>
      }
    </p>
    <dl>
      @for (item of view().facts; track item.label) {
        <div class="fact" [class.fact--adds]="view().buildsOnPrevious">
          <ng-container *ngTemplateOutlet="fact; context: { $implicit: item }" />
        </div>
      }
    </dl>
    <a appButton [routerLink]="'contact' | pageLink" (click)="requested.emit()">{{
      requestLabel()
    }}</a>
    <details>
      <summary>{{ detailsSummary() }}</summary>
      <dl>
        @for (item of view().details; track item.label) {
          <div class="fact">
            <ng-container *ngTemplateOutlet="fact; context: { $implicit: item }" />
          </div>
        }
      </dl>
    </details>
  `,
  styles: `
    /* The packages are columns of one quote sheet, so their rows are read across. */
    :host {
      display: grid;
      grid-template-rows: subgrid;
      /* Seven rows: name, price, three facts, button and details. */
      grid-row: span 7;
      gap: var(--space-4);
      padding: var(--space-6);
      border-radius: var(--radius-piece);
      background: var(--surface);
      color: var(--text);
      --focus: var(--color-pine-500);
      overflow-wrap: anywhere;
    }

    h2 {
      font-size: var(--text-xl);
    }

    .head {
      display: grid;
      align-content: start;
      gap: var(--space-2);
    }

    .summary,
    dd {
      color: var(--text-muted);
    }

    .price-line {
      display: flex;
      flex-wrap: wrap;
      align-items: baseline;
      gap: 0 var(--space-3);
      padding-top: var(--space-4);
      border-top: 3px solid var(--color-ink);
    }

    .halves,
    .monthly,
    .pays-for,
    .year {
      flex-basis: 100%;
    }

    .monthly {
      color: var(--color-ink);
      font-weight: 680;
    }

    .pays-for,
    .year {
      margin-top: var(--space-2);
      color: var(--text-muted);
      font-size: var(--text-sm);
    }

    .price {
      color: var(--color-ink);
      font-size: clamp(2.25rem, 11vw, 3.25rem);
      font-variant-numeric: tabular-nums;
      white-space: nowrap;
    }

    .visually-hidden {
      position: absolute;
      width: 1px;
      height: 1px;
      overflow: hidden;
      clip-path: inset(50%);
      white-space: nowrap;
    }

    /* Every fact is a row of the card, so the grid of the page lines them up. */
    :host > dl {
      display: contents;
    }

    .fact {
      display: grid;
      align-content: start;
      gap: var(--space-1);
    }

    /* Payments are not refundable: said beside every price, without its label on screen. */
    .fact:first-child dt {
      position: absolute;
      width: 1px;
      height: 1px;
      overflow: hidden;
      clip-path: inset(50%);
      white-space: nowrap;
    }

    .fact:first-child dd {
      color: var(--color-ink);
      font-size: var(--text-sm);
      font-weight: 620;
    }

    dt {
      font-weight: 680;
    }

    dd {
      margin: 0;
    }

    dd a {
      display: inline-block;
      padding-block: var(--space-1);
    }

    .dimension {
      margin-top: var(--space-2);
    }

    ul {
      display: grid;
      gap: var(--space-2);
      padding-left: var(--space-5);
      list-style: disc;
    }

    /* A package that builds on the one before marks what it adds. */
    .fact--adds ul li + li:not(.restated) {
      list-style-type: '+ ';
    }

    .button {
      justify-self: stretch;
    }

    details {
      align-self: start;
      border-top: 1px solid var(--color-line);
    }

    summary {
      min-height: 2.75rem;
      padding-top: var(--space-3);
      cursor: pointer;
      color: var(--color-pine-700);
      font-weight: 680;
    }

    /* On a phone the three are read one under another: tighter, so less scrolling compares them. */
    @media (max-width: 40rem) {
      :host {
        gap: var(--space-2);
        padding-block: var(--space-4);
      }

      ul {
        gap: 0;
      }

      summary {
        font-size: var(--text-sm);
      }
    }

    details dl {
      display: grid;
      gap: var(--space-3);
      margin-top: var(--space-2);
    }
  `,
})
export class PriceCard {
  readonly view = input.required<PackageView>();
  readonly priceLabel = input.required<string>();
  readonly detailsSummary = input.required<string>();
  readonly requestLabel = input.required<string>();
  readonly requested = output();
  protected headingId(): string {
    return `package-${this.view().id}`;
  }
}
