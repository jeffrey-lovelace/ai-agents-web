import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { PACKAGE_TEXTS, PACKAGES_CONTENT } from '../../../content/packages-content';
import { PACKAGE_CATALOG, publishedPackages } from '../../../core/pricing/package-catalog';
import { buildPackageView } from './package-view';
import { PriceCard } from './price-card';

describe('PriceCard', () => {
  it('marks what a package adds, and not the line that restates its channel', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const [, terms] = publishedPackages(PACKAGE_CATALOG, false);
    const fixture = TestBed.createComponent(PriceCard);
    fixture.componentRef.setInput(
      'view',
      buildPackageView(terms, PACKAGE_TEXTS.appointment, PACKAGES_CONTENT, 'es'),
    );
    fixture.componentRef.setInput('priceLabel', 'Precio');
    fixture.componentRef.setInput('detailsSummary', 'Detalle');
    fixture.componentRef.setInput('requestLabel', 'Pedir');
    await fixture.whenStable();

    const lines = [
      ...(fixture.nativeElement as HTMLElement).querySelectorAll('.fact--adds > dd li'),
    ];

    expect(lines.map((line) => [line.textContent?.trim(), line.className])).toEqual([
      ['Todo lo del agente de consultas', ''],
      [
        'En total: WhatsApp o el chat de tu web (uno) y un calendario (Google u Outlook)',
        'restated',
      ],
      ['Hasta 5 servicios', ''],
    ]);
  });
});
