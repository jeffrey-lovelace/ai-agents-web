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
      <section [lang]="version.language" [class.on-pine]="first" [class.on-yellow]="$index === 1">
        <div class="container">
          @if (first) {
            <h1 class="display">{{ version.heading }}</h1>
          } @else {
            <h2 class="display">{{ version.heading }}</h2>
          }
          <p>{{ version.intro }}</p>
          <a appButton [variant]="first ? 'accent' : 'primary'" [href]="version.home">{{
            version.homeLabel
          }}</a>
        </div>
      </section>
    }
  `,
  styles: `
    section {
      padding-block: var(--space-section);
    }

    .container {
      display: grid;
      gap: var(--space-6);
      justify-items: start;
    }

    h1,
    h2 {
      max-width: 16ch;
      overflow-wrap: anywhere;
    }

    h1 {
      font-size: var(--text-title);
    }

    p {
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
