import { APP_BASE_HREF, LocationStrategy } from '@angular/common';
import { TestBed } from '@angular/core/testing';
import { SiteLocationStrategy, withoutTrailingSlash } from './site-location-strategy';

function strategyWithBase(baseHref: string): LocationStrategy {
  TestBed.configureTestingModule({
    providers: [
      { provide: APP_BASE_HREF, useValue: baseHref },
      { provide: LocationStrategy, useClass: SiteLocationStrategy },
    ],
  });
  return TestBed.inject(LocationStrategy);
}

describe('Site location strategy', () => {
  it('writes the home of another language without a trailing slash', () => {
    const strategy = strategyWithBase('/en/');

    expect(strategy.prepareExternalUrl('/')).toBe('/en');
    expect(strategy.prepareExternalUrl('/?source=ad#top')).toBe('/en?source=ad#top');
    expect(strategy.prepareExternalUrl('/services')).toBe('/en/services');
  });

  it('keeps the Spanish home at the root', () => {
    const strategy = strategyWithBase('/');

    expect(strategy.prepareExternalUrl('/')).toBe('/');
    expect(strategy.prepareExternalUrl('/precios')).toBe('/precios');
  });
});

describe('Address without a trailing slash', () => {
  it.each([
    ['/pt/', '/pt'],
    ['/pt/?a=1', '/pt?a=1'],
    ['/pt/#x', '/pt#x'],
    ['/pt', '/pt'],
    ['/', '/'],
    ['/?a=1', '/?a=1'],
    ['', ''],
  ])('turns %s into %s', (address, expected) => {
    expect(withoutTrailingSlash(address)).toBe(expected);
  });
});
