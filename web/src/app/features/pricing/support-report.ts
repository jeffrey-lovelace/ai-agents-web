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
        <div class="sheet">
          <h3>{{ report().sample.heading }}</h3>
          <p class="notice">{{ report().sample.notice }}</p>
          <dl>
            @for (item of report().sample.items; track item.label) {
              <dt>{{ item.label }}</dt>
              <dd>{{ item.value }}</dd>
            }
          </dl>
          <p>{{ report().privacy }}</p>
        </div>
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
      gap: var(--space-12);
    }

    article {
      display: grid;
      align-content: start;
      gap: var(--space-4);
      overflow-wrap: anywhere;
    }

    /* The sample looks like the sheet that arrives each month. */
    .sheet {
      display: grid;
      gap: var(--space-4);
      padding: var(--space-6);
      border: 1px solid var(--color-line);
      border-top: 0.75rem solid var(--color-pine-700);
      border-radius: var(--radius);
    }

    h3 {
      font-size: var(--text-xl);
    }

    .notice {
      padding: var(--space-2) var(--space-3);
      border-radius: var(--radius);
      background: var(--color-pine-100);
      font-weight: 620;
    }

    dl {
      border-top: 1px solid var(--color-line);
    }

    dt {
      padding-top: var(--space-3);
      font-weight: 680;
    }

    dd {
      margin: 0;
      padding-bottom: var(--space-3);
      border-bottom: 1px solid var(--color-line);
      color: var(--text-muted);
    }

    ol {
      padding-left: var(--space-5);
      list-style: decimal;
    }

    li + li {
      margin-top: var(--space-3);
    }

    /* A long label wraps inside its button on the narrowest screens instead of leaving it. */
    .button {
      justify-self: start;
      text-align: center;
      white-space: nowrap;
    }

    /* The narrowest phones: the longest translation of the label still fits on one line. */
    @media (max-width: 22.5rem) {
      .button {
        padding-inline: var(--space-2);
        font-size: var(--text-sm);
      }
    }

    @media (min-width: 40rem) {
      dl {
        display: grid;
        grid-template-columns: 2fr 3fr;
      }

      dt,
      dd {
        padding-block: var(--space-3);
        border-bottom: 1px solid var(--color-line);
      }

      dt {
        padding-right: var(--space-4);
      }
    }

    @media (min-width: 60rem) {
      .parts {
        grid-template-columns: 3fr 2fr;
      }
    }
  `,
})
export class SupportReport {
  readonly report = input.required<SupportReportContent>();
}
