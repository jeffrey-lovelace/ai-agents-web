import { Component, input } from '@angular/core';

@Component({
  selector: 'app-page-header',
  host: { class: 'on-pine', '[class.measured]': 'measured()', '[class.compact]': 'compact()' },
  template: `
    <div class="container">
      <h1 class="display">{{ heading() }}</h1>
      <p class="intro">{{ intro() }}</p>
      @if (measured()) {
        <span class="dimension" aria-hidden="true"></span>
      }
      <ng-content />
    </div>
  `,
  styles: `
    :host {
      display: block;
      padding-block: clamp(2.5rem, 7vw, 5.5rem) clamp(2rem, 5vw, 4rem);
    }

    .container {
      display: grid;
      grid-template-columns: minmax(0, 1fr);
      gap: var(--space-4);
    }

    h1 {
      max-width: 14ch;
      font-size: var(--text-title);
      overflow-wrap: anywhere;
    }

    .intro {
      max-width: 44ch;
      color: var(--color-pine-100);
      font-size: var(--text-lg);
    }

    :host(.compact) {
      padding-block: var(--space-6) var(--space-4);

      h1 {
        max-width: none;
        font-size: var(--text-section);
      }

      .container {
        gap: var(--space-2);
      }

      .intro {
        max-width: 65ch;
        font-size: var(--text-base);
      }
    }

    /* The intro states a time that is kept: it is set large and measured. */
    :host(.measured) .intro {
      max-width: 22ch;
      color: var(--color-tape-400);
      font-size: clamp(1.5rem, 3vw, 2.5rem);
      font-weight: 680;
      line-height: 1.2;
    }

    .dimension {
      max-width: 34rem;
      color: var(--color-tape-400);
    }
  `,
})
export class PageHeader {
  readonly heading = input.required<string>();
  readonly intro = input.required<string>();
  readonly measured = input(false);
  /** For a page whose content below must be on the first screen. */
  readonly compact = input(false);
}
