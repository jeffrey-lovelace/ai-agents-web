import { NgTemplateOutlet } from '@angular/common';
import { Component, computed, input, output } from '@angular/core';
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
              <li>{{ value }}</li>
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
    <h2 [id]="headingId()">{{ view().name }}</h2>
    <p class="summary">{{ view().summary }}</p>
    <p class="price-line">
      <span class="visually-hidden">{{ priceLabel() }}: </span>
      <span class="price">{{ view().price }}</span>
      <span class="note">{{ view().priceNote }}</span>
    </p>
    <dl>
      @for (item of money(); track item.label) {
        <div class="fact fact--money">
          <ng-container *ngTemplateOutlet="fact; context: { $implicit: item }" />
        </div>
      }
    </dl>
    <a appButton [routerLink]="'contact' | pageLink" (click)="requested.emit()">{{
      requestLabel()
    }}</a>
    <dl>
      @for (item of scope(); track item.label) {
        <div class="fact">
          <ng-container *ngTemplateOutlet="fact; context: { $implicit: item }" />
        </div>
      }
    </dl>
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
      /* Nine rows: name, summary, price, two money facts, button, two scope facts and details. */
      grid-row: span 9;
      gap: var(--space-4);
      padding: var(--space-8) var(--space-6);
      background: var(--surface);
      overflow-wrap: anywhere;
    }

    h2 {
      font-size: var(--text-xl);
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

    .price {
      color: var(--color-ink);
      font-size: var(--text-3xl);
      font-stretch: var(--width-display);
      font-weight: 680;
      font-variant-numeric: tabular-nums;
      line-height: 1.1;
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

    .fact--money {
      font-size: var(--text-sm);
    }

    .fact--money:first-child dd {
      color: var(--color-ink);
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

    .fact--money:first-child a {
      font-weight: 400;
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
  /** The first two facts are about money: they go before the request button. */
  protected readonly money = computed(() => this.view().facts.slice(0, 2));
  protected readonly scope = computed(() => this.view().facts.slice(2));
  protected headingId(): string {
    return `package-${this.view().id}`;
  }
}
