import { InjectionToken, isDevMode } from '@angular/core';
import { PACKAGE_CATALOG, PackageTerms } from './package-catalog';

/** The packages the page may show. Tests replace it. */
export const PACKAGE_TERMS = new InjectionToken<readonly PackageTerms[]>('PACKAGE_TERMS', {
  factory: () => PACKAGE_CATALOG,
});

/** True in a production build, where a package without a price is not published. */
export const PRODUCTION_BUILD = new InjectionToken<boolean>('PRODUCTION_BUILD', {
  factory: () => !isDevMode(),
});
