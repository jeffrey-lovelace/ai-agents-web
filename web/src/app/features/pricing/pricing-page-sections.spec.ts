import { ErrorHandler } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { PricingPage } from './pricing-page';

describe('PricingPage sections', () => {
  it.each(['payments-and-changes', 'monthly-costs'])(
    'moves the focus to the heading of the section %s that a link opens',
    async (fragment) => {
      TestBed.configureTestingModule({
        providers: [provideRouter([{ path: '', component: PricingPage }])],
      });
      const harness = await RouterTestingHarness.create();
      await harness.navigateByUrl(`/#${fragment}`, PricingPage);
      const heading = document.querySelector(`#${fragment} h2`);
      expect(heading?.getAttribute('tabindex')).toBe('-1');
      expect(document.activeElement).toBe(heading);
    },
  );

  it('opens the details of the monthly costs for a link to that section, and no others', async () => {
    TestBed.configureTestingModule({
      providers: [provideRouter([{ path: '', component: PricingPage }])],
    });
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/#monthly-costs', PricingPage);
    const all = Array.from(document.querySelectorAll('details'));
    const costs = all.filter((details) => details.closest('#monthly-costs'));
    expect(costs).toHaveLength(3);
    expect(costs.every((details) => details.open)).toBe(true);
    expect(all.filter((details) => details.open)).toHaveLength(3);
  });

  it('moves the focus to the name of the package that the price list opens', async () => {
    TestBed.configureTestingModule({
      providers: [provideRouter([{ path: '', component: PricingPage }])],
    });
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/#package-documents', PricingPage);
    expect(document.activeElement).toBe(document.querySelector('#package-documents'));
  });

  it('ignores a fragment that is not a section, even one that is not a valid selector', async () => {
    // Errors in render callbacks go to the ErrorHandler instead of failing the navigation.
    const errors = { handleError: vi.fn() };
    TestBed.configureTestingModule({
      providers: [
        provideRouter([{ path: '', component: PricingPage }]),
        { provide: ErrorHandler, useValue: errors },
      ],
    });
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/#a"]b', PricingPage);
    expect(errors.handleError).not.toHaveBeenCalled();
    expect(document.querySelector('[tabindex="-1"]')).toBeNull();
  });
});
