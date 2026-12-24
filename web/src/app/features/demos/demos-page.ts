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
    <app-page-header [heading]="page.heading" [intro]="page.intro" />
    <div class="section container">
      <app-demo-chat />
    </div>
    <ul class="section container">
      @for (demo of demos; track demo.name) {
        <li>
          <app-icon [name]="demo.icon" />
          <h2>{{ demo.name }}</h2>
          <p>{{ demo.summary }}</p>
          <p class="status">{{ demo.status }}</p>
        </li>
      }
    </ul>
    <app-call-to-action />
  `,
  styles: `
    /* What is coming next: a ruled row, like every other list of the site. */
    ul {
      padding-top: 0;
    }

    li {
      --icon-size: 2rem;

      display: grid;
      gap: var(--space-3);
      justify-items: start;
      padding-block: var(--space-6);
      border-top: 3px solid var(--color-ink);
      border-bottom: 1px solid var(--color-line);
    }

    app-icon {
      color: var(--color-pine-500);
    }

    h2 {
      font-size: var(--text-xl);
    }

    .status {
      padding: var(--space-1) var(--space-3);
      border-radius: var(--radius);
      background: var(--color-pine-100);
      color: var(--color-pine-900);
      font-size: var(--text-sm);
      font-weight: 620;
    }

    @media (min-width: 60rem) {
      li {
        grid-template-columns: auto 16rem minmax(0, 1fr) auto;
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
