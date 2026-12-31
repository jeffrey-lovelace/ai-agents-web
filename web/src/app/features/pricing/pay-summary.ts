import { Component, input } from '@angular/core';
import { PackagesContent } from '../../content/site-content.model';

/** What is paid, in three short lines, so that the first price stays close to the top of a phone. */
@Component({
  selector: 'app-pay-summary',
  template: `
    <ul>
      @for (line of packages().pay.short; track line.when) {
        <li>
          <strong>{{ line.when }}</strong> {{ line.what }}
        </li>
      }
    </ul>
  `,
  styles: `
    :host {
      display: block;
    }

    ul {
      display: flex;
      flex-wrap: wrap;
      gap: var(--space-1) var(--space-8);
      line-height: 1.35;
    }
  `,
})
export class PaySummary {
  readonly packages = input.required<PackagesContent>();
}
