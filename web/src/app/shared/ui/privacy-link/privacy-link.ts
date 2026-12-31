import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LEGAL_CONTENT } from '../../../content/legal-content';
import { PageLinkPipe } from '../../../core/i18n/page-link';

/**
 * The way to the privacy page from where a visitor types. It opens another tab, so that what is already written
 * stays.
 */
@Component({
  selector: 'app-privacy-link',
  imports: [PageLinkPipe, RouterLink],
  template: `
    <a class="standalone-link" [routerLink]="'privacy' | pageLink" target="_blank"
      >{{ content.privacyLink }} {{ content.newTab }}</a
    >
  `,
})
export class PrivacyLink {
  protected readonly content = LEGAL_CONTENT;
}
