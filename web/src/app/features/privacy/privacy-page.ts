import { Component } from '@angular/core';
import { PRIVACY_SECTIONS } from '../../content/legal-content';
import { SITE_CONTENT } from '../../content/site-content';
import { isDraft } from '../../core/i18n/site-addresses';
import { LegalDocument } from '../../shared/ui/legal-document/legal-document';

@Component({
  selector: 'app-privacy-page',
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
export class PrivacyPage {
  protected readonly page = SITE_CONTENT.pages.privacy;
  protected readonly sections = PRIVACY_SECTIONS;
  protected readonly draft = isDraft('privacy');
}
