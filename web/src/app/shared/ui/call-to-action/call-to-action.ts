import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SITE_CONTENT } from '../../../content/site-content';
import { PageLinkPipe } from '../../../core/i18n/page-link';
import { Button } from '../button/button';

@Component({
  selector: 'app-call-to-action',
  host: { class: 'on-yellow' },
  imports: [Button, PageLinkPipe, RouterLink],
  template: `
    <div class="container">
      <div class="text">
        <h2 class="display">{{ content.heading }}</h2>
        <p>{{ content.text }}</p>
      </div>
      <a appButton [routerLink]="'contact' | pageLink">{{ content.label }}</a>
    </div>
  `,
  styles: `
    :host {
      display: block;
      --action: var(--color-pine-900);
      --action-hover: var(--color-pine-700);

      padding-block: var(--space-section);
    }

    .container {
      display: flex;
      flex-wrap: wrap;
      gap: var(--space-8);
      align-items: center;
      justify-content: space-between;
    }

    .text {
      display: grid;
      gap: var(--space-4);
      max-width: 42rem;
    }

    h2 {
      font-size: var(--text-section);
    }

    p {
      font-size: var(--text-lg);
    }

    @media (max-width: 30rem) {
      .button {
        width: 100%;
      }
    }
  `,
})
export class CallToAction {
  protected readonly content = SITE_CONTENT.callToAction;
}
