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
    <ul class="section container">
      @for (service of services; track service.name) {
        <li>
          <h2><app-icon [name]="service.icon" />{{ service.name }}</h2>
          <div>
            <p>{{ service.summary }}</p>
            <ul class="examples">
              @for (example of service.examples; track example) {
                <li><app-icon name="check" />{{ example }}</li>
              }
            </ul>
          </div>
        </li>
      }
    </ul>
    <app-guide-invitation class="container invitation" />
    <app-call-to-action />
  `,
  styles: `
    .section > li {
      display: grid;
      gap: var(--space-4) var(--space-12);
      padding-block: var(--space-8);
      border-top: 1px solid var(--color-line);
    }

    .invitation {
      padding-bottom: var(--space-section);
    }

    h2 {
      --icon-size: 1.75rem;

      display: flex;
      gap: var(--space-4);
      font-size: var(--text-xl);
    }

    app-icon {
      color: var(--color-pine-500);
    }

    .examples {
      display: flex;
      flex-wrap: wrap;
      gap: var(--space-2) var(--space-6);
      margin-top: var(--space-4);
      color: var(--text-muted);
    }

    .examples li {
      display: inline-flex;
      gap: var(--space-2);
      align-items: center;
    }

    @media (min-width: 52rem) {
      .section > li {
        grid-template-columns: 1fr 1.6fr;
      }
    }
  `,
})
export class ServicesPage {
  protected readonly page = SITE_CONTENT.pages.services;
  protected readonly services = SITE_CONTENT.services;
}
