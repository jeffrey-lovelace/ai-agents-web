import { isPlatformBrowser } from '@angular/common';
import { DestroyRef, inject, Injectable, PLATFORM_ID } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router } from '@angular/router';
import { distinctUntilChanged, filter, map } from 'rxjs';
import { PageKey } from '../i18n/site-addresses';
import { pageOf } from '../routing/current-page';
import { FunnelCounter } from './funnel-counter';
import { FunnelEvent } from './funnel-event';

const PAGE_VIEWS: Readonly<Partial<Record<PageKey, FunnelEvent>>> = {
  home: 'homeViewed',
  pricing: 'packagesViewed',
  firstTask: 'guideViewed',
  contact: 'contactViewed',
};

/** Counts each view of a page of the funnel, in the browser. */
@Injectable({ providedIn: 'root' })
export class PageViewCounter {
  private readonly router = inject(Router);
  private readonly counter = inject(FunnelCounter);
  private readonly destroyRef = inject(DestroyRef);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  start(): void {
    if (!this.isBrowser) {
      return;
    }
    this.router.events
      .pipe(
        filter((event) => event instanceof NavigationEnd),
        map(() => pageOf(this.router.routerState.snapshot.root)),
        // A link to a section of the same page is not another view.
        distinctUntilChanged(),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((page) => {
        const event = page && PAGE_VIEWS[page];
        if (event) {
          this.counter.count(event);
        }
      });
  }
}
