import { afterNextRender, Component, ElementRef, Injector, LOCALE_ID, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ContactDraftStore } from '../../core/contact-draft/contact-draft-store';
import { FunnelCounter } from '../../core/funnel/funnel-counter';
import { PageLinkPipe } from '../../core/i18n/page-link';
import { PACKAGE_TERMS, PRODUCTION_BUILD } from '../../core/pricing/package-tokens';
import { PACKAGE_TEXTS } from '../../content/packages-content';
import { SITE_CONTENT } from '../../content/site-content';
import { Button } from '../../shared/ui/button/button';
import { CallToAction } from '../../shared/ui/call-to-action/call-to-action';
import { PageHeader } from '../../shared/ui/page-header/page-header';
import {
  COSTS_SECTION,
  PackageView,
  publishedViews,
  PAYMENTS_SECTION,
} from '../../shared/ui/price-card/package-view';
import { PriceCard } from '../../shared/ui/price-card/price-card';
import { SectionHeading } from '../../shared/ui/section-heading/section-heading';
import { MonthlyCosts } from './monthly-costs';
import { SupportReport } from './support-report';

@Component({
  selector: 'app-pricing-page',
  imports: [
    Button,
    CallToAction,
    MonthlyCosts,
    PageHeader,
    PageLinkPipe,
    PriceCard,
    RouterLink,
    SectionHeading,
    SupportReport,
  ],
  template: `
    <app-page-header [heading]="page.heading" [intro]="page.intro" />
    <div class="section container">
      <div class="packages">
        @for (view of views; track view.id) {
          <app-price-card
            [view]="view"
            [priceLabel]="packages.labels.price"
            [detailsSummary]="packages.detailsSummary"
            [requestLabel]="packages.request.label"
            (requested)="requestPackage(view)"
          />
        }
      </div>
      <p class="note">{{ packages.payment }}</p>
      <p class="note">
        <a [routerLink]="'priceGuide' | pageLink">{{ packages.marketGuideLink }}</a>
      </p>
    </div>
    <div class="section container" [id]="costsSection">
      <app-monthly-costs [costs]="pricing.monthlyCosts" />
    </div>
    <div class="section container">
      <app-support-report [report]="pricing.supportReport" />
    </div>
    <div class="section container" [id]="paymentsSection">
      <app-section-heading [heading]="packages.terms.heading" [intro]="packages.terms.intro" />
      <div class="terms">
        <section>
          <h3>{{ packages.terms.changesLabel }}</h3>
          <ul>
            @for (line of packages.terms.changes; track line) {
              <li>{{ line }}</li>
            }
          </ul>
        </section>
        <section>
          <h3>{{ packages.terms.paymentsLabel }}</h3>
          <ul>
            @for (line of packages.terms.payments; track line) {
              <li>{{ line }}</li>
            }
          </ul>
        </section>
      </div>
    </div>
    <div class="section container">
      <app-section-heading
        [heading]="packages.outsideScope.heading"
        [intro]="packages.outsideScope.text"
      />
      <a appButton variant="secondary" [routerLink]="'contact' | pageLink">{{
        packages.outsideScope.label
      }}</a>
    </div>
    <app-call-to-action />
  `,
  styles: `
    .packages {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(min(100%, 18rem), 1fr));
      gap: var(--space-6);
    }

    .note {
      margin-top: var(--space-6);
      color: var(--text-muted);
    }

    .terms {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(min(100%, 18rem), 1fr));
      gap: var(--space-6);
      overflow-wrap: anywhere;
    }

    h3 {
      margin-bottom: var(--space-3);
      font-size: var(--text-xl);
    }

    ul {
      display: grid;
      gap: var(--space-2);
      padding-left: var(--space-5);
      list-style: disc;
      color: var(--text-muted);
    }
  `,
})
export class PricingPage {
  private readonly draftStore = inject(ContactDraftStore);
  private readonly shownAt = Date.now();
  private readonly funnel = inject(FunnelCounter);
  protected readonly page = SITE_CONTENT.pages.pricing;
  protected readonly pricing = SITE_CONTENT.pricing;
  protected readonly packages = SITE_CONTENT.pricing.packages;
  protected readonly costsSection = COSTS_SECTION;
  protected readonly paymentsSection = PAYMENTS_SECTION;
  protected readonly views: readonly PackageView[] = this.buildViews();
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  constructor() {
    const injector = inject(Injector);
    inject(ActivatedRoute)
      .fragment.pipe(takeUntilDestroyed())
      .subscribe((fragment) => afterNextRender(() => this.focusHeadingOf(fragment), { injector }));
  }

  /** The router scrolls to a section but leaves the focus behind: move it to the heading. */
  private focusHeadingOf(fragment: string | null): void {
    if (!fragment) {
      return;
    }
    // The fragment comes from the address, so it is never put into a selector.
    const section = Array.from(this.host.nativeElement.querySelectorAll<HTMLElement>('[id]')).find(
      (element) => element.id === fragment,
    );
    const heading = section?.querySelector<HTMLElement>('h2');
    heading?.setAttribute('tabindex', '-1');
    heading?.focus();
  }

  /** Leaves a message for the contact form, which the visitor can edit. */
  protected requestPackage(view: PackageView): void {
    this.funnel.count('packageSelected');
    const line = this.packages.request.message(view.name);
    const draft = this.draftStore.read();
    if (!draft) {
      // The page load time stands for the start of writing, as in the guide: the API uses it to spot bots.
      this.draftStore.save({ message: line, startedAt: this.shownAt });
      return;
    }
    // A draft the visitor already has is kept, and the package line goes after it.
    if (!draft.message.includes(line)) {
      this.draftStore.edit(`${draft.message}\n${line}`);
    }
  }

  private buildViews(): PackageView[] {
    const locale = inject(LOCALE_ID);
    return publishedViews(
      inject(PACKAGE_TERMS),
      inject(PRODUCTION_BUILD),
      PACKAGE_TEXTS,
      this.packages,
      locale,
    );
  }
}
