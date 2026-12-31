import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SITE_CONTENT } from '../../content/site-content';
import { PageLinkPipe } from '../i18n/page-link';

@Component({
  selector: 'app-site-footer',
  imports: [PageLinkPipe, RouterLink],
  template: `
    <footer class="container">
      <div>
        <img src="/brand/logo-reversed.svg" width="208" height="36" [alt]="content.brandName" />
        <p>{{ content.footer.tagline }}</p>
        <p>{{ content.footer.privacy }} {{ content.languagePicker.note }}</p>
      </div>
      <nav i18n-aria-label aria-label="Pie de página">
        <ul>
          @for (link of content.navigation; track link.page) {
            <li>
              <a [routerLink]="link.page | pageLink">{{ link.label }}</a>
            </li>
          }
          <li>
            <a [routerLink]="'priceGuide' | pageLink">{{ content.pages.priceGuide.name }}</a>
          </li>
          <li>
            <a [routerLink]="'contact' | pageLink">{{ content.pages.contact.name }}</a>
          </li>
          <li>
            <a [routerLink]="'privacy' | pageLink">{{ content.pages.privacy.name }}</a>
          </li>
          <li>
            <a [routerLink]="'terms' | pageLink">{{ content.pages.terms.name }}</a>
          </li>
        </ul>
      </nav>
    </footer>
  `,
  styles: `
    :host {
      display: block;
      position: relative;
      z-index: 2;
      padding-block: var(--space-12);
      background: var(--color-pine-900);
      color: var(--color-white);
    }

    footer {
      display: flex;
      flex-wrap: wrap;
      gap: var(--space-8);
      justify-content: space-between;
    }

    p {
      max-width: 40ch;
      margin-top: var(--space-4);
      color: var(--color-pine-100);
    }

    p:last-child {
      margin-top: var(--space-2);
      font-size: var(--text-sm);
    }

    ul {
      display: flex;
      flex-wrap: wrap;
      gap: 0 var(--space-6);
    }

    a {
      display: inline-flex;
      align-items: center;
      min-height: 2.75rem;
      color: inherit;
    }

    :focus-visible {
      outline-color: var(--color-tape-400);
    }
  `,
})
export class SiteFooter {
  protected readonly content = SITE_CONTENT;
}
