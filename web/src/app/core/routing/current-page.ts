import { ActivatedRouteSnapshot } from '@angular/router';
import { isPageKey, PageKey } from '../i18n/site-addresses';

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
