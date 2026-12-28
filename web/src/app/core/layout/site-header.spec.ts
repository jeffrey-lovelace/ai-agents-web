import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { buildRoutes } from '../../app.routes';
import { HeaderState } from './header-state';
import { SiteHeader } from './site-header';

describe('SiteHeader', () => {
  async function render(url: string) {
    TestBed.configureTestingModule({ providers: [provideRouter(buildRoutes('es'))] });
    await RouterTestingHarness.create(url);
    const fixture = TestBed.createComponent(SiteHeader);
    await fixture.whenStable();
    return fixture;
  }

  const currentOf = (header: HTMLElement, address: string) =>
    [...header.querySelectorAll(`a[href="${address}"]`)].map((link) =>
      link.getAttribute('aria-current'),
    );

  it('marks the page on screen on every link to it', async () => {
    const header = (await render('/precios')).nativeElement as HTMLElement;

    expect(currentOf(header, '/precios')).toEqual(['page', 'page']);
    expect(currentOf(header, '/contacto')).toEqual([null, null]);
  });

  it('marks the part of the home that is on screen as a place in the page', async () => {
    const fixture = await render('/');

    TestBed.inject(HeaderState).section.set('pricing');
    await fixture.whenStable();

    expect(currentOf(fixture.nativeElement, '/precios')).toEqual(['location', 'location']);
  });

  it('offers the prices and the way to write on every page', async () => {
    const header = (await render('/servicios')).nativeElement as HTMLElement;

    const quick = [...header.querySelectorAll('.quick a')].map((link) => link.getAttribute('href'));
    expect(quick).toEqual(['/precios', '/contacto']);
  });
});
