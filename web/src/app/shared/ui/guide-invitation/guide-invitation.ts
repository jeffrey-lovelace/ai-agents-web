import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SITE_CONTENT } from '../../../content/site-content';
import { PageLinkPipe } from '../../../core/i18n/page-link';
import { Icon } from '../icon/icon';

@Component({
  selector: 'app-guide-invitation',
  imports: [Icon, PageLinkPipe, RouterLink],
  template: `
    <p>{{ content.text }}</p>
    <a [routerLink]="'firstTask' | pageLink">{{ content.label }}<app-icon name="arrow-right" /></a>
  `,
  styles: `
    :host {
      display: flex;
      flex-wrap: wrap;
      gap: var(--space-2) var(--space-4);
      align-items: center;
    }

    a {
      display: inline-flex;
      gap: var(--space-2);
      align-items: center;
      min-height: 2.75rem;
      font-weight: 620;
    }
  `,
})
export class GuideInvitation {
  protected readonly content = SITE_CONTENT.firstTask.invitation;
}
