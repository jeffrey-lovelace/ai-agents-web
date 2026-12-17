import { Component } from '@angular/core';
import { SITE_CONTENT } from '../../content/site-content';
import { CallToAction } from '../../shared/ui/call-to-action/call-to-action';
import { PageHeader } from '../../shared/ui/page-header/page-header';
import { PriceCard } from '../../shared/ui/price-card/price-card';
import { MonthlyCosts } from './monthly-costs';

@Component({
  selector: 'app-pricing-page',
  imports: [CallToAction, MonthlyCosts, PageHeader, PriceCard],
  template: `
    <app-page-header [heading]="page.heading" [intro]="page.intro" />
    <div class="section container">
      <div class="plans">
        @for (plan of pricing.plans; track plan.name) {
          <app-price-card [plan]="plan" [priceFallback]="pricing.priceFallback" />
        }
      </div>
      <p class="note">{{ pricing.note }}</p>
    </div>
    <div class="section container">
      <app-monthly-costs [costs]="pricing.monthlyCosts" />
    </div>
    <app-call-to-action />
  `,
  styles: `
    .plans {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(min(100%, 18rem), 1fr));
      gap: var(--space-6);
    }

    .note {
      margin-top: var(--space-8);
      color: var(--text-muted);
    }
  `,
})
export class PricingPage {
  protected readonly page = SITE_CONTENT.pages.pricing;
  protected readonly pricing = SITE_CONTENT.pricing;
}
