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
    <app-section-heading [heading]="report().heading" />
    <div class="parts">
      <details class="sample">
        <summary>
          <h3>{{ report().sample.heading }}</h3>
        </summary>
        <p>{{ report().intro }}</p>
        <div class="sheet">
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
      </details>
      <div class="cancel">
        <h3>{{ report().cancel.heading }}</h3>
        <ol>
          @for (step of report().cancel.steps; track step) {
            <li>{{ step }}</li>
          }
        </ol>
        <p>{{ report().cancel.notice }}</p>
      </div>
    </div>
  `,
  styles: `
    :host {
      display: block;
    }

    .parts {
      border-top: 3px solid var(--color-ink);
    }

    details,
    .cancel {
      border-bottom: 1px solid var(--color-line);
      overflow-wrap: anywhere;
    }

    summary {
      min-height: 3.5rem;
      padding-block: var(--space-4);
      cursor: pointer;
    }

    /* The marker stays beside the heading. */
    summary h3 {
      display: inline;
    }

    details[open] {
      padding-bottom: var(--space-6);
    }

    .cancel {
      padding-block: var(--space-4) var(--space-6);
    }

    details > :not(summary),
    .cancel > :not(h3) {
      max-width: 48rem;
      margin-top: var(--space-3);
    }

    /* The sample looks like the sheet that arrives each month. */
    .sheet {
      display: grid;
      gap: var(--space-4);
      padding: var(--space-6);
      border-top: 0.75rem solid var(--color-pine-700);
      border-radius: var(--radius-piece);
      background: var(--surface);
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

    .button {
      display: inline-flex;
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
  `,
})
export class SupportReport {
  readonly report = input.required<SupportReportContent>();
}
