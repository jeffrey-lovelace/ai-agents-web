import { Component, input } from '@angular/core';

@Component({
  selector: 'app-page-header',
  host: { class: 'grid-paper' },
  template: `
    <div class="container">
      <h1>{{ heading() }}</h1>
      <p>{{ intro() }}</p>
    </div>
  `,
  styles: `
    :host {
      display: block;
      padding-block: var(--space-section) var(--space-12);
      background-color: var(--surface-muted);
      border-bottom: 1px solid var(--color-line);
    }

    .container {
      display: grid;
      gap: var(--space-6);
    }

    h1 {
      max-width: 20ch;
      font-size: var(--text-4xl);
    }

    p {
      color: var(--text-muted);
      font-size: var(--text-lg);
    }
  `,
})
export class PageHeader {
  readonly heading = input.required<string>();
  readonly intro = input.required<string>();
}
