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
import { MONTHLY_SUPPORT, PackageId, publishedPackages } from '../../core/pricing/package-catalog';
import { PACKAGE_TERMS, PRODUCTION_BUILD } from '../../core/pricing/package-tokens';
import { SiteOrigin } from '../../core/seo/site-origin';
import { StructuredData } from '../../core/seo/structured-data';
import { Button } from '../../shared/ui/button/button';
import { CallToAction } from '../../shared/ui/call-to-action/call-to-action';
import { GuideInvitation } from '../../shared/ui/guide-invitation/guide-invitation';
import { PageHeader } from '../../shared/ui/page-header/page-header';
import { formatPrice } from '../../shared/ui/price-card/package-view';
import { SectionHeading } from '../../shared/ui/section-heading/section-heading';
import { MonthlyCosts } from '../pricing/monthly-costs';
import { MarketComparison } from './market-comparison';
import { formatDay } from './price-guide-format';
import { buildPriceGuideSchema } from './price-guide-schema';
import { ComparedPackage, TotalComparison } from './total-comparison';

interface OurPackage {
  readonly id: PackageId;
  readonly name: string;
  readonly summary: string;
  readonly price: string;
  readonly delivery: string;
}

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
    <app-page-header [heading]="page.heading" [intro]="page.intro" />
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
    <div class="section container">
      <app-section-heading [heading]="content.ours.heading" [intro]="content.ours.intro" />
      <div class="packages">
        @for (item of packages; track item.id) {
          <article class="card">
            <h3>{{ item.name }}</h3>
            <p class="price-line">
              <span class="price">{{ item.price }}</span>
              <span class="note">{{ packagesContent.oneTime }}</span>
            </p>
            <p class="summary">{{ item.summary }}</p>
            <p class="note">{{ item.delivery }}</p>
          </article>
        }
      </div>
      <aside>
        <p>{{ supportNote }}</p>
      </aside>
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
      gap: var(--space-6);
      overflow-wrap: anywhere;
    }

    h3 {
      font-size: var(--text-xl);
    }

    .price-line {
      display: flex;
      flex-wrap: wrap;
      gap: var(--space-1) var(--space-3);
      align-items: baseline;
    }

    .price {
      font-size: var(--text-2xl);
      font-stretch: var(--width-display);
      font-weight: 680;
    }

    .summary,
    .note,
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
      padding: var(--space-4) var(--space-6);
      border-left: 3px solid var(--color-pine-500);
      background: var(--surface-muted);
    }

    aside p {
      color: var(--text-muted);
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
  protected readonly packagesContent = SITE_CONTENT.pricing.packages;
  protected readonly monthlyCosts = SITE_CONTENT.pricing.monthlyCosts;

  /** Null while a chat package has no price: nothing can then quote them or place them in the market. */
  private readonly chatPrices: GuidePrices | null = this.buildChatPrices();
  protected readonly updated = this.content.updatedLabel(formatDay(GUIDE_REVIEWED_ON, this.locale));
  protected readonly supportNote = this.content.ours.supportNote(this.supportPrice());
  protected readonly questions = this.buildQuestions();
  protected readonly packages: readonly OurPackage[] = this.buildPackages();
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

  private buildPackages(): readonly OurPackage[] {
    return publishedPackages(this.terms, this.production).map((terms) => ({
      id: terms.id,
      name: PACKAGE_TEXTS[terms.id].name,
      summary: PACKAGE_TEXTS[terms.id].summary,
      price: terms.price === null ? this.packagesContent.unavailable : this.priceText(terms.price),
      delivery: this.packagesContent.deliveryText(terms.deliveryBusinessDays),
    }));
  }
}
