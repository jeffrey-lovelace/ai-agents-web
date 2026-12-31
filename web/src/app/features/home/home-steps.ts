import { Component } from '@angular/core';
import { SITE_CONTENT } from '../../content/site-content';

/** How the work goes, on the yellow after the conditions: five steps, and the visitor may stop before paying. */
@Component({
  selector: 'app-home-steps',
  template: `
    <h2>{{ text.heading }}</h2>
    <p class="intro">{{ text.intro }}</p>
    <ol>
      @for (step of text.steps; track step.name) {
        <li>
          <h3>{{ step.name }}</h3>
          <p>{{ step.detail }}</p>
        </li>
      }
    </ol>
  `,
  styles: `
    :host {
      display: block;
      margin-top: var(--space-16);
      color: var(--color-ink);
    }

    h2,
    h3 {
      font-stretch: var(--width-stage);
      font-weight: 750;
      line-height: 1;
      letter-spacing: -0.03em;
    }

    h2 {
      font-size: var(--text-3xl);
    }

    h3 {
      font-size: var(--text-xl);
    }

    .intro {
      margin-top: var(--space-3);
      font-weight: 620;
    }

    ol {
      display: grid;
      margin-top: var(--space-6);
    }

    /* The dimension line of the logo: the steps go in order, each one ends where the next begins. */
    li {
      display: grid;
      gap: var(--space-1);
      padding: 0 0 var(--space-4) var(--space-5);
      border-left: 3px solid var(--color-ink);
      background: linear-gradient(var(--color-ink) 0 0) 0 0 / 0.875rem 3px no-repeat;
    }

    li:last-child {
      padding-bottom: 0;
    }

    h3 {
      margin-top: -0.3rem;
    }

    @media (min-width: 51.3125rem) {
      ol {
        grid-template-columns: repeat(5, minmax(0, 1fr));
        border-top: 3px solid var(--color-ink);
      }

      li {
        padding: var(--space-5) var(--space-6) 0 0;
        border-left: 0;
        background-size: 3px 0.875rem;
      }

      h3 {
        margin-top: 0;
      }
    }
  `,
})
export class HomeSteps {
  protected readonly text = SITE_CONTENT.process;
}
