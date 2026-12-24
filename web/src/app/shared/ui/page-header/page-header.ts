import { Component, input } from '@angular/core';

@Component({
  selector: 'app-page-header',
  host: { class: 'grid-paper' },
  template: `
    <div class="container">
      <h1>{{ heading() }}</h1>
      <p>{{ intro() }}</p>
      <ng-content />
    </div>
  `,
  styles: `
    :host {
      display: block;
      padding-block: var(--space-12) var(--space-8);
      background-color: var(--surface-muted);
      border-bottom: 1px solid var(--color-line);
    }

    .container {
      display: grid;
      gap: var(--space-4);
    }

    h1 {
      max-width: 24ch;
      font-size: var(--text-3xl);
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
