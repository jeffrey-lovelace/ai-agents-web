import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { inject, Injectable, PLATFORM_ID } from '@angular/core';
import { ORIGIN_PLACEHOLDER } from '../i18n/site-addresses';

/**
 * The address that absolute links start with. In the browser the page already knows its origin, and must not
 * write the placeholder back. While prerendering, the deployment replaces the placeholder.
 */
@Injectable({ providedIn: 'root' })
export class SiteOrigin {
  readonly value = isPlatformBrowser(inject(PLATFORM_ID))
    ? inject(DOCUMENT).location.origin
    : ORIGIN_PLACEHOLDER;
}
