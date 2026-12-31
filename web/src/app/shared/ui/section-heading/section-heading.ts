import { Component, input } from '@angular/core';

@Component({
  selector: 'app-section-heading',
  template: `
    <h2 class="display">{{ heading() }}</h2>
    @if (intro(); as text) {
      <p>{{ text }}</p>
    }
  `,
  styles: `
    :host {
      display: grid;
      gap: var(--space-4);
      margin-bottom: var(--space-12);
    }

    h2 {
      font-size: var(--text-section);
    }

    @media (max-width: 40rem) {
      :host {
        margin-bottom: var(--space-6);
      }
    }

    p {
      color: var(--text-muted);
    }
  `,
})
export class SectionHeading {
  readonly heading = input.required<string>();
  readonly intro = input<string>();
}
