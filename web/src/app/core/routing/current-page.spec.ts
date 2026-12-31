import { Location } from '@angular/common';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { currentPage } from './current-page';

describe('currentPage', () => {
  function pageBeforeNavigating(path: string) {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    vi.spyOn(TestBed.inject(Location), 'path').mockReturnValue(path);
    return TestBed.runInInjectionContext(currentPage)();
  }

  afterEach(() => vi.restoreAllMocks());

  it('reads the page from the address until the first navigation ends', () => {
    expect(pageBeforeNavigating('/precios#prices')).toBe('pricing');
  });

  it('knows the home by its empty address', () => {
    expect(pageBeforeNavigating('')).toBe('home');
  });

  it('names no page for an unknown address', () => {
    expect(pageBeforeNavigating('/nothing')).toBeUndefined();
  });
});
