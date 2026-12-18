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
              <li>{{ value }}</li>
            }
          </ul>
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
      @for (item of view().facts; track item.label) {
        <div class="fact" [class.fact--line]="item.values.length === 1">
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
    <a
      appButton
      variant="secondary"
      [routerLink]="'contact' | pageLink"
      (click)="requested.emit()"
      >{{ requestLabel() }}</a
    >
  `,
  styles: `
    :host {
      display: grid;
      grid-template-rows: subgrid;
      /* Ten rows: name, summary, price, five facts, details and the button. */
      grid-row: span 10;
      gap: var(--space-2);
      padding: var(--space-6);
      border: 1px solid var(--color-line);
      border-top: 3px solid var(--color-pine-700);
      border-radius: var(--radius);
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
      gap: var(--space-2);
      padding-block: var(--space-3);
      border-block: 1px solid var(--color-line);
    }

    .price {
      color: var(--color-pine-700);
      font-size: var(--text-2xl);
      font-stretch: var(--width-display);
      font-weight: 680;
      line-height: 1.1;
    }

    .visually-hidden {
      position: absolute;
      width: 1px;
      height: 1px;
      overflow: hidden;
      clip-path: inset(50%);
      white-space: nowrap;
    }

    /* The main facts are rows of the card, so the grid of the page lines them up. */
    :host > dl {
      display: contents;
    }

    .fact {
      display: grid;
      align-content: start;
      gap: var(--space-1);
    }

    /* One-line facts keep their label beside the value, to keep the card short. */
    .fact--line {
      display: block;
    }

    .fact--line dt {
      display: inline;
    }

    .fact--line dt::after {
      content: ': ';
    }

    .fact--line dd {
      display: inline;
    }

    .fact--line dd a {
      display: inline-block;
      margin: 0 0 0 var(--space-1);
    }

    :host > dl > .fact:first-child dd {
      color: var(--color-ink);
    }

    dt {
      font-weight: 680;
    }

    dd {
      margin: 0;
    }

    dd a {
      display: block;
      margin-top: var(--space-1);
    }

    ul {
      display: grid;
      gap: var(--space-1);
      padding-left: var(--space-5);
      list-style: disc;
    }

    details {
      align-self: start;
    }

    summary {
      cursor: pointer;
      color: var(--color-pine-700);
      font-weight: 680;
    }

    details dl {
      display: grid;
      gap: var(--space-3);
      margin-top: var(--space-3);
    }

    .button {
      align-self: end;
      justify-self: start;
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
