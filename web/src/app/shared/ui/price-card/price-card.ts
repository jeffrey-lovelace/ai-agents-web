import { Component, input } from '@angular/core';
import { PackageView } from './package-view';

@Component({
  selector: 'app-price-card',
  template: `
    <h2>{{ view().name }}</h2>
    <p class="summary">{{ view().summary }}</p>
    <dl>
      <div class="fact fact--price">
        <dt>{{ priceLabel() }}</dt>
        <dd>
          <span class="price">{{ view().price }}</span>
          <span class="note">{{ view().priceNote }}</span>
        </dd>
      </div>
      @for (fact of view().facts; track fact.label) {
        <div class="fact">
          <dt>{{ fact.label }}</dt>
          <dd>
            @if (fact.values.length === 1) {
              {{ fact.values[0] }}
            } @else {
              <ul>
                @for (value of fact.values; track value) {
                  <li>{{ value }}</li>
                }
              </ul>
            }
          </dd>
        </div>
      }
    </dl>
  `,
  styles: `
    :host {
      display: grid;
      align-content: start;
      gap: var(--space-4);
      padding: var(--space-8) var(--space-6);
      border: 1px solid var(--color-line);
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

    dl {
      display: grid;
      gap: var(--space-4);
    }

    .fact {
      display: grid;
      gap: var(--space-2);
      padding-top: var(--space-4);
      border-top: 1px solid var(--color-line);
    }

    dt {
      font-weight: 680;
    }

    dd {
      margin: 0;
    }

    .price {
      display: block;
      color: var(--color-ink);
      font-size: var(--text-lg);
      font-stretch: var(--width-display);
      font-weight: 680;
    }

    ul {
      display: grid;
      gap: var(--space-2);
      padding-left: var(--space-5);
      list-style: disc;
    }
  `,
})
export class PriceCard {
  readonly view = input.required<PackageView>();
  readonly priceLabel = input.required<string>();
}
