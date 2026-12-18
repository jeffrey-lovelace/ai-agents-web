import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { PackageTerms } from '../../core/pricing/package-catalog';
import { PACKAGE_TERMS, PRODUCTION_BUILD } from '../../core/pricing/package-tokens';
import { HomePage } from './home-page';

describe('HomePage packages', () => {
  function render(terms: readonly PackageTerms[], production = true): HTMLElement {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: PACKAGE_TERMS, useValue: terms },
        { provide: PRODUCTION_BUILD, useValue: production },
      ],
    });
    const fixture = TestBed.createComponent(HomePage);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  it('lists each published package with its price and a link to its details', () => {
    const page = render([
      { id: 'enquiry', price: 690, deliveryBusinessDays: 10 },
      { id: 'documents', price: 550, deliveryBusinessDays: 7 },
    ]);

    const cards = page.querySelectorAll('ul.packages > li');
    expect(cards).toHaveLength(2);
    expect(cards[0].textContent).toContain('690');
    expect(cards[0].querySelector('a')?.getAttribute('href')).toContain('package-enquiry');
  });

  it('states the lowest price under the hero buttons', () => {
    const page = render([
      { id: 'enquiry', price: 690, deliveryBusinessDays: 10 },
      { id: 'documents', price: 550, deliveryBusinessDays: 7 },
    ]);

    expect(page.querySelector('.facts')?.textContent).toContain('550');
  });

  it('shows no package section and no price line when no package is published', () => {
    const page = render([{ id: 'enquiry', price: null, deliveryBusinessDays: 10 }]);

    expect(page.querySelector('ul.packages')).toBeNull();
    expect(page.querySelector('.facts')?.textContent).not.toContain('USD');
  });
});
