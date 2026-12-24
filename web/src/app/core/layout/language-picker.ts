import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router } from '@angular/router';
import { filter, map } from 'rxjs';
import { LANGUAGE_NAMES } from '../../content/multilingual-content';
import { SITE_CONTENT } from '../../content/site-content';
import { CHOSEN_LANGUAGE_KEY, LANGUAGE } from '../i18n/language';
import { addressOf, Language, LANGUAGES } from '../i18n/site-addresses';
import { pageOf } from '../routing/current-page';

/**
 * Links to the same page in the other languages. Each language is another site, so these are plain links
 * and not router links. A click saves the choice, which then wins over the device language on `/`.
 */
@Component({
  selector: 'app-language-picker',
  template: `
    <nav [attr.aria-label]="content.label">
      <ul>
        @for (link of links(); track link.language) {
          <li>
            @if (link.current) {
              <span [lang]="link.language" aria-current="true">{{ link.name }}</span>
            } @else {
              <a
                [href]="link.address"
                [lang]="link.language"
                [attr.hreflang]="link.language"
                (click)="remember(link.language)"
                >{{ link.name }}</a
              >
            }
          </li>
        }
      </ul>
    </nav>
    @if (page()) {
      <p>{{ content.note }}</p>
    }
  `,
  styles: `
    :host {
      display: flex;
      flex-wrap: wrap;
      gap: 0 var(--space-4);
      align-items: center;
      justify-content: flex-end;
      font-size: var(--text-sm);
    }

    ul {
      display: flex;
      gap: var(--space-4);
    }

    a,
    span {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-height: 44px;
    }

    span {
      font-weight: 620;
    }

    p {
      color: var(--text-muted);
    }

    /* Inside the menu of a narrow screen it starts at the left, with the note under the links. */
    @media (max-width: 56rem) {
      :host {
        justify-content: flex-start;
        border-top: 1px solid var(--color-line);
      }

      p {
        flex-basis: 100%;
      }
    }
  `,
})
export class LanguagePicker {
  private readonly router = inject(Router);
  private readonly language = inject(LANGUAGE);
  protected readonly content = SITE_CONTENT.languagePicker;

  private readonly page = toSignal(
    this.router.events.pipe(
      filter((event) => event instanceof NavigationEnd),
      map(() => pageOf(this.router.routerState.snapshot.root)),
    ),
    { initialValue: pageOf(this.router.routerState.snapshot.root) },
  );

  protected readonly links = computed(() =>
    LANGUAGES.map((language) => ({
      language,
      name: LANGUAGE_NAMES[language],
      // The not-found page speaks the three languages and has no translation: its links lead to each home.
      address: addressOf(this.page() ?? 'home', language),
      current: this.page() !== undefined && language === this.language,
    })),
  );

  protected remember(language: Language): void {
    try {
      localStorage.setItem(CHOSEN_LANGUAGE_KEY, language);
    } catch {
      // Blocked storage throws a SecurityError. The link still opens the language; only the choice is lost.
    }
  }
}
