import { Location } from '@angular/common';
import { inject, Signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRouteSnapshot, NavigationEnd, Router } from '@angular/router';
import { filter, map } from 'rxjs';
import { languageOf } from '../i18n/language';
import { isPageKey, PAGE_KEYS, PageKey, routePathOf } from '../i18n/site-addresses';

/** The route that shows the page: the last one down the tree. */
export function deepestRoute(root: ActivatedRouteSnapshot): ActivatedRouteSnapshot {
  let route = root;
  while (route.firstChild) {
    route = route.firstChild;
  }
  return route;
}

/** The page in the address table that a route shows, or undefined for the not-found page. */
export function pageOf(root: ActivatedRouteSnapshot): PageKey | undefined {
  const page: unknown = deepestRoute(root).data['page'];
  return isPageKey(page) ? page : undefined;
}

/** The page an address points at, for the moment before the first navigation has ended. */
function pageAt(path: string): PageKey | undefined {
  const address = path.split(/[?#]/)[0].replace(/^\//, '');
  const language = languageOf($localize.locale);
  return PAGE_KEYS.find((page) => routePathOf(page, language) === address);
}

/** The page on screen as a signal. Call it where Angular can inject. */
export function currentPage(): Signal<PageKey | undefined> {
  const router = inject(Router);
  const location = inject(Location);
  return toSignal(
    router.events.pipe(
      filter((event) => event instanceof NavigationEnd),
      map(() => pageOf(router.routerState.snapshot.root)),
    ),
    // Without this the prerendered header is drawn as another page's while that one loads.
    { initialValue: pageOf(router.routerState.snapshot.root) ?? pageAt(location.path()) },
  );
}
