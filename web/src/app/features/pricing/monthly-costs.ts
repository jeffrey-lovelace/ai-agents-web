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
    .costs {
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

    /* A note about the three costs above, not a fourth cost: it runs the full width. */
    aside {
      display: grid;
      gap: var(--space-2);
      margin-top: var(--space-6);
      padding: var(--space-4) var(--space-6);
      border-left: 3px solid var(--color-pine-500);
      background: var(--surface-muted);
    }

    aside p {
      color: var(--text-muted);
    }

    h3 {
      font-size: var(--text-xl);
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

    dd:last-child {
      margin-bottom: 0;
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
    }
  `,
})
export class MonthlyCosts {
  readonly costs = input.required<MonthlyCostsContent>();
}
