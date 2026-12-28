import { LocationStrategy, ViewportScroller } from '@angular/common';
import { provideHttpClient, withFetch } from '@angular/common/http';
import {
  ApplicationConfig,
  inject,
  provideBrowserGlobalErrorListeners,
  provideEnvironmentInitializer,
} from '@angular/core';
import {
  provideClientHydration,
  withI18nSupport,
  withNoIncrementalHydration,
} from '@angular/platform-browser';
import { provideRouter, TitleStrategy, withInMemoryScrolling } from '@angular/router';
import { routes } from './app.routes';
import { PageViewCounter } from './core/funnel/page-view-counter';
import { SiteLocationStrategy } from './core/routing/site-location-strategy';
import { PageMetadataStrategy } from './core/seo/page-metadata-strategy';

/** Pixels that the header takes at the top of the screen. Also `scroll-padding-top` in base.css. */
const HEADER_ROOM = 80;

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(
      routes,
      withInMemoryScrolling({ scrollPositionRestoration: 'enabled', anchorScrolling: 'enabled' }),
    ),
    { provide: LocationStrategy, useClass: SiteLocationStrategy },
    provideHttpClient(withFetch()),
    // Incremental hydration adds inline scripts, which the CSP blocks. Without i18n support, the
    // components with i18n texts are drawn twice.
    provideClientHydration(withNoIncrementalHydration(), withI18nSupport()),
    { provide: TitleStrategy, useExisting: PageMetadataStrategy },
    provideEnvironmentInitializer(() => inject(PageViewCounter).start()),
    // The router scrolls by itself to a section: it must leave room for the header that stays.
    provideEnvironmentInitializer(() => inject(ViewportScroller).setOffset([0, HEADER_ROOM])),
  ],
};
