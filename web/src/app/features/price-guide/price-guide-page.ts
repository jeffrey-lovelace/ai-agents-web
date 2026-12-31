import { Component, DestroyRef, inject, LOCALE_ID } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PACKAGE_TEXTS } from '../../content/packages-content';
import { SITE_CONTENT } from '../../content/site-content';
import { GuidePrices } from '../../content/price-guide-content.model';
import { FrequentQuestion } from '../../content/site-content.model';
import { LANGUAGE } from '../../core/i18n/language';
import { PageLinkPipe } from '../../core/i18n/page-link';
import { addressOf } from '../../core/i18n/site-addresses';
import { GUIDE_PUBLISHED_ON, GUIDE_REVIEWED_ON } from '../../core/pricing/market-bands';
import { MONTHLY_SUPPORT, PackageId } from '../../core/pricing/package-catalog';
import { PACKAGE_TERMS, PRODUCTION_BUILD } from '../../core/pricing/package-tokens';
import { SiteOrigin } from '../../core/seo/site-origin';
import { StructuredData } from '../../core/seo/structured-data';
import { Button } from '../../shared/ui/button/button';
import { CallToAction } from '../../shared/ui/call-to-action/call-to-action';
import { GuideInvitation } from '../../shared/ui/guide-invitation/guide-invitation';
import { PageHeader } from '../../shared/ui/page-header/page-header';
import { formatPrice, PackageView, publishedViews } from '../../shared/ui/price-card/package-view';
import { SectionHeading } from '../../shared/ui/section-heading/section-heading';
import { MonthlyCosts } from '../pricing/monthly-costs';
import { MarketComparison } from './market-comparison';
import { formatDay } from './price-guide-format';
import { buildPriceGuideSchema } from './price-guide-schema';
import { ComparedPackage, TotalComparison } from './total-comparison';

@Component({
  selector: 'app-price-guide-page',
  imports: [
    Button,
    CallToAction,
    GuideInvitation,
    MarketComparison,
    MonthlyCosts,
    PageHeader,
    PageLinkPipe,
    RouterLink,
    SectionHeading,
    TotalComparison,
  ],
  template: `
    <app-page-header [heading]="page.heading" [intro]="page.intro" [compact]="true" />
    <div class="section container">
      <p class="updated">{{ updated }}</p>
      @if (compared.length) {
        <app-section-heading [heading]="content.totals.heading" [intro]="method" />
        <div class="totals">
          @for (item of compared; track item.name) {
            <app-total-comparison [item]="item" />
          }
        </div>
      }
    </div>
    <div class="on-yellow section">
      <div class="container">
        <app-section-heading [heading]="content.ours.heading" [intro]="content.ours.intro" />
        <div class="packages">
          @for (view of packages; track view.id) {
            <article class="piece">
              <h3>{{ view.name }}</h3>
              <p class="muted">{{ view.summary }}</p>
              <p class="price-line">
                <strong class="price display">{{ view.price }}</strong> {{ view.priceNote }}
              </p>
              <p class="monthly">{{ view.monthlyNote }}</p>
              @if (view.firstYear; as year) {
                <p class="muted">
                  <strong>{{ year.label }} {{ year.total }}</strong> = {{ year.sum }},
                  {{ year.usage }}.
                </p>
              }
              <p class="muted">{{ view.delivery.values[0] }}</p>
            </article>
          }
        </div>
        <aside>
          <p>{{ stopNote }}</p>
          <p>
            <a class="standalone-link" [routerLink]="'pricing' | pageLink">{{
              content.ours.pricingLabel
            }}</a>
          </p>
        </aside>
      </div>
    </div>
    <div class="section container">
      <app-monthly-costs [costs]="monthlyCosts" />
    </div>
    <div class="section container">
      <app-section-heading [heading]="content.market.heading" [intro]="content.market.intro" />
      <app-market-comparison />
    </div>
    <div class="section container">
      <app-section-heading [heading]="content.faq.heading" />
      <div class="questions">
        @for (item of questions; track item.question) {
          <section>
            <h3>{{ item.question }}</h3>
            <p>{{ item.answer }}</p>
          </section>
        }
      </div>
    </div>
    <div class="section container">
      <app-section-heading [heading]="content.next.heading" [intro]="content.next.text" />
      <div class="next">
        <a appButton variant="primary" [routerLink]="'pricing' | pageLink">{{
          content.next.packagesLabel
        }}</a>
        <app-guide-invitation />
      </div>
    </div>
    <app-call-to-action />
  `,
  styles: `
    .updated {
      margin-bottom: var(--space-6);
      color: var(--text-muted);
    }

    .totals {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(min(100%, 28rem), 1fr));
      gap: var(--space-8);
    }

    .packages,
    .questions {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(min(100%, 18rem), 1fr));
      gap: var(--space-4);
      overflow-wrap: anywhere;
    }

    h3 {
      font-size: var(--text-xl);
    }

    .piece {
      display: grid;
      align-content: start;
      gap: var(--space-2);
    }

    .price-line {
      padding-top: var(--space-4);
      border-top: 3px solid var(--color-ink);
      color: var(--color-ink);
    }

    .price {
      font-size: clamp(2.25rem, 11vw, 3.25rem);
      white-space: nowrap;
    }

    .monthly {
      color: var(--color-ink);
      font-weight: 680;
    }

    .muted,
    .questions p {
      color: var(--text-muted);
    }

    .questions section {
      display: grid;
      align-content: start;
      gap: var(--space-2);
    }

    aside {
      display: grid;
      gap: var(--space-2);
      margin-top: var(--space-6);
    }

    .next {
      display: flex;
      flex-wrap: wrap;
      gap: var(--space-4) var(--space-8);
      align-items: center;
    }
  `,
})
export class PriceGuidePage {
  private readonly locale = inject(LOCALE_ID);
  private readonly terms = inject(PACKAGE_TERMS);
  private readonly production = inject(PRODUCTION_BUILD);
  protected readonly page = SITE_CONTENT.pages.priceGuide;
  protected readonly content = SITE_CONTENT.priceGuide;
  protected readonly monthlyCosts = SITE_CONTENT.pricing.monthlyCosts;

