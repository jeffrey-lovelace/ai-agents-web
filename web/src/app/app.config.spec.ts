import { TestBed } from '@angular/core/testing';
import { RouterTestingHarness } from '@angular/router/testing';
import { appConfig } from './app.config';
import { FunnelCounter } from './core/funnel/funnel-counter';

describe('appConfig', () => {
  afterEach(() => vi.restoreAllMocks());

  it('counts page views from the start of the application', async () => {
    TestBed.configureTestingModule({ providers: appConfig.providers });
    const count = vi
      .spyOn(TestBed.inject(FunnelCounter), 'count')
      .mockImplementation(() => undefined);

    await RouterTestingHarness.create('/precios');

    expect(count.mock.calls).toEqual([['packagesViewed']]);
  });
});
