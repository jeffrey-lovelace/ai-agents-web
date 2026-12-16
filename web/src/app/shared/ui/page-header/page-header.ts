import { Component, input } from '@angular/core';

@Component({
  selector: 'app-page-header',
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
      background: var(--surface-muted);
    }

    .container {
      display: grid;
      gap: var(--space-6);
    }

    h1 {
      max-width: 20ch;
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
