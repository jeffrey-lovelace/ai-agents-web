import { Component, input } from '@angular/core';
import { PricingPlan } from '../../../content/site-content.model';
import { Icon } from '../icon/icon';

@Component({
  selector: 'app-price-card',
  imports: [Icon],
  template: `
    <h2>{{ plan().name }}</h2>
    <p class="summary">{{ plan().summary }}</p>
    <p class="price">{{ plan().price ?? priceFallback() }}</p>
    <ul>
      @for (item of plan().includes; track item) {
        <li><app-icon name="check" />{{ item }}</li>
      }
    </ul>
  `,
  styles: `
    :host {
      display: grid;
      grid-template-rows: subgrid;
      grid-row: span 4;
      gap: var(--space-4);
      padding: var(--space-8) var(--space-6);
      border: 1px solid var(--color-line);
      border-radius: var(--radius);
    }

    h2 {
      font-size: var(--text-xl);
    }

    .summary {
      color: var(--text-muted);
    }

    .price {
      padding-block: var(--space-4);
      border-block: 1px solid var(--color-line);
      font-size: var(--text-lg);
      font-stretch: var(--width-display);
      font-weight: 680;
    }

    ul {
      display: grid;
      gap: var(--space-3);
      align-content: start;
    }

    li {
      display: flex;
      gap: var(--space-3);
    }

    li app-icon {
      margin-top: 0.2em;
      color: var(--color-pine-500);
    }
  `,
})
export class PriceCard {
  readonly plan = input.required<PricingPlan>();
  readonly priceFallback = input.required<string>();
}
