import { Component } from '@angular/core';
import { SITE_CONTENT } from '../../content/site-content';

/** Answers common doubts before the visitor writes. */
@Component({
  selector: 'app-frequent-questions',
  template: `
    <h2>{{ content.heading }}</h2>
    @for (item of content.items; track item.question) {
      <details>
        <summary>{{ item.question }}</summary>
        <p>{{ item.answer }}</p>
      </details>
    }
  `,
  styles: `
    :host {
      display: block;
      max-width: 48rem;
    }

    h2 {
      margin-bottom: var(--space-4);
      font-size: var(--text-xl);
    }

    details {
      border-bottom: 1px solid var(--color-line);
    }

    summary {
      padding-block: var(--space-3);
      font-weight: 620;
      cursor: pointer;
    }

    p {
      padding-block: var(--space-2) var(--space-4);
      color: var(--text-muted);
    }
  `,
})
export class FrequentQuestions {
  protected readonly content = SITE_CONTENT.contact.questions;
}
