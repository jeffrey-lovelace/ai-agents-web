import { Component } from '@angular/core';
import { HOME_CONTENT } from '../../content/home-content';

/** Says that the pieces of the opening scene, and of its picture, carry invented data. */
@Component({
  selector: 'app-examples-label',
  template: '{{ text }}',
  styles: `
    :host {
      position: absolute;
      top: 5rem;
      left: var(--page-gutter);
      display: none;
      padding: 0 var(--space-3);
      border: 1px solid var(--color-pine-100);
      border-radius: var(--radius-pill);
      background: var(--color-pine-900);
      color: var(--color-pine-100);
      font-size: var(--text-xs);
    }

    /* A shorter screen shows neither the scene nor the picture. */
    @media (min-height: 36rem) {
      :host {
        display: block;
      }
    }

    @media (min-width: 51.3125rem) {
      :host {
        top: auto;
        bottom: var(--space-4);
        left: 58%;
      }
    }
  `,
})
export class ExamplesLabel {
  protected readonly text = HOME_CONTENT.hero.examples;
}
