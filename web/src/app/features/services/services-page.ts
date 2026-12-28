import { Component } from '@angular/core';
import { SITE_CONTENT } from '../../content/site-content';
import { CallToAction } from '../../shared/ui/call-to-action/call-to-action';
import { GuideInvitation } from '../../shared/ui/guide-invitation/guide-invitation';
import { Icon } from '../../shared/ui/icon/icon';
import { PageHeader } from '../../shared/ui/page-header/page-header';

@Component({
  selector: 'app-services-page',
  imports: [CallToAction, GuideInvitation, Icon, PageHeader],
  template: `
    <app-page-header [heading]="page.heading" [intro]="page.intro" />
    <ul>
      @for (service of services; track service.name) {
        <li class="field-row">
          <div class="container">
            <h2 class="display"><app-icon [name]="service.icon" />{{ service.name }}</h2>
            <div>
              <p class="summary">{{ service.summary }}</p>
              <ul class="examples">
                @for (example of service.examples; track example) {
                  <li><app-icon name="check" />{{ example }}</li>
                }
              </ul>
            </div>
          </div>
        </li>
      }
    </ul>
    <app-guide-invitation class="container invitation" />
    <app-call-to-action />
  `,
  styles: `
    /* Each service is its own field, and what it does is laid on it as white pieces. */
    .field-row {
      padding-block: var(--space-section);
      background: var(--color-tape-400);
      color: var(--color-ink);
    }

    .field-row:nth-child(3n + 2) {
      background: var(--color-pine-100);
    }

    .field-row:nth-child(3n) {
      background: var(--color-pine-700);
      color: var(--color-white);
    }

    .field-row > .container {
      display: grid;
      gap: var(--space-6) var(--space-12);
    }

    h2 {
      --icon-size: 3rem;

      display: grid;
      gap: var(--space-4);
      align-content: start;
      font-size: clamp(1.75rem, 1rem + 2.6vw, 3.25rem);
      hyphens: auto;
      overflow-wrap: anywhere;
    }

    .summary {
      font-size: var(--text-lg);
    }

    .examples {
      display: grid;
      gap: var(--space-3);
      justify-items: start;
      margin-top: var(--space-6);
    }

    .examples li {
      display: flex;
      gap: var(--space-3);
      align-items: center;
      padding: var(--space-3) var(--space-6) var(--space-3) var(--space-4);
      border-radius: var(--radius-piece);
      background: var(--surface);
      color: var(--text);
      font-weight: 620;
    }

    .examples app-icon {
      flex: none;
      color: var(--color-pine-500);
    }

    .invitation {
      padding-block: var(--space-12);
    }

    @media (min-width: 52rem) {
      .field-row > .container {
        grid-template-columns: 1.3fr 1fr;
      }
    }
  `,
})
export class ServicesPage {
  protected readonly page = SITE_CONTENT.pages.services;
  protected readonly services = SITE_CONTENT.services;
}
