import { Component, inject, LOCALE_ID } from '@angular/core';
import { PACKAGE_TEXTS } from '../../content/packages-content';
import { SITE_CONTENT } from '../../content/site-content';
import { isDraft } from '../../core/i18n/site-addresses';
import { PACKAGE_TERMS, PRODUCTION_BUILD } from '../../core/pricing/package-tokens';
import { LegalDocument } from '../../shared/ui/legal-document/legal-document';
import { publishedViews } from '../../shared/ui/price-card/package-view';
import { termsSections } from './terms-sections';

@Component({
  selector: 'app-terms-page',
  imports: [LegalDocument],
  template: `
    <app-legal-document
      [heading]="page.heading"
      [intro]="page.intro"
      [sections]="sections"
      [draft]="draft"
    />
  `,
})
export class TermsPage {
  protected readonly page = SITE_CONTENT.pages.terms;
  protected readonly draft = isDraft('terms');
  protected readonly sections = termsSections(
    publishedViews(
      inject(PACKAGE_TERMS),
      inject(PRODUCTION_BUILD),
      PACKAGE_TEXTS,
      SITE_CONTENT.pricing.packages,
      inject(LOCALE_ID),
    ),
  );
}
