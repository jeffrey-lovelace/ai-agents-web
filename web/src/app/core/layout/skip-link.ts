import { DOCUMENT, Location } from '@angular/common';
import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router } from '@angular/router';
import { filter, map } from 'rxjs';

/** The id of the main content, which the skip link moves the focus to. */
export const MAIN_CONTENT_ID = 'contenido';

/**
 * The first focusable item: it takes keyboard users past the header. A bare `#id` would resolve against the
 * `<base href>` and open the home, so the address carries the path of the page.
 */
@Component({
  selector: 'app-skip-link',
  template: `<a [href]="address()" (click)="skip($event)" i18n>Saltar al contenido</a>`,
  styles: `
    a {
      position: absolute;
      top: var(--space-2);
      left: var(--space-2);
      z-index: 10;
      padding: var(--space-2) var(--space-4);
      border-radius: var(--radius);
      background: var(--action);
      color: var(--color-white);
      transform: translateY(-200%);
    }

    a:focus {
      transform: none;
    }
  `,
})
export class SkipLink {
  private readonly router = inject(Router);
  private readonly location = inject(Location);
  private readonly document = inject(DOCUMENT);

  protected readonly address = toSignal(
    this.router.events.pipe(
      filter((event) => event instanceof NavigationEnd),
      map(() => this.mainAddress()),
    ),
    { initialValue: this.mainAddress() },
  );

  protected skip(event: Event): void {
    const main = this.document.getElementById(MAIN_CONTENT_ID);
    if (!main) {
      return;
    }
    event.preventDefault();
    main.focus();
  }

  private mainAddress(): string {
    return `${this.location.prepareExternalUrl(this.location.path())}#${MAIN_CONTENT_ID}`;
  }
}
