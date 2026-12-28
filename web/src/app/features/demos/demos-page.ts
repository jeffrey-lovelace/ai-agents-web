import { Component } from '@angular/core';
import { SITE_CONTENT } from '../../content/site-content';
import { CallToAction } from '../../shared/ui/call-to-action/call-to-action';
import { Icon } from '../../shared/ui/icon/icon';
import { PageHeader } from '../../shared/ui/page-header/page-header';
import { DemoChat } from './demo-chat';

@Component({
  selector: 'app-demos-page',
  imports: [CallToAction, DemoChat, Icon, PageHeader],
  template: `
    <app-page-header [heading]="page.heading" [intro]="page.intro">
      <app-demo-chat />
    </app-page-header>
    <ul class="section container">
      @for (demo of demos; track demo.name) {
        <li>
          <app-icon [name]="demo.icon" />
          <h2 class="display">{{ demo.name }}</h2>
          <p>{{ demo.summary }}</p>
          <p class="status">{{ demo.status }}</p>
        </li>
      }
    </ul>
    <app-call-to-action />
  `,
  styles: `
    /* What is coming next: a ruled row, like every other list of the site. */
    /* What is coming next: large ruled rows. */
    li {
      --icon-size: 2.5rem;

      display: grid;
      gap: var(--space-3);
      justify-items: start;
      padding-block: var(--space-8);
      border-bottom: 3px solid var(--color-ink);
    }

    li:first-child {
      border-top: 3px solid var(--color-ink);
    }

    app-icon {
      color: var(--color-pine-500);
    }

    h2 {
      font-size: clamp(1.625rem, 3vw, 2.5rem);
    }

    .status {
      padding: var(--space-1) var(--space-4);
      border-radius: var(--radius-pill);
      background: var(--color-pine-100);
      color: var(--color-pine-900);
      font-size: var(--text-sm);
      font-weight: 620;
    }

    @media (min-width: 60rem) {
      li {
        grid-template-columns: auto 20rem minmax(0, 1fr) auto;
        gap: var(--space-6);
        align-items: center;
      }
    }
  `,
})
export class DemosPage {
  protected readonly page = SITE_CONTENT.pages.demos;
  protected readonly demos = SITE_CONTENT.demos;
}
