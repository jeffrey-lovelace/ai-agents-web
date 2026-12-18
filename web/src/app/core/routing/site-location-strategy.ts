import { Injectable } from '@angular/core';
import { PathLocationStrategy } from '@angular/common';

/**
 * Writes the home of /en and /pt as `/en` and `/pt`. Their `<base href>` ends in a slash, so the router would
 * write `/en/`, which Static Web Apps (trailingSlash "never") redirects. See docs/adr/0006-three-languages.md.
 */
@Injectable()
export class SiteLocationStrategy extends PathLocationStrategy {
  override prepareExternalUrl(internal: string): string {
    return withoutTrailingSlash(super.prepareExternalUrl(internal));
  }
}

/** The address without a slash at the end of its path, except for the root `/`. */
export function withoutTrailingSlash(address: string): string {
  const pathEnd = address.search(/[?#]|$/);
  if (pathEnd <= 1 || address[pathEnd - 1] !== '/') {
    return address;
  }
  return address.slice(0, pathEnd - 1) + address.slice(pathEnd);
}
