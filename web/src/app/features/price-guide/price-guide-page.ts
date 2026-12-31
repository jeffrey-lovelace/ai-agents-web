import { DOCUMENT } from '@angular/common';
import { Component, DestroyRef, inject, LOCALE_ID } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PACKAGE_TEXTS } from '../../content/packages-content';
import { SITE_CONTENT } from '../../content/site-content';
import { GuidePrices } from '../../content/price-guide-content.model';
import { FrequentQuestion } from '../../content/site-content.model';
import { LANGUAGE } from '../../core/i18n/language';
import { PageLinkPipe } from '../../core/i18n/page-link';
import { EXCHANGE_RATES_ON, MARKET_RANGES, MARKET_READ_ON } from '../../core/pricing/market-ranges';
import { MONTHLY_SUPPORT, PackageId } from '../../core/pricing/package-catalog';
import { PACKAGE_TERMS, PRODUCTION_BUILD } from '../../core/pricing/package-tokens';
import { Button } from '../../shared/ui/button/button';
import { PageHeader } from '../../shared/ui/page-header/page-header';
import { formatPrice, PackageView, publishedViews } from '../../shared/ui/price-card/package-view';
import { faqDataBlock } from './price-guide-faq-data';
import { formatDay, formatRange } from './price-guide-format';

@Component({
  selector: 'app-price-guide-page',
  imports: [Button, PageHeader, PageLinkPipe, RouterLink],
  template: `
    <app-page-header [heading]="page.heading" [intro]="page.intro" [compact]="true" />
    <div class="container guide">
      <section class="ours">
        <h2>{{ content.ours.heading }}</h2>
        <ul class="packages">
          @for (view of packages; track view.id) {
            <li>
              <h3>{{ view.name }}</h3>
              <p>
                <strong class="price display">{{ view.price }}</strong> {{ content.ours.priceNote }}
              </p>
              <p class="monthly">{{ view.monthlyNote }}</p>
              @if (view.firstYear; as year) {
                <p class="muted">{{ year.label }} {{ year.total }}, {{ year.usage }}.</p>
              }
            </li>
          }
        </ul>
        <p class="muted">{{ updated }}</p>
      </section>

      <section class="market">
        <h2>{{ content.market.heading }}</h2>
        <p>{{ marketIntro }}</p>
        <ul class="segments">
          @for (segment of segments; track segment.id) {
            <li>
              <h3>{{ segment.name }}</h3>
              <p>{{ content.market.installation }}: {{ segment.installation }}</p>
              <p>{{ content.market.monthly }}: {{ segment.monthly }}</p>
              <p class="muted">{{ segment.offers }} {{ segment.estimates }}</p>
            </li>
          }
        </ul>
        <ul class="points">
          @for (caveat of content.market.caveats; track caveat) {
            <li>{{ caveat }}</li>
          }
        </ul>
        <p class="muted">{{ exchangeNote }}</p>
      </section>

      @for (list of [content.why, content.ask]; track list.heading) {
        <section>
          <h2>{{ list.heading }}</h2>
          <ul class="points">
            @for (item of list.items; track item) {
              <li>{{ item }}</li>
            }
          </ul>
        </section>
      }

      <section class="scope">
        <h2>{{ content.scope.heading }}</h2>
        @for (list of [content.scope.included, content.scope.excluded]; track list.heading) {
          <h3>{{ list.heading }}</h3>
          <ul class="points">
            @for (item of list.items; track item) {
              <li>{{ item }}</li>
            }
          </ul>
        }
        <p class="stop">{{ stopNote }}</p>
      </section>

      <section class="questions">
        <h2>{{ content.faq.heading }}</h2>
        @for (item of questions; track item.question) {
          <h3>{{ item.question }}</h3>
          <p>{{ item.answer }}</p>
        }
      </section>

      <div class="next">
        <a appButton variant="primary" [routerLink]="'pricing' | pageLink">{{
          content.next.packagesLabel
        }}</a>
        <a class="standalone-link" [routerLink]="'contact' | pageLink">{{
          content.next.contactLabel
        }}</a>
      </div>
    </div>
  `,
  styles: `
    .guide {
      display: grid;
      grid-template-columns: minmax(0, 1fr);
      gap: var(--space-8);
      max-width: 60rem;
      padding-block: var(--space-4) var(--space-12);
      overflow-wrap: anywhere;
    }

    section {
      display: grid;
      gap: var(--space-2);
    }

    h2 {
      font-size: var(--text-xl);
    }

    h3 {
      font-size: var(--text-base);
    }

    ul {
      margin: 0;
      padding: 0;
    }

    .packages,
    .segments {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(min(100%, 16rem), 1fr));
      gap: var(--space-4);
      list-style: none;
    }

    .packages li,
    .segments li {
      padding-top: var(--space-2);
      border-top: 3px solid var(--color-ink);
    }

    .price {
      /* Fits the longest price in a third of the column. */
      font-size: 2.25rem;
      white-space: nowrap;
    }

    .monthly,
    .stop {
      font-weight: 680;
    }

    .muted {
      color: var(--text-muted);
    }

    .points {
      list-style: disc;
      display: grid;
      gap: var(--space-1);
      padding-left: var(--space-6);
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

  protected readonly updated = this.content.updatedLabel(this.day(MARKET_READ_ON));
  protected readonly marketIntro = this.content.market.intro(this.day(MARKET_READ_ON));
  protected readonly exchangeNote = this.content.market.exchangeNote(this.day(EXCHANGE_RATES_ON));
  protected readonly stopNote = this.content.scope.stopNote(
    this.priceText(MONTHLY_SUPPORT.priceMonthly),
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
  protected readonly segments = MARKET_RANGES.map(
    ({ id, installation, monthly, offers, estimates }) => ({
      id,
      name: this.content.market.segments[id],
      installation: formatRange(installation, this.locale, this.content.market.range),
      monthly: formatRange(monthly, this.locale, this.content.market.range),
      offers: this.content.market.offers(offers),
      estimates: estimates ? this.content.market.estimates(estimates) : null,
    }),
  );

  constructor() {
    const document = inject(DOCUMENT);
    const block = faqDataBlock(document, inject(LANGUAGE), this.questions);
    document.head.appendChild(block);
    inject(DestroyRef).onDestroy(() => block.remove());
  }

  private day(isoDate: string): string {
    return formatDay(isoDate, this.locale);
  }

  private priceOf(id: PackageId): number | null {
    return this.terms.find((terms) => terms.id === id)?.price ?? null;
  }

  private priceText(price: number): string {
    return formatPrice(price, this.locale);
  }

  /** A chat package without a price cannot be quoted, so the price question is left out. */
  private chatPrices(): GuidePrices | null {
    const enquiry = this.priceOf('enquiry');
    const appointment = this.priceOf('appointment');
    if (enquiry === null || appointment === null) {
      return null;
    }
    return {
      enquiry: this.priceText(enquiry),
      appointment: this.priceText(appointment),
      support: this.priceText(MONTHLY_SUPPORT.priceMonthly),
    };
  }

  private buildQuestions(): readonly FrequentQuestion[] {
    const { price, others } = this.content.faq;
    const prices = this.chatPrices();
    return prices ? [price(prices), ...others] : others;
  }
}
