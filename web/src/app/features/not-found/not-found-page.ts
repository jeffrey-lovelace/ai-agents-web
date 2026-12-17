import { Component } from '@angular/core';
import { NOT_FOUND_CONTENT } from '../../content/multilingual-content';
import { addressOf, LANGUAGES } from '../../core/i18n/site-addresses';
import { Button } from '../../shared/ui/button/button';

/** One page for every unknown address of the three sites, so it speaks the three languages. */
@Component({
  selector: 'app-not-found-page',
  imports: [Button],
  template: `
    @for (version of versions; track version.language; let first = $first) {
      <section [lang]="version.language" [class.first]="first">
        <div class="container">
          @if (first) {
            <h1>{{ version.heading }}</h1>
          } @else {
            <h2>{{ version.heading }}</h2>
          }
          <p>{{ version.intro }}</p>
          <a appButton [href]="version.home">{{ version.homeLabel }}</a>
        </div>
      </section>
    }
  `,
  styles: `
    section {
      padding-block: var(--space-12);
    }

    section.first {
      background: var(--surface-muted);
    }

    section + section {
      border-top: 1px solid var(--color-line);
    }

    .container {
      display: grid;
      gap: var(--space-6);
      justify-items: start;
    }

    h1,
    h2 {
      max-width: 20ch;
    }

    p {
      color: var(--text-muted);
      font-size: var(--text-lg);
    }
  `,
})
export class NotFoundPage {
  // Plain links: the home of each language is a site of its own.
  protected readonly versions = LANGUAGES.map((language) => ({
    language,
    home: addressOf('home', language),
    ...NOT_FOUND_CONTENT.texts[language],
  }));
}
