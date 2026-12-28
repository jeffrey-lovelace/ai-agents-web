import { Component, input } from '@angular/core';
import { HOME_CONTENT } from '../../content/home-content';
import { SITE_CONTENT } from '../../content/site-content';

/** Where the prices begin, on the first screen, with what goes beside every price. */
@Component({
  selector: 'app-hero-offer',
  template: `
    <p>
      <strong>{{ text.lowestPrice(price()) }}</strong>
      {{ nonRefundable }}.
    </p>
  `,
  styles: `
    p {
      font-size: var(--text-sm);
    }

    strong {
      display: block;
      font-weight: 620;
      font-size: var(--text-base);
    }
  `,
})
export class HeroOffer {
  readonly price = input.required<string>();
  protected readonly text = HOME_CONTENT.hero;
  protected readonly nonRefundable = SITE_CONTENT.pricing.packages.nonRefundable;
}