  /** Null while a chat package has no price: nothing can then quote them or place them in the market. */
  private readonly chatPrices: GuidePrices | null = this.buildChatPrices();
  protected readonly updated = this.content.updatedLabel(formatDay(GUIDE_REVIEWED_ON, this.locale));
  protected readonly stopNote = this.content.ours.stopNote(
    this.supportPrice(),
    MONTHLY_SUPPORT.stopNoticeDays,
  );
  protected readonly questions = this.buildQuestions();
  protected readonly packages: readonly PackageView[] = publishedViews(
    this.terms,
    this.production,
    PACKAGE_TEXTS,
    SITE_CONTENT.pricing.packages,
    this.locale,
  );
  protected readonly compared = this.buildCompared();
  protected readonly method = this.content.totals.method(MONTHLY_SUPPORT.includedMonths + 1);

  constructor() {
    const structuredData = inject(StructuredData);
    structuredData.set(
      buildPriceGuideSchema({
        url: `${inject(SiteOrigin).value}${addressOf('priceGuide', inject(LANGUAGE))}`,
        language: inject(LANGUAGE),
        headline: this.page.heading,
        description: this.page.description,
        publishedOn: GUIDE_PUBLISHED_ON,
        modifiedOn: GUIDE_REVIEWED_ON,
        publisherName: SITE_CONTENT.brandName,
        questions: this.questions,
      }),
    );
    inject(DestroyRef).onDestroy(() => structuredData.clear());
  }

  private priceOf(id: PackageId): number | null {
    return this.terms.find((terms) => terms.id === id)?.price ?? null;
  }

  private priceText(price: number): string {
    return formatPrice(price, this.locale);
  }

  private supportPrice(): string {
    return this.priceText(MONTHLY_SUPPORT.priceMonthly);
  }

  private buildChatPrices(): GuidePrices | null {
    const enquiry = this.priceOf('enquiry');
    const appointment = this.priceOf('appointment');
    if (enquiry === null || appointment === null) {
      return null;
    }
    return {
      enquiry: this.priceText(enquiry),
      appointment: this.priceText(appointment),
      support: this.supportPrice(),
    };
  }

  private buildCompared(): readonly ComparedPackage[] {
    const chat = [
      { id: 'enquiry', booking: false },
      { id: 'appointment', booking: true },
    ] as const;
    return chat.flatMap(({ id, booking }) => {
      const price = this.priceOf(id);
      return price === null ? [] : [{ name: PACKAGE_TEXTS[id].name, price, booking }];
    });
  }

  private buildQuestions(): readonly FrequentQuestion[] {
    const { price, others } = this.content.faq;
    return this.chatPrices ? [price(this.chatPrices), ...others] : others;
  }
}
