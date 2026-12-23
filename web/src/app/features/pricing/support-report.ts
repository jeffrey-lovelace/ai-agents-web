import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SupportReportContent } from '../../content/site-content.model';
import { PageLinkPipe } from '../../core/i18n/page-link';
import { Button } from '../../shared/ui/button/button';
import { SectionHeading } from '../../shared/ui/section-heading/section-heading';

@Component({
  selector: 'app-support-report',
  imports: [Button, PageLinkPipe, RouterLink, SectionHeading],
  template: `
    <app-section-heading [heading]="report().heading" [intro]="report().intro" />
    <div class="parts">
      <article class="sample">
        <h3>{{ report().sample.heading }}</h3>
        <p class="notice">{{ report().sample.notice }}</p>
        <dl>
          @for (item of report().sample.items; track item.label) {
            <dt>{{ item.label }}</dt>
            <dd>{{ item.value }}</dd>
          }
        </dl>
        <p>{{ report().privacy }}</p>
        <p>{{ report().adjust.text }}</p>
        <a appButton variant="secondary" [routerLink]="'contact' | pageLink">{{
          report().adjust.label
        }}</a>
      </article>
      <article class="cancel">
        <h3>{{ report().cancel.heading }}</h3>
        <ol>
          @for (step of report().cancel.steps; track step) {
            <li>{{ step }}</li>
          }
        </ol>
        <p>{{ report().cancel.notice }}</p>
      </article>
    </div>
  `,
  styles: `
    .parts {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(min(100%, 18rem), 1fr));
      gap: var(--space-6);
    }

    article {
      display: grid;
      align-content: start;
      gap: var(--space-3);
      padding: var(--space-6);
      border: 1px solid var(--color-line);
      border-top: 3px solid var(--color-pine-700);
      border-radius: var(--radius);
      overflow-wrap: anywhere;
    }

    h3 {
      font-size: var(--text-xl);
    }

    .notice {
      font-weight: 680;
    }

    dl {
      display: grid;
      gap: var(--space-2);
    }

    dt {
      font-weight: 680;
    }

    dd {
      margin: 0 0 var(--space-2);
      color: var(--text-muted);
    }

    ol {
      padding-left: var(--space-5);
      list-style: decimal;
    }

    li + li {
      margin-top: var(--space-2);
    }
  `,
})
export class SupportReport {
  readonly report = input.required<SupportReportContent>();
}
