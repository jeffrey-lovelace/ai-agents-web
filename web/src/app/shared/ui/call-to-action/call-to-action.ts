import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SITE_CONTENT } from '../../../content/site-content';
import { PageLinkPipe } from '../../../core/i18n/page-link';
import { Button } from '../button/button';

@Component({
  selector: 'app-call-to-action',
  imports: [Button, PageLinkPipe, RouterLink],
  template: `
    <div class="container">
      <div class="text">
        <h2>{{ content.heading }}</h2>
        <p>{{ content.text }}</p>
      </div>
      <a appButton variant="accent" [routerLink]="'contact' | pageLink">{{ content.label }}</a>
    </div>
  `,
  styles: `
    :host {
      display: block;
      padding-block: var(--space-section);
      background: var(--color-pine-700);
      color: var(--color-white);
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
      font-size: var(--text-3xl);
    }

    p {
      color: var(--color-pine-100);
    }

    @media (max-width: 30rem) {
      .button {
        width: 100%;
      }
    }

    :focus-visible {
      outline-color: var(--color-white);
    }
  `,
})
export class CallToAction {
  protected readonly content = SITE_CONTENT.callToAction;
}
