import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { inject, Injectable, PLATFORM_ID } from '@angular/core';
import { catchError, EMPTY, switchMap } from 'rxjs';
import { AppConfigService } from '../config/app-config-service';
import { LANGUAGE } from '../i18n/language';
import { FunnelEvent } from './funnel-event';
import { visitSourceOf } from './visit-source';

/**
 * Adds one to an anonymous counter of the API. It keeps nothing in the browser, nothing waits for it and its
 * failures are dropped, because a lost count must never reach the visitor.
 */
@Injectable({ providedIn: 'root' })
export class FunnelCounter {
  private readonly http = inject(HttpClient);
  private readonly config = inject(AppConfigService);
  private readonly language = inject(LANGUAGE);
  private readonly document = inject(DOCUMENT);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  count(event: FunnelEvent): void {
    // The build prerenders every page, and those are not visits.
    if (!this.isBrowser) {
      return;
    }
    const source = visitSourceOf(this.document.referrer, this.document.location.host);
    this.config
      .load()
      .pipe(
        switchMap(({ apiBaseUrl }) =>
          this.http.post(
            `${apiBaseUrl}/api/funnel`,
            { event, language: this.language, source },
            // The count still goes out when the visitor leaves the page.
            { keepalive: true },
          ),
        ),
        catchError(() => EMPTY),
      )
      .subscribe();
  }

  /** A step that counts the first time only, for one view of a page. */
  once(event: FunnelEvent): () => void {
    let counted = false;
    return () => {
      if (!counted) {
        counted = true;
        this.count(event);
      }
    };
  }
}
