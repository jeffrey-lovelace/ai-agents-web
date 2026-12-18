import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { SiteFooter } from './core/layout/site-footer';
import { SiteHeader } from './core/layout/site-header';
import { MAIN_CONTENT_ID, SkipLink } from './core/layout/skip-link';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, SiteFooter, SiteHeader, SkipLink],
  template: `
    <app-skip-link />
    <app-site-header />
    <main [id]="mainContentId" tabindex="-1"><router-outlet /></main>
    <app-site-footer />
  `,
  styles: `
    :host {
      display: flex;
      flex-direction: column;
      min-height: 100dvh;
    }

    main {
      flex: 1;
    }

    main:focus {
      outline: none;
    }
  `,
})
export class App {
  protected readonly mainContentId = MAIN_CONTENT_ID;
}
