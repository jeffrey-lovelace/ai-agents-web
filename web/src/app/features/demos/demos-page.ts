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
    ul {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(min(100%, 20rem), 1fr));
      gap: var(--space-6);
    }

    li {
      --icon-size: 2rem;

      display: grid;
      gap: var(--space-4);
      align-content: start;
      justify-items: start;
      padding: var(--space-8) var(--space-6);
      border: 1px solid var(--color-line);
      border-radius: var(--radius);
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
  `,
})
export class DemosPage {
  protected readonly page = SITE_CONTENT.pages.demos;
  protected readonly demos = SITE_CONTENT.demos;
}
