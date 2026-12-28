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
        <div class="line">
          <h3>{{ costs().work.name }}</h3>
          <p class="who">{{ costs().summary.work }}</p>
          <div>
            <p class="amount">
              <span class="visually-hidden">{{ costs().work.support.priceLabel }}: </span
              >{{ costs().work.support.price }}
            </p>
            <p class="without">
              <strong>{{ costs().work.support.withoutLabel }}:</strong>
              {{ costs().work.support.without }}
            </p>
          </div>
        </div>
        <details>
          <summary>
            {{ costs().summary.more }}<span class="visually-hidden">: {{ costs().work.name }}</span>
          </summary>
          <div class="full">
            <dl>
              <dt>{{ costs().labels.payee }}</dt>
              <dd>{{ costs().work.payee }}</dd>
              <dt>{{ costs().labels.changesWith }}</dt>
              <dd>{{ costs().work.changesWith }}</dd>
            </dl>
            <dl>
              <dt>{{ costs().work.support.coversLabel }}</dt>
              <dd>
                <ul>
                  @for (item of costs().work.support.covers; track item) {
                    <li>{{ item }}</li>
                  }
                </ul>
              </dd>
            </dl>
            <p>{{ costs().work.setup }}</p>
          </div>
        </details>
      </article>
      <article>
        <div class="line">
          <h3>{{ costs().messages.name }}</h3>
          <p class="who">{{ costs().summary.messages }}</p>
          <p class="amount amount--text">{{ costs().messages.changesWith }}</p>
        </div>
        <details>
          <summary>
            {{ costs().summary.more
            }}<span class="visually-hidden">: {{ costs().messages.name }}</span>
          </summary>
          <div class="full">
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
              <a class="standalone-link" [href]="costs().messages.source.url">{{
                costs().messages.source.label
              }}</a>
            </p>
          </div>
        </details>
      </article>
      <article>
        <div class="line">
          <h3>{{ costs().ai.name }}</h3>
          <p class="who">{{ costs().summary.ai }}</p>
          <p class="amount amount--text">{{ costs().ai.changesWith }}</p>
        </div>
        <details>
          <summary>
            {{ costs().summary.more }}<span class="visually-hidden">: {{ costs().ai.name }}</span>
          </summary>
          <div class="full">
            <dl>
              <dt>{{ costs().labels.payee }}</dt>
              <dd>{{ costs().ai.payee }}</dd>
              <dt>{{ costs().labels.changesWith }}</dt>
              <dd>{{ costs().ai.changesWith }}</dd>
            </dl>
          </div>
        </details>
      </article>
    </div>
    <aside>
      <h3>{{ costs().withoutWhatsApp.question }}</h3>
      <p>{{ costs().withoutWhatsApp.answer }}</p>
    </aside>
  `,
  styles: `
    /* Three lines answer what, who and how much; the full terms of each open under its line. */
    .costs {
      border-top: 3px solid var(--color-ink);
    }

    article {
      padding-block: var(--space-4) var(--space-2);
      border-bottom: 1px solid var(--color-line);
      overflow-wrap: anywhere;
    }

    .line {
      display: grid;
      gap: var(--space-1) var(--space-8);
      align-items: baseline;
    }

    h3 {
      font-size: var(--text-lg);
    }

    .who {
      font-weight: 620;
    }

    .amount {
      font-size: var(--text-section);
      font-stretch: var(--width-stage);
      font-weight: 750;
      line-height: 1;
    }

    .amount--text {
      color: var(--text-muted);
      font-size: var(--text-base);
      font-stretch: var(--width-text);
      font-weight: 400;
      line-height: 1.6;
    }

    /* What stops without support is decided with the price, so it is never folded. */
    .without {
      font-size: var(--text-sm);
    }

    summary {
      min-height: 2.75rem;
      padding-block: var(--space-2);
      color: var(--color-pine-700);
      cursor: pointer;
      font-weight: 620;
    }

    .full {
      display: grid;
      gap: var(--space-3);
      padding-bottom: var(--space-4);
    }

    /* A note about the three costs above, not a fourth cost. */
    aside {
      display: grid;
      gap: var(--space-2);
      margin-top: var(--space-6);
      padding: var(--space-4) var(--space-6);
      border-radius: var(--radius-piece);
      background: var(--color-pine-100);
    }

    aside h3 {
      font-size: var(--text-base);
    }

    dl {
      display: grid;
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
      .line {
        grid-template-columns: 2fr 1fr 2fr;
      }
    }
  `,
})
export class MonthlyCosts {
  readonly costs = input.required<MonthlyCostsContent>();
}
