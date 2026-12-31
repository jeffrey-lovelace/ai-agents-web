import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { PACKAGE_TEXTS } from '../../content/packages-content';
import { ServicesPage } from './services-page';

describe('ServicesPage', () => {
  it('offers the three packages and nothing else, each with what it does not do', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(ServicesPage);
    await fixture.whenStable();
    const rows = [...(fixture.nativeElement as HTMLElement).querySelectorAll('.field-row')];

    expect(rows.map((row) => row.querySelector('h2')?.textContent?.trim())).toEqual(
      Object.values(PACKAGE_TEXTS).map((text) => text.name),
    );
    for (const [index, text] of Object.values(PACKAGE_TEXTS).entries()) {
      expect(rows[index].querySelectorAll('.excluded li')).toHaveLength(text.excludes.length);
      expect(rows[index].textContent).toContain('USD 99 al mes');
      const half = ['USD 345', 'USD 545', 'USD 275'][index];
      expect(rows[index].textContent).toContain(`${half} al empezar y ${half} en la entrega`);
    }
  });
});
