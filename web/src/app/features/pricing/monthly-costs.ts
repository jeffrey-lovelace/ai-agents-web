import { Component, input } from '@angular/core';
import { MonthlyCostsContent } from '../../content/site-content.model';
import { SectionHeading } from '../../shared/ui/section-heading/section-heading';

@Component({
  selector: 'app-monthly-costs',
  imports: [SectionHeading],
  template: `
    <app-section-heading [heading]="costs().heading" [intro]="costs().intro" />
    <div class="costs">
      <article>
        <h3>{{ costs().work.name }}</h3>
        <dl>
          <dt>{{ costs().labels.payee }}</dt>
          <dd>{{ costs().work.payee }}</dd>
          <dt>{{ costs().labels.changesWith }}</dt>
          <dd>{{ costs().work.changesWith }}</dd>
        </dl>
        <dl>
          <dt>{{ costs().work.support.priceLabel }}</dt>
          <dd>{{ costs().work.support.price }}</dd>
          <dt>{{ costs().work.support.coversLabel }}</dt>
          <dd>
            <ul>
              @for (item of costs().work.support.covers; track item) {
                <li>{{ item }}</li>
              }
            </ul>
          </dd>
          <dt>{{ costs().work.support.withoutLabel }}</dt>
          <dd>{{ costs().work.support.without }}</dd>
        </dl>
        <p>{{ costs().work.setup }}</p>
      </article>
      <article>
        <h3>{{ costs().messages.name }}</h3>
        <dl>
          <dt>{{ costs().labels.payee }}</dt>
          <dd>{{ costs().messages.payee }}</dd>
          <dt>{{ costs().labels.changesWith }}</dt>
          <dd>{{ costs().messages.changesWith }}</dd>
        </dl>
        <ul>
          @for (detail of costs().messages.details; track detail) {
            <li>{{ detail }}</li>
          }
        </ul>
        <p class="checked">{{ costs().messages.checkedOn }}</p>
        <p>
          <a [href]="costs().messages.source.url">{{ costs().messages.source.label }}</a>
        </p>
      </article>
      <article>
        <h3>{{ costs().ai.name }}</h3>
        <dl>
          <dt>{{ costs().labels.payee }}</dt>
          <dd>{{ costs().ai.payee }}</dd>
          <dt>{{ costs().labels.changesWith }}</dt>
          <dd>{{ costs().ai.changesWith }}</dd>
        </dl>
      </article>
    </div>
    <aside>
      <h3>{{ costs().withoutWhatsApp.question }}</h3>
      <p>{{ costs().withoutWhatsApp.answer }}</p>
    </aside>
  `,
  styles: `
    /* A ledger: one full-width row for each cost, with its name on the left. */
    .costs {
      border-top: 3px solid var(--color-ink);
    }

    article {
      display: grid;
      gap: var(--space-4) var(--space-12);
      padding-block: var(--space-8);
      border-bottom: 1px solid var(--color-line);
      overflow-wrap: anywhere;
    }

    /* A note about the three costs above, not a fourth cost. */
    aside {
      display: grid;
      gap: var(--space-2);
      margin-top: var(--space-8);
      padding: var(--space-6);
      border-radius: var(--radius);
      background: var(--color-pine-100);
    }

    h3 {
      font-size: var(--text-xl);
    }

    dl {
      display: grid;
      align-content: start;
      gap: var(--space-1);
    }

    dt {
      font-weight: 680;
    }

    dd {
      margin: 0 0 var(--space-3);
      color: var(--text-muted);
    }

    dd:last-child {
      margin-bottom: 0;
    }

    dl + dl {
      padding: var(--space-6);
      border-radius: var(--radius);
      background: var(--surface);
    }

    dl + dl > dd:first-of-type {
      color: var(--color-ink);
      font-size: var(--text-3xl);
      font-stretch: var(--width-display);
      font-weight: 680;
      line-height: 1.1;
    }

    ul {
      padding-left: var(--space-5);
      list-style: disc;
    }

    li + li {
      margin-top: var(--space-2);
    }

    .checked {
      color: var(--text-muted);
      font-size: var(--text-sm);
    }

    @media (min-width: 60rem) {
      /* No row gap: the rows that only the name spans would otherwise leave space behind. */
      article {
        grid-template-columns: 1fr 2fr;
        row-gap: 0;
        align-content: start;
      }

      article > h3 {
        grid-row: span 6;
      }

      article > :not(h3) {
        grid-column: 2;
      }

      article > :not(h3, :last-child) {
        margin-bottom: var(--space-4);
      }
    }
  `,
})
export class MonthlyCosts {
  readonly costs = input.required<MonthlyCostsContent>();
}
