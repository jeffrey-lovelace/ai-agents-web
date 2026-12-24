import { Component, inject, LOCALE_ID } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HOME_CONTENT } from '../../content/home-content';
import { PACKAGE_TEXTS } from '../../content/packages-content';
import { SITE_CONTENT } from '../../content/site-content';
import { PageLinkPipe } from '../../core/i18n/page-link';
import { lowestPrice } from '../../core/pricing/package-catalog';
import { PACKAGE_TERMS, PRODUCTION_BUILD } from '../../core/pricing/package-tokens';
import { Button } from '../../shared/ui/button/button';
import { CallToAction } from '../../shared/ui/call-to-action/call-to-action';
import { GuideInvitation } from '../../shared/ui/guide-invitation/guide-invitation';
import { Icon } from '../../shared/ui/icon/icon';
import {
  COSTS_SECTION,
  formatPrice,
  PackageView,
  publishedViews,
} from '../../shared/ui/price-card/package-view';
import { SectionHeading } from '../../shared/ui/section-heading/section-heading';
import { DemoPreview } from './demo-preview';
import { FitDiagram } from './fit-diagram';

@Component({
  selector: 'app-home-page',
  imports: [
    Button,
    CallToAction,
    DemoPreview,
    FitDiagram,
    GuideInvitation,
    Icon,
    PageLinkPipe,
    RouterLink,
    SectionHeading,
  ],
  templateUrl: './home-page.html',
  styleUrl: './home-page.css',
})
export class HomePage {
  protected readonly content = SITE_CONTENT;
  protected readonly home = HOME_CONTENT;
  protected readonly costsSection = COSTS_SECTION;
  private readonly locale = inject(LOCALE_ID);
  private readonly terms = inject(PACKAGE_TERMS);
  protected readonly views: readonly PackageView[] = publishedViews(
    this.terms,
    inject(PRODUCTION_BUILD),
    PACKAGE_TEXTS,
    SITE_CONTENT.pricing.packages,
    this.locale,
  );

  protected lowestPrice(): string | null {
    const amount = lowestPrice(this.terms);
    return amount === null ? null : formatPrice(amount, this.locale);
  }
}
